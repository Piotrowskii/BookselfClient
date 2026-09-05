import { Injectable, inject } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { Environment } from '../../environments/environment.development';
import { MemberDto } from '../interfaces/api/member-dto';
import { MemberProfileDto } from '../interfaces/api/member-profile-dto';

@Injectable({
  providedIn: 'root'
})
export class MemberService {
  private environment = inject(Environment);

  public getMember(idSignal: () => string | undefined, conditionsMet: () => boolean) {
    return httpResource<MemberDto>(() => {
      const id = idSignal();
      if (!id || !conditionsMet()) return undefined;
      return `${this.environment.apiUrl()}Members/${id}`;
    });
  }

  public getMemberProfile(idSignal: () => string | undefined, conditionsMet: () => boolean) {
    return httpResource<MemberProfileDto>(() => {
      const id = idSignal();
      if (!id || !conditionsMet()) return undefined;
      return `${this.environment.apiUrl()}Members/${id}/profile`;
    });
  }
}