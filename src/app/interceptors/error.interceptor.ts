// // interceptors/error.interceptor.ts
// import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
// import { inject } from '@angular/core';
// import { catchError } from 'rxjs/operators';
// import { of, throwError } from 'rxjs';
// import { NotificationService } from '../services/notification.service';
// import { AuthService } from '../services/auth.service';

// interface BaseResponse<T = any> {
//   value: T;
//   isSuccess: boolean;
//   message: string;
// }

// export const errorInterceptor: HttpInterceptorFn = (req, next) => {
//   const notificationService = inject(NotificationService);
//   const authService = inject(AuthService)

//   return next(req).pipe(
//     catchError((error: HttpErrorResponse) => {

//       const baseResponse = error.error as BaseResponse;

//       let title = 'خطا';
//       let message = 'خطای ناشناخته رخ داده است';
//       let type: 'success' | 'error' | 'warning' | 'info' = 'error';

//       if (baseResponse && baseResponse.message) {
//         message = baseResponse.message;
//       }

//       switch (error.status) {
//         case 400:
//           title = 'درخواست نامعتبر';
//           message = message || 'درخواست ارسالی معتبر نمی‌باشد';
//           type = 'warning';
//           break;

//         case 401:
//           title = 'انقضا نشست';
//           message =  'لطفاً مجدداً وارد سیستم شوید';
//           type = 'warning';  
//           // authService.logout()
//           break;

//         case 403:
//           title = 'غیرمجاز';
//           message = message || 'شما دسترسی لازم برای این عملیات را ندارید';
//           type = 'error';
//           break;

//         case 404:
//           title = 'یافت نشد';
//           message = message || 'منبع درخواستی یافت نشد';
//           type = 'warning';
//           break;

//         case 409:
//           title = 'تداخل';
//           message = message || 'درخواست شما با داده‌های موجود در تعارض است';
//           type = 'warning';
//           break;

//         case 429:
//           title = 'تعداد درخواست زیاد';
//           message = message || 'تعداد درخواست‌های شما بیش از حد مجاز است. لطفاً کمی صبر کنید';
//           type = 'warning';
//           break;

//         case 500:
//           title = 'خطای سرور';
//           message = message || 'خطای داخلی سرور رخ داده است. لطفاً مجدداً تلاش کنید';
//           type = 'error';
//           break;

//         case 502:
//           title = 'خطای ارتباط';
//           message = message || 'سرور در حال حاضر در دسترس نیست';
//           type = 'error';
//           break;

//         case 503:
//           title = 'سرویس در دسترس نیست';
//           message = message || 'سرویس موقتاً در دسترس نمی‌باشد';
//           type = 'warning';
//           break;

//         case 504:
//           title = ' timeout خطا';
//           message = message || 'پاسخ از سرور با تأخیر مواجه شده است';
//           type = 'warning';
//           break;

//         default:
//           if (error.status >= 500) {
//             title = 'خطای سرور';
//             message = message || 'خطایی در سرور رخ داده است';
//             type = 'error';
//           } else if (error.status >= 400) {
//             title = 'خطای کلاینت';
//             message = message || 'خطایی در درخواست رخ داده است';
//             type = 'warning';
//           }
//           break;
//       }

//       notificationService.show({
//         type,
//         title,
//         message,
//         duration: type === 'error' ? 8000 : 5000
//       });

//       return throwError(() => ({
//         originalError: error,
//         handled: true,
//         userMessage: message
//       }));
//     })
//   );
// };



import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';
import { AuthService } from '../services/auth.service';
import { BaseResponse } from '../common/interfaces/api-base-response.interface';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notificationService = inject(NotificationService);
  const authService = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let title = 'خطا';
      let message = 'خطای ناشناخته رخ داده است';
      let type: 'success' | 'error' | 'warning' | 'info' = 'error';
 const getServerMessage = (): string | null => {
        const body =
          error.error && typeof error.error === 'object'
            ? (error.error as any)
            : null;
        return body?.message?.trim() || null;
      };
      switch (error.status) {
        case 0:
          title = 'خطای شبکه';
          message = 'اتصال به سرور برقرار نشد. ';
          type = 'error';
          break;

        case 400:
          title = 'درخواست نامعتبر';
          message =  getServerMessage() ?? 'پارامتر نامعتبر';
          type = 'warning';
          break;

        case 401:
          title = 'انقضا نشست';
          message = 'لطفاً مجدداً وارد سیستم شوید';
          type = 'warning';
          authService.logout();
          break;

        case 403:
          title = 'غیرمجاز';
          message = 'شما دسترسی لازم برای این عملیات را ندارید';
          type = 'error';
          break;

        case 404:
          title = 'یافت نشد';
          message = getServerMessage() ?? 'منبع مورد نظر یافت نشد';
          type = 'warning';
          break;

        case 409:
          title = 'تداخل';
          message =  getServerMessage() ??'درخواست شما با داده‌های موجود در تعارض است';
          type = 'warning';
          break;

        case 429:
          title = 'تعداد درخواست زیاد';
          message = 'تعداد درخواست‌های شما بیش از حد مجاز است. لطفاً کمی صبر کنید';
          type = 'warning';
          break;

        case 500:
          title = 'خطای سرور';
          message = 'خطای داخلی سرور رخ داده است. لطفاً مجدداً تلاش کنید';
          type = 'error';
          break;

        case 502:
          title = 'خطای ارتباط';
          message = 'سرور در حال حاضر در دسترس نیست';
          type = 'error';
          break;
   case 555:
          title = 'خطای امنیت';
          message = 'این منبع توسط امنیت مسدود شده است';
          type = 'error';
          break;

        case 503:
          title = 'سرویس در دسترس نیست';
          message = 'سرویس موقتاً در دسترس نمی‌باشد';
          type = 'warning';
          break;

        case 504:
          title = 'خطای timeout';
          message = 'پاسخ از سرور با تأخیر مواجه شده است';
          type = 'warning';
          break;

        default:
          if (error.status >= 500) {
            title = 'خطای سرور';
            message = 'خطایی در سرور رخ داده است';
            type = 'error';
          } else if (error.status >= 400) {
            title = 'خطای کلاینت';
            message = 'خطایی در درخواست رخ داده است';
            type = 'warning';
          }
          break;
      }

      notificationService.show({
        type,
        title,
        message,
        duration: type === 'error' ? 8000 : 5000
      });

      return throwError(() => ({
        originalError: error,
        handled: true,
        status: error.status,
        userMessage: message
      }));
    })
  );
};