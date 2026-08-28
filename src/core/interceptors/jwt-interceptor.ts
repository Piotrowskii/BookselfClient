import { HttpInterceptorFn, HttpErrorResponse, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { UserService } from '../services/user-service';
import { from, switchMap, catchError, throwError, BehaviorSubject, filter, take } from 'rxjs';
import { Router } from '@angular/router';
import { HttpResponse } from '@capacitor/core';

let isRefreshing = false;
let refreshTokenSubject = new BehaviorSubject<string | null>(null);
let urlsToIgnore = ['Account/login'];

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const userService = inject(UserService);

  const jwtToken = userService.getJwtToken();
  const requestToForward = addTokenHeader(req, jwtToken);

  return next(requestToForward).pipe(
    catchError((error: HttpErrorResponse) => {
      if(error.status === 401){
        return handle401Error(req, next, error, userService, router, jwtToken);
      }
      return throwError(() => error);
    })
  );
};

function handle401Error(req: HttpRequest<unknown>, next: HttpHandlerFn, error: HttpErrorResponse, userService: UserService, router: Router, token: string | null){
  const isRefreshRequest = req.url.includes('Account/refresh-token');

  if (urlsToIgnore.some(url => req.url.includes(url))) {
    return throwError(() => error);
  } 

  if(!token || isRefreshRequest){
    if (!token) router.navigate(['/auth']);
    else{
      userService.logout();
    }
    return throwError(() => error);
  }

  //Refresh token
  if(!isRefreshing){
    isRefreshing = true;
    refreshTokenSubject.next(null);

    return userService.refreshToken().pipe(
      switchMap((newUser) => {
        isRefreshing = false;
        refreshTokenSubject.next(newUser.token);
        return next(addTokenHeader(req, newUser.token));
      }),
      catchError((refreshError) => {
        isRefreshing = false;
        userService.logout();
        return throwError(() => refreshError);
      })
    )
  }

  //If refresh token request is arleady pending wait for it to finish
  return refreshTokenSubject.pipe(
    filter((newToken) => newToken != null),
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