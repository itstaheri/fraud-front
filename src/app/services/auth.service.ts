import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, of, tap, delay } from 'rxjs';
import { TokenService } from './token.service';
import { ApiService } from './api.service';
import { AuthResponse } from '../common/interfaces/auth-response.interface';
import { ApiUrls } from '../apiurls';
import { BaseResponse } from '../common/interfaces/api-base-response.interface';

export interface TokenClaims {
    UserId: string;
    Username: string;
    UserRoles: string;
    UserPermissions: string;
    exp: number;
    iss: string;
    aud: string;
    jti?: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  roles: string[]; 
  permissions: string[];
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private router = inject(Router);
  private apiService = inject(ApiService);
  private tokenService = inject(TokenService);

  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    this.loadUserFromToken();
  }

  refreshAccessToken(refreshToken: string): Observable<BaseResponse<AuthResponse>> {
    const req = {
      refreshToken: refreshToken
    };
    return this.apiService.CallPostApi(ApiUrls.Identity.Auth.refresh, req);
  }

  loadUserFromToken(): void {
    const token = this.tokenService.getToken();
    
    if (token ) {
      const claims = this.tokenService.getClaims();

      if (claims) {
        const rawPermissions = claims.UserPermissions;
        let permissions: string[] = [];

        if (typeof rawPermissions === 'string') {
          try {
            permissions = JSON.parse(rawPermissions);
          } catch {
            permissions = rawPermissions.split(',').map((p: string) => p.trim()).filter((p: string) => p.length > 0);
          }
        } else if (Array.isArray(rawPermissions)) {
          permissions = rawPermissions;
        }

        const rawRoles = claims.UserRoles;
        let roles: string[] = [];
        
        if (typeof rawRoles === 'string') {
          try {
            roles = JSON.parse(rawRoles);
          } catch {
            roles = rawRoles.split(',').map((r: string) => r.trim()).filter((r: string) => r.length > 0);
          }
        } else if (Array.isArray(rawRoles)) {
          roles = rawRoles;
        }

        const user: User = {
          id: Number(claims.UserId) || 0,
          email: claims.Username || '',
          name: claims.Username || '',
          role: claims.UserRoles || '', 
          roles: roles,
          permissions: permissions
        };

        this.currentUserSubject.next(user);
      }
    } else {
      this.currentUserSubject.next(null);
    }
  }

  hasPermission(permission: string): boolean {
    const user = this.currentUserSubject.value;
    if (!user || !user.permissions) {
      return false;
    }
    return user.permissions.includes(permission);
  }

  hasPermissionContains(permission: string): boolean {
    const user = this.currentUserSubject.value;
    if (!user || !user.permissions || !permission) {
      return false;
    }

    const lowerCasePermission = permission.toLowerCase();

    return user.permissions.some(userPerm =>
      userPerm.toLowerCase().includes(lowerCasePermission)
    );
  }

  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    
    return user.role === role || (user.roles && user.roles.includes(role));
  }

  hasAnyRole(roles: string[]): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    
    return roles.some(role => this.hasRole(role));
  }

  logout(): void {
    this.tokenService.removeTokens();
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    const accessTokenExists = !!this.tokenService.getToken();
    const isAccessTokenValid = accessTokenExists && !this.tokenService.isTokenExpired();

    if (isAccessTokenValid) {
      return true;
    }

    const refreshTokenExists = !!this.tokenService.getRefreshToken();

    if (!isAccessTokenValid && refreshTokenExists) {
      return true;
    }

    return false;
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }
}