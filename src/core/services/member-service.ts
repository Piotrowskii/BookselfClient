import { Injectable, inject } from '@angular/core';
import { Environment } from '../../environments/environment.development';
import { MemberUpdateDto } from '../interfaces/api/member-update-dto';
import { HttpClient } from '@angular/common/http';
import { MemberDto } from '../interfaces/api/member-dto';
import { Observable } from 'rxjs';
import { UserService } from './user-service';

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

  private apiUrlWithPreferedLanguage(url: string){
    const preferedBookSource = this.userService.preferedBookSource();
    const baseUrl = this.environment.apiUrl() + url;
    return preferedBookSource !== undefined ? baseUrl + `?language=${preferedBookSource}` : baseUrl;
  }
}