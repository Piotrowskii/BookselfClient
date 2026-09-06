import { Injectable, inject } from '@angular/core';
import { Environment } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class MemberService {
  private environment = inject(Environment);

  public getMemberUrl(id: string): string {
    return `${this.environment.apiUrl()}Members/${id}`;
  }

  public getMemberProfileUrl(id: string): string {
    return `${this.environment.apiUrl()}Members/${id}/profile`;
  }
}