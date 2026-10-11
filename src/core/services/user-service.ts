import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { finalize, Observable, tap, throwError } from 'rxjs';
import { Environment } from '../../environments/environment.development';
import { SecureStorage } from '@aparajita/capacitor-secure-storage';
import { LoginDto } from '../interfaces/api/login-dto';
import { RegisterDto } from '../interfaces/api/register-dto';
import { UserDto } from '../interfaces/api/user-dto';
import { RefreshTokenDto } from '../interfaces/api/refresh-token-dto';
import { BookSourceLanguage } from '../enums/api/book-source-language';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  public currentUser = signal<UserDto | null>(null);
  public preferedBookSource = signal<BookSourceLanguage | undefined>(BookSourceLanguage.Polish);

  private http = inject(HttpClient);
  private environment = inject(Environment);
  private router = inject(Router);

  public async init(): Promise<void>{
    await this.loadUserFromStorage();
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

  public checkUsernameAvailabilityUrl(displayName: string): string{
    return `${this.environment.apiUrl()}Account/check-username?displayName=${displayName}`
  }

  public refreshToken(): Observable<UserDto> {
    const refreshToken = this.currentUser()?.refreshToken;

    if(!refreshToken){
      return throwError(() => new Error('No refresh token available'));
    }

    const payload: RefreshTokenDto = {refreshToken: refreshToken}; 

    return this.http
      .post<UserDto>(
        `${this.environment.apiUrl()}Account/refresh-token`,
        payload,
        { withCredentials: true },
      )
      .pipe(tap((response: UserDto) => this.handleAuthSuccess(response)));
  }

  public logout(): void {
    if(this.currentUser()){
      this.http.post(`${this.environment.apiUrl()}Account/logout`,{},{ withCredentials: true }).pipe(
        finalize(() => {
          this.clearLocalSession();
        })
      ).subscribe();
    }
    else{
      this.clearLocalSession();
    }
  }

  public getJwtToken(): string | null {
    return this.currentUser()?.token ?? null;
  }

  public getRefreshToken(): string | null{
    return this.currentUser()?.refreshToken ?? null;
  }

  private async handleAuthSuccess(user: UserDto): Promise<void> {
    this.currentUser.set(user);
    try {
      await SecureStorage.set('current_user', JSON.stringify(user));
    } catch (e) {
      console.error('Błąd zapisu do SecureStorage', e);
    }
  }

  private async clearLocalSession(): Promise<void> {
    this.currentUser.set(null);
    try {
      await SecureStorage.remove('current_user');
    } catch (e) {}
  }

  private async loadUserFromStorage(): Promise<void> {
    try {
      const userJson = await SecureStorage.get('current_user');

      if (userJson) {
        this.currentUser.set(JSON.parse(userJson as string));
      } else {
        await this.clearLocalSession();
      }
    } catch (e) {
      await this.clearLocalSession();
    }
  }
}
