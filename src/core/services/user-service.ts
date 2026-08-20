import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { Environment } from '../../environments/environment.development';
import { SecureStorage } from '@aparajita/capacitor-secure-storage';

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

  public async getToken(): Promise<string | null> {
    try {
      const token = await SecureStorage.get('jwt_token');
      return token as string | null;
    } catch {
      return null;
    }
  }

  private async handleAuthSuccess(user: UserDto): Promise<void> {
    if (user.token) {
      const userData = {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        imageUrl: user.imageUrl,
      };

      this.currentUser.set(userData);

      try {
        await SecureStorage.set('jwt_token', user.token);
        await SecureStorage.set('current_user', JSON.stringify(userData));
      } catch (e) {
        console.error('Błąd zapisu do SecureStorage', e);
      }
    }
  }

  private async clearLocalSession(): Promise<void> {
    this.currentUser.set(null);
    try {
      await SecureStorage.remove('jwt_token');
      await SecureStorage.remove('current_user');
    } catch (e) {}
  }

  private async loadUserFromStorage(): Promise<void> {
    try {
      const token = await SecureStorage.get('jwt_token');
      const userJson = await SecureStorage.get('current_user');

      if (token && userJson) {
        this.currentUser.set(JSON.parse(userJson as string));
      } else {
        await this.clearLocalSession();
      }
    } catch (e) {
      await this.clearLocalSession();
    }
  }
}
