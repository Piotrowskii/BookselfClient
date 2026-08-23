import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { UserService } from '../services/user-service';
import { from, switchMap, catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const userService = inject(UserService);

  return from(userService.getToken()).pipe(
    switchMap((token) => {
      let requestToForward = req;

      if (token) {
        requestToForward = req.clone({
          setHeaders: { Authorization: `Bearer ${token}` },
        });
      }

      return next(requestToForward).pipe(
        catchError((error: HttpErrorResponse) => {
          const isRefreshRequest = req.url.includes('Account/refresh-token');

          if (error.status === 401 && !isRefreshRequest && token) {
            return userService.refreshToken().pipe(
              switchMap((newUser) => {
                const retriedReq = req.clone({
                  setHeaders: { Authorization: `Bearer ${newUser.token}` },
                });
                return next(retriedReq);
              }),
              catchError((refreshError) => {
                userService.logout();
                return throwError(() => refreshError);
              }),
            );
          }
          if (error.status === 401 && !token) {
            router.navigate(['/auth']);
          }
          return throwError(() => error);
        }),
      );
    }),
  );
};
