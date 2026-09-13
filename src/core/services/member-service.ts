import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Environment } from '../../environments/environment.development';
import { Observable } from 'rxjs';
import { MemberDto } from '../interfaces/api/member-dto';

@Injectable({
  providedIn: 'root'
})
export class MemberService {
  private environment = inject(Environment);
  private http = inject(HttpClient);

  public getMemberUrl(id: string): string {
    return `${this.environment.apiUrl()}Members/${id}`;
  }

  public getMemberProfileUrl(id: string): string {
    return `${this.environment.apiUrl()}Members/${id}/profile`;
  }

  public uploadPhoto(file: File | null): Observable<MemberDto> {
    const formData = new FormData();

    if (file) {
      formData.append('file', file);
    }

    return this.http.post<MemberDto>(`${this.environment.apiUrl()}Members/photo`, formData);
  }
}