import { Component, ChangeDetectionStrategy, inject, signal, computed, effect } from '@angular/core';
import { Router } from '@angular/router';
import { httpResource } from '@angular/common/http';
import {
  IonContent, IonHeader, IonToolbar, IonSegment, IonSegmentButton,
  IonLabel, IonBadge, IonSearchbar, IonList, IonItem, IonButton,
  IonIcon, SearchbarCustomEvent, SegmentCustomEvent
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmark, close } from 'ionicons/icons';

import { FriendService } from '../../core/services/friend-service';
import { MemberService } from '../../core/services/member-service';
import { UserService } from '../../core/services/user-service';
import { MemberFriendDto } from '../../core/interfaces/api/member-friend-dto';
import { MemberDto } from '../../core/interfaces/api/member-dto';
import { MemberPictureComponent } from '../../shared/member-picture/member-picture';

@Component({
  selector: 'app-friends-page',
  imports: [
    IonContent, IonHeader, IonToolbar, IonSegment, IonSegmentButton,
    IonLabel, IonBadge, IonSearchbar, IonList, IonItem, IonButton,
    IonIcon, MemberPictureComponent
  ],
  templateUrl: './friends-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FriendsPage {
  private friendService = inject(FriendService);
  private memberService = inject(MemberService);
  private userService = inject(UserService);
  private router = inject(Router);

  private currentUserId = computed(() => this.userService.currentUser()?.id);

  protected selectedSegment = signal<'friends' | 'requests'>('friends');
  protected searchQuery = signal<string>('');

  protected friendsResource = httpResource<MemberFriendDto[]>(() => {
    const userId = this.currentUserId();
    if (!userId) return undefined;
    return this.friendService.getFriendsUrl();
  });

  protected pendingRequestsResource = httpResource<MemberFriendDto[]>(() => {
    const userId = this.currentUserId();
    if (!userId) return undefined;
    return this.friendService.getPendingRequestsUrl();
  });

  protected searchResultsResource = httpResource<MemberDto[]>(() => {
    const userId = this.currentUserId();
    const query = this.searchQuery();
    if (!userId || !query) return undefined;
    return this.memberService.getSearchMembersUrl(query);
  });

  protected friends = computed(() => this.friendsResource.value() ?? []);
  protected pendingRequests = computed(() => this.pendingRequestsResource.value() ?? []);
  protected searchResults = computed(() => this.searchResultsResource.value() ?? []);

  constructor() {
    addIcons({ checkmark, close });

    effect(() => {
      this.currentUserId();
      
      this.searchQuery.set('');
      this.selectedSegment.set('friends');
    });
  }

  public ionViewWillEnter(): void {

    this.searchQuery.set('');
    this.selectedSegment.set('friends');

    if (this.currentUserId()) {
      this.friendsResource.reload();
      this.pendingRequestsResource.reload();
    }
  }

  protected onSegmentChange(event: SegmentCustomEvent): void {
    const value = event.detail.value;
    if (value === 'friends' || value === 'requests') {
      this.selectedSegment.set(value);
    }
  }

  protected onSearch(event: SearchbarCustomEvent): void {
    const query = event.detail.value?.trim() ?? '';
    this.searchQuery.set(query);
  }

  protected clearSearch(): void {
    this.searchQuery.set('');
  }

  protected acceptRequest(requesterId: string, event: Event): void {
    event.stopPropagation();
    this.friendService.acceptFriendRequest(requesterId).subscribe({
      next: () => {
        this.friendsResource.reload();
        this.pendingRequestsResource.reload();
      }
    });
  }

  protected removeOrReject(userId: string, event: Event): void {
    event.stopPropagation();
    this.friendService.removeFriendOrRequest(userId).subscribe({
      next: () => {
        this.friendsResource.reload();
        this.pendingRequestsResource.reload();
      }
    });
  }

  protected openUserProfile(userId: string): void {
    this.router.navigate(['/home/profile', userId]);
  }
}