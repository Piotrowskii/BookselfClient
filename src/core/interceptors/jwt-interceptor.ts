import { HttpInterceptorFn, HttpErrorResponse, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { UserService } from '../services/user-service';
import { from, switchMap, catchError, throwError, BehaviorSubject, filter, take, finalize } from 'rxjs';
import { Router } from '@angular/router';

let isRefreshing = false;
let refreshTokenSubject = new BehaviorSubject<string | null>(null);
const anonymousAuthUrls = ['Account/login', 'Account/register', 'Account/refresh-token'];

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const userService = inject(UserService);

  const isAnonymousAuthUrl = anonymousAuthUrls.some(url => req.url.includes(url));
  const isLogoutUrl = req.url.includes('Account/logout');
  const jwtToken = userService.getJwtToken();

  const requestToForward = isAnonymousAuthUrl ? req : addTokenHeader(req, jwtToken);

  return next(requestToForward).pipe(
    catchError((error: HttpErrorResponse) => {
      if(error.status === 401 && !isAnonymousAuthUrl && !isLogoutUrl){
        return handle401Error(req, next, error, userService, router, jwtToken);
      }
      return throwError(() => error);
    })
  );
};

function handle401Error(req: HttpRequest<unknown>, next: HttpHandlerFn, error: HttpErrorResponse, userService: UserService, router: Router, token: string | null){
  if (!token) {
    router.navigate(['/auth']);
    return throwError(() => error);
  }

  //Refresh token
  if(!isRefreshing){
    isRefreshing = true;
    refreshTokenSubject = new BehaviorSubject<string | null>(null);

    return userService.refreshToken().pipe(
      switchMap((newUser) => {
        refreshTokenSubject.next(newUser.token);
        return next(addTokenHeader(req, newUser.token));
      }),
      catchError((refreshError) => {
        refreshTokenSubject.error(refreshError);
        userService.logout();
        return throwError(() => refreshError);
      }),
      finalize(() => {
        isRefreshing = false;
      })
    )
  }

  //If refresh token request is arleady pending wait for it to finish
  return refreshTokenSubject.pipe(
    filter((newToken) => newToken !== null),
    take(1),
    switchMap((newToken) => {
      return next(addTokenHeader(req, newToken));
    })
  )
}

function addTokenHeader(request: HttpRequest<unknown>, token: string | null): HttpRequest<unknown>{
  if(!token) return request;
  return request.clone({setHeaders: { Authorization: `Bearer ${token}` }});
}