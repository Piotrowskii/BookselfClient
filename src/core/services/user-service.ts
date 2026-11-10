import { Injectable, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { finalize, firstValueFrom, Observable, tap, throwError } from 'rxjs';
import { Environment } from '../../environments/environment.development';
import { SecureStorage } from '@aparajita/capacitor-secure-storage';
import { LoginDto } from '../interfaces/api/login-dto';
import { RegisterDto } from '../interfaces/api/register-dto';
import { UserDto } from '../interfaces/api/user-dto';
import { RefreshTokenDto } from '../interfaces/api/refresh-token-dto';
import { BookSourceLanguage, getBookSourceFromLanguageTag } from '../enums/api/book-source-language';
import { MemberDto } from '../interfaces/api/member-dto';
import { Device } from '@capacitor/device';
import { MemberPreferencesDto } from '../interfaces/api/member-preferences-dto';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  public currentUser = signal<UserDto | null>(null);
  public currentMember = signal<MemberDto | null>(null);
  public preferedBookSource = signal<BookSourceLanguage>(BookSourceLanguage.Polish);

  private http = inject(HttpClient);
  private environment = inject(Environment);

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

  public checkUsernameAvailabilityUrl(displayName: string): string {
    return `${this.environment.apiUrl()}Account/check-username?displayName=${encodeURIComponent(displayName)}`;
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
      .pipe(tap((response: UserDto) => this.updateCurrentUser(response)));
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

  public async updateUserMemberInformation(information?: MemberDto){
    const currentInfo = this.currentUser();
    if(currentInfo === null) return;

    try{
      const updatedInfo = information ?? await firstValueFrom(this.http.get<MemberDto>(`${this.environment.apiUrl()}Members/${currentInfo.id}`));
      this.currentMember.set(updatedInfo);
      await SecureStorage.set('current_member', JSON.stringify(updatedInfo));

      if (updatedInfo.preferences.preferredLanguage != null) {
        await this.setBookSourceLanguage(updatedInfo.preferences.preferredLanguage);
      }
    }
    catch(e){
      console.error('Error updating info about loged in member', e);
    }
  }

  private async handleAuthSuccess(user: UserDto): Promise<void> {
    await this.updateCurrentUser(user);
    await this.updateUserMemberInformation();
  }

  public async updateMemberPreferences(preferences: MemberPreferencesDto): Promise<boolean> {
    try {
      const updatedPreferences = await firstValueFrom(
        this.http.put<MemberPreferencesDto>(`${this.environment.apiUrl()}Members/preferences`, preferences)
      );

      if(updatedPreferences.preferredLanguage !== null){
        await this.setBookSourceLanguage(updatedPreferences.preferredLanguage);
      }

      const currentMember = this.currentMember();

      if (currentMember) {
        await this.updateUserMemberInformation({ ...currentMember, preferences: updatedPreferences});
      }

      return true;
    }
    catch (e) {
      console.error('Error updating member preferences', e);
      return false;
    }
  }

  private async updateCurrentUser(user: UserDto): Promise<void>{
    this.currentUser.set(user);
    try {
      await SecureStorage.set('current_user', JSON.stringify(user));
    } catch (e) {
      console.error('Błąd zapisu current_user do SecureStorage', e);
    }
  } 

  private async clearLocalSession(): Promise<void> {
    this.currentUser.set(null);
    this.currentMember.set(null);
    try {
      await SecureStorage.remove('current_user');
      await SecureStorage.remove('current_member');
    } catch (e) {}
  }

  private async getDeviceLanguageTag(): Promise<string | null>{
    try{
      return (await Device.getLanguageTag()).value;
    }
    catch{
      return null;
    }
  }

  public async setBookSourceLanguage(bookSource: BookSourceLanguage | undefined = undefined){
    if(bookSource === undefined){
      const languageTag = await this.getDeviceLanguageTag();
      bookSource = getBookSourceFromLanguageTag(languageTag ?? 'pl');
    }

    try{
      this.preferedBookSource.set(bookSource);
      await SecureStorage.set('current_book_source', JSON.stringify(bookSource));
    }
    catch(e){
      console.error('Błąd zapisu current_book_source do SecureStorage', e);  
    }
  }

  private async loadUserFromStorage(): Promise<void> {
    try {
      const userJson = await SecureStorage.get('current_user');
      const memberJson = await SecureStorage.get('current_member');
      const memberLanguage = await SecureStorage.get('current_book_source');

      if (userJson && memberJson) {
        this.currentUser.set(JSON.parse(userJson as string));
        this.currentMember.set(JSON.parse(memberJson as string));
      } else {
        await this.clearLocalSession();
      }

      const savedBookSourceLanguage = this.currentMember()?.preferences.preferredLanguage;

      // Updating language preferences
      if (savedBookSourceLanguage != null) {
        await this.setBookSourceLanguage(savedBookSourceLanguage);
      } else if (memberLanguage != null) {
        this.preferedBookSource.set(JSON.parse(memberLanguage as string));
      } else {
        await this.setBookSourceLanguage();
      }

      
    } catch (e) {
      console.error('Error loading user from storage', e);
      await this.clearLocalSession();
      await this.setBookSourceLanguage();
    }
  }
}
