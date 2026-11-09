import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Environment } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class FriendService {
  private http = inject(HttpClient);
  private environment = inject(Environment);

  public getFriendsUrl(): string {
    return `${this.environment.apiUrl()}Friends`;
  }

  public getPendingRequestsUrl(): string {
    return `${this.environment.apiUrl()}Friends/requests`;
  }

  public sendFriendRequest(targetId: string): Observable<void> {
    return this.http.post<void>(`${this.environment.apiUrl()}Friends/request/${targetId}`, {}, { withCredentials: true });
  }

  public acceptFriendRequest(requesterId: string): Observable<void> {
    return this.http.post<void>(`${this.environment.apiUrl()}Friends/accept/${requesterId}`, {}, { withCredentials: true });
  }

  public removeFriendOrRequest(friendId: string): Observable<void> {
    return this.http.delete<void>(`${this.environment.apiUrl()}Friends/remove/${friendId}`, { withCredentials: true });
  }
}