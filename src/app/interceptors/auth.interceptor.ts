import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { TokenService } from '../services/token.service';
import { AuthService } from '../services/auth.service';
import { catchError, switchMap, Observable, throwError, BehaviorSubject, filter, take } from 'rxjs';
import { NotificationService } from '../services/notification.service';

let isRefreshing = false;
const tokenSubject: BehaviorSubject<string | null> = new BehaviorSubject<string | null>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const authService = inject(AuthService);
  const notification = inject(NotificationService)

  if (req.url.includes('/auth/refresh') || req.url.includes('/auth/login')) {
    return next(req);
  }

  const addToken = (request: HttpRequest<unknown>, token: string | null): HttpRequest<unknown> => {
    if (token) {
      return request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }
    return request;
  };

  const handle401Error = (request: HttpRequest<any>, next: HttpHandlerFn): Observable<any> => {
    if (!isRefreshing) {
      isRefreshing = true;
      tokenSubject.next(null);

      const refreshToken = tokenService.getRefreshToken();

      if (refreshToken) {
        return authService.refreshAccessToken(refreshToken).pipe(
          switchMap((response: any) => {
            isRefreshing = false;
            
            tokenService.setToken(response.value.accessToken, response.value.refreshToken);
            tokenSubject.next(response.value.accessToken);
            
            authService.loadUserFromToken();
            
            return next(addToken(request, response.value.accessToken));
          }),
          catchError((err) => {
            isRefreshing = false;
            tokenSubject.next(null);
            
            console.error('Token refresh failed:', err);
            authService.logout();
            
            return throwError(() => err);
          })
        );
      }
      
      isRefreshing = false;
      authService.logout();
      return throwError(() => new Error('No refresh token available'));
    }
    
    return tokenSubject.pipe(
      filter(token => token !== null),
      take(1),
      switchMap(token => next(addToken(request, token)))
    );
  };

  const accessToken = tokenService.getToken();
  
  if (accessToken) {
    req = addToken(req, accessToken);
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !req.url.includes('/auth/refresh')) {
        // return handle401Error(req, next);
        
    authService.logout()
        
      }
      return throwError(() => error);
    })
  );
};