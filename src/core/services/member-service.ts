import { Injectable, inject } from '@angular/core';
import { Environment } from '../../environments/environment.development';
import { MemberUpdateDto } from '../interfaces/api/member-update-dto';
import { HttpClient } from '@angular/common/http';
import { MemberDto } from '../interfaces/api/member-dto';
import { Observable } from 'rxjs';
import { UserService } from './user-service';
import { BookshelfNameDto } from '../interfaces/api/library-dtos';
import { SyncPayloadDto } from '../interfaces/api/syncing-dtos';

@Injectable({
  providedIn: 'root'
})
export class MemberService {
  private environment = inject(Environment);
  private http = inject(HttpClient);
  private userService = inject(UserService);

  public getMemberUrl(id: string): string {
    return `${this.environment.apiUrl()}Members/${id}`;
  }

  public getMemberProfileUrl(id: string): string {
    return this.apiUrlWithPreferedLanguage(`Members/${id}/profile`);
  }

  public uploadPhoto(file: File): Observable<MemberDto> {
    const formData = new FormData();
    formData.append('File', file);

    return this.http.post<MemberDto>(`${this.environment.apiUrl()}Members/photo`, formData);
  }

  public deletePhoto(): Observable<MemberDto> {
    return this.http.delete<MemberDto>(`${this.environment.apiUrl()}Members/photo`);
  }

  public updateMember(updateDto: MemberUpdateDto): Observable<MemberDto>{
    return this.http.put<MemberDto>(`${this.environment.apiUrl()}Members`,updateDto, { withCredentials: true } )
  }

  public getSearchMembersUrl(displayName: string): string {
    return `${this.environment.apiUrl()}Members?displayName=${encodeURIComponent(displayName)}`;
  }

  public getMemberBookshelfNames(memberId: string): Observable<BookshelfNameDto[]> {
    return this.http.get<BookshelfNameDto[]>(`${this.environment.apiUrl()}Bookshelves/member/${encodeURIComponent(memberId)}`,
      { withCredentials: true }
    );
  }

  public getMemberBookshelf(bookshelfId: string, memberId: string): Observable<SyncPayloadDto> {
    return this.http.get<SyncPayloadDto>(this.apiUrlWithPreferedLanguage(`Bookshelves/${encodeURIComponent(bookshelfId)}?memberId=${encodeURIComponent(memberId)}`),
      { withCredentials: true }
    );
  }

  private apiUrlWithPreferedLanguage(url: string): string {
    const preferedBookSource = this.userService.preferedBookSource();
    const baseUrl = this.environment.apiUrl() + url;
    if (preferedBookSource === undefined) return baseUrl;

    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}language=${preferedBookSource}`;
  }

}