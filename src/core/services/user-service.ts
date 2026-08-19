import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { Environment } from '../../environments/environment.development';

export interface UserDto {
  id: string;
  email: string;
  displayName: string;
  imageUrl?: string | null;
  token: string;
}

export interface UserDetails {
  id: string;
  email: string;
  displayName: string;
  imageUrl?: string | null;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  displayName: string;
  email: string;
  password: string;
  country?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  public currentUser = signal<UserDetails | null>(null);

  private http = inject(HttpClient);
  private environment = inject(Environment);
  private router = inject(Router);

  constructor() {
    this.loadUserFromStorage();
  }

  public login(credentials: LoginDto): Observable<UserDto> {
    return this.http
      .post<UserDto>(`${this.environment.apiUrl()}Account/login`, credentials, {
        withCredentials: true,
      })
      .pipe(tap((response: UserDto) => this.handleAuthSuccess(response)));
  }

  public register(userData: RegisterDto): Observable<UserDto> {
    return this.http
      .post<UserDto>(`${this.environment.apiUrl()}Account/register`, userData, {
        withCredentials: true,
      })
      .pipe(tap((response: UserDto) => this.handleAuthSuccess(response)));
  }

  public refreshToken(): Observable<UserDto> {
    return this.http
      .post<UserDto>(
        `${this.environment.apiUrl()}Account/refresh-token`,
        {},
        { withCredentials: true },
      )
      .pipe(tap((response: UserDto) => this.handleAuthSuccess(response)));
  }

  public logout(): void {
    this.clearLocalSession();
    this.router.navigate(['/home/book-list']);
  }

  public getToken(): string | null {
    return localStorage.getItem('jwt_token');
  }

  private handleAuthSuccess(user: UserDto): void {
    if (user.token) {
      localStorage.setItem('jwt_token', user.token);

      const userData = {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        imageUrl: user.imageUrl,
      };

      localStorage.setItem('current_user', JSON.stringify(userData));
      this.currentUser.set(userData);
    }
  }

  private clearLocalSession(): void {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('current_user');
    this.currentUser.set(null);
  }

  private loadUserFromStorage(): void {
    const token = localStorage.getItem('jwt_token');
    const userJson = localStorage.getItem('current_user');

    if (token && userJson) {
      try {
        this.currentUser.set(JSON.parse(userJson));
      } catch (e) {
        this.clearLocalSession();
      }
    } else {
      this.clearLocalSession();
    }
  }
}
