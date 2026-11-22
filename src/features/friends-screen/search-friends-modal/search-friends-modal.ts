import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SegmentCustomEvent, SearchbarCustomEvent, IonModal, IonButton, IonIcon, IonItem, IonList, IonButtons, IonSearchbar, IonToolbar, IonContent, IonTitle, IonHeader, IonSpinner, IonLabel } from '@ionic/angular';
import { MemberFriendDto } from '../../../core/interfaces/api/member-friend-dto';
import { FriendService } from '../../../core/services/friend-service';
import { MemberService } from '../../../core/services/member-service';
import { UserService } from '../../../core/services/user-service';
import { addIcons } from 'ionicons';
import { MemberPictureComponent } from '../../../shared/member-picture/member-picture';
import { DatePipe } from '@angular/common';
import { alertCircleOutline, calendarOutline, checkmark, checkmarkOutline, peopleOutline, personAddOutline, personRemoveOutline } from 'ionicons/icons';
import { FriendshipStatusBadge } from '../../../shared/friendship-status-badge/friendship-status-badge';
import { FriendConnectionStatus } from '../../../core/enums/api/friend-connection-status';

@Component({
  imports: [IonModal, IonButton, IonIcon, MemberPictureComponent, IonItem, IonList, IonSearchbar, IonToolbar, IonContent, IonHeader, IonSpinner, IonLabel, FriendshipStatusBadge],
  selector: 'app-search-friends-modal',
  styleUrl: './search-friends-modal.css',
  templateUrl: './search-friends-modal.html',
})
export class SearchFriendsModal {
  public isOpen = input(false);
  public onClose = output<void>();
  public openMemberProfile = output<{memberId: string, status: FriendConnectionStatus}>();

  private friendService = inject(FriendService);
  private memberService = inject(MemberService);
  private userService = inject(UserService);
  private router = inject(Router);

  protected searchQuery = signal<string>('');

  protected searchResultsResource = httpResource<MemberFriendDto[]>(() => {
    const currentMember = this.userService.currentMember();
    const query = this.searchQuery();
    if (!currentMember || !query) return undefined;
    return this.memberService.getSearchMembersUrl(query);
  });

  protected readonly FriendConnectionStatus = FriendConnectionStatus;

  protected processingRequestId = signal<string | null>(null);
  protected sentRequests = signal<Set<string>>(new Set());
  protected acceptedRequests = signal<Set<string>>(new Set());
  protected requestError = signal(false);

  constructor() {
    addIcons({ calendarOutline, alertCircleOutline, personRemoveOutline, peopleOutline, checkmark, checkmarkOutline, personAddOutline});
  }

  protected getEffectiveStatus(member: MemberFriendDto): FriendConnectionStatus {
    if (this.acceptedRequests().has(member.id)) {
      return FriendConnectionStatus.Friends;
    }
    if (this.sentRequests().has(member.id)) {
      return FriendConnectionStatus.PendingSentByMe;
    }
    return member.friendshipStatus;
  }

  protected onSearch(event: SearchbarCustomEvent): void {
    const query = event.detail.value?.trim() ?? '';
    this.searchQuery.set(query);
  }

  protected clearSearch(): void {
    this.searchQuery.set('');
  }

  protected async openUserProfile(userId: string, status: FriendConnectionStatus, modal: IonModal){
    await modal.dismiss();
    this.openMemberProfile.emit({memberId: userId, status: status})
  }

  protected sendRequest(userId: string, event: Event): void {
    event.stopPropagation();

    if (this.processingRequestId() || this.sentRequests().has(userId)) {
      return;
    }

    this.requestError.set(false);
    this.processingRequestId.set(userId);

    this.friendService.sendFriendRequest(userId).subscribe({
      next: () => {
        this.sentRequests.update(current => new Set(current).add(userId));
        this.processingRequestId.set(null);
      },
      error: () => {
        this.processingRequestId.set(null);
        this.requestError.set(true);
      }
    });
  }

  protected acceptRequest(userId: string, event: Event): void {
    event.stopPropagation();

    if (this.processingRequestId() || this.acceptedRequests().has(userId)) {
      return;
    }

    this.requestError.set(false);
    this.processingRequestId.set(userId);

    this.friendService.acceptFriendRequest(userId).subscribe({
      next: () => {
        this.acceptedRequests.update(current => new Set(current).add(userId));
        this.processingRequestId.set(null);
      },
      error: () => {
        this.processingRequestId.set(null);
        this.requestError.set(true);
      }
    });
  }

  protected closeModal(): void {
    this.onClose.emit();
  }
}
