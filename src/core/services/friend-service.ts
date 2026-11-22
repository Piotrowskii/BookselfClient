import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Environment } from '../../environments/environment.development';
import { UserService } from './user-service';
import { InternetService } from './internet-service';
import { MemberFriendDto } from '../interfaces/api/member-friend-dto';

@Injectable({
  providedIn: 'root'
})
export class FriendService {
  private http = inject(HttpClient);
  private environment = inject(Environment);
  private userService = inject(UserService);
  private internetService = inject(InternetService);

  private shouldFetchLists = signal(false);

  public friendsResource = httpResource<MemberFriendDto[]>(() => {
    if (!this.shouldFetchLists()) return undefined;
    if (!this.userService.currentMember()) return undefined;
    if (!this.internetService.hasInternetConnection()) return undefined;

    return {
      url: this.getFriendsUrl(),
      withCredentials: true,
    };
  });

  public pendingRequestsResource = httpResource<MemberFriendDto[]>(() => {
    if (!this.shouldFetchLists()) return undefined;
    if (!this.userService.currentMember()) return undefined;
    if (!this.internetService.hasInternetConnection()) return undefined;

    return {
      url: this.getPendingRequestsUrl(),
      withCredentials: true,
    };
  });

  public enableFetching(): void {
    if (!this.shouldFetchLists()) {
      this.shouldFetchLists.set(true);
    }
  }

  public reloadAll(): void {
    if (this.shouldFetchLists()) {
      this.friendsResource.reload();
      this.pendingRequestsResource.reload();
    }
  }

  public getFriendsUrl(): string {
    return `${this.environment.apiUrl()}Friends`;
  }

  public getPendingRequestsUrl(): string {
    return `${this.environment.apiUrl()}Friends/requests`;
  }

  public sendFriendRequest(targetId: string): Observable<void> {
    return this.http.post<void>(`${this.environment.apiUrl()}Friends/request/${targetId}`, {}, { withCredentials: true }).pipe(
      tap(() => this.reloadAll())
    );
  }

  public acceptFriendRequest(requesterId: string): Observable<void> {
    return this.http.post<void>(`${this.environment.apiUrl()}Friends/accept/${requesterId}`, {}, { withCredentials: true }).pipe(
      tap(() => this.reloadAll())
    );
  }

  public removeFriendOrRequest(friendId: string): Observable<void> {
    return this.http.delete<void>(`${this.environment.apiUrl()}Friends/remove/${friendId}`, { withCredentials: true }).pipe(
      tap(() => this.reloadAll())
    );
  }
}