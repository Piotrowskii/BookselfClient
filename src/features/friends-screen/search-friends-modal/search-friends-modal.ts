import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SegmentCustomEvent, SearchbarCustomEvent, IonModal, IonButton, IonIcon, IonItem, IonList, IonButtons, IonSearchbar, IonToolbar, IonContent, IonTitle, IonHeader, IonSpinner, IonLabel } from '@ionic/angular';
import { MemberDto } from '../../../core/interfaces/api/member-dto';
import { MemberFriendDto } from '../../../core/interfaces/api/member-friend-dto';
import { FriendService } from '../../../core/services/friend-service';
import { MemberService } from '../../../core/services/member-service';
import { UserService } from '../../../core/services/user-service';
import { addIcons } from 'ionicons';
import { MemberPictureComponent } from '../../../shared/member-picture/member-picture';
import { DatePipe } from '@angular/common';
import { alertCircleOutline, calendarOutline, checkmark, personAddOutline, personRemoveOutline } from 'ionicons/icons';

@Component({
  imports: [IonModal, IonButton, IonIcon, MemberPictureComponent, IonItem, IonList, IonSearchbar, IonToolbar, IonContent, IonHeader, IonSpinner, IonLabel, DatePipe],
  selector: 'app-search-friends-modal',
  styleUrl: './search-friends-modal.css',
  templateUrl: './search-friends-modal.html',
})
export class SearchFriendsModal {
  public isOpen = input(false);
  public onClose = output<void>();

  private friendService = inject(FriendService);
  private memberService = inject(MemberService);
  private userService = inject(UserService);
  private router = inject(Router);

  protected searchQuery = signal<string>('');

  protected searchResultsResource = httpResource<MemberDto[]>(() => {
    const currentMember = this.userService.currentMember();
    const query = this.searchQuery();
    if (!currentMember || !query) return undefined;
    return this.memberService.getSearchMembersUrl(query);
  });

  protected sendingRequestId = signal<string | null>(null);
  protected sentRequests = signal<Set<string>>(new Set());
  protected requestError = signal(false);

  constructor() {
    addIcons({calendarOutline, alertCircleOutline, personRemoveOutline, checkmark, personAddOutline});
  }

  protected onSearch(event: SearchbarCustomEvent): void {
    const query = event.detail.value?.trim() ?? '';
    this.searchQuery.set(query);
  }

  protected clearSearch(): void {
    this.searchQuery.set('');
  }

  protected openUserProfile(userId: string): void {
    this.router.navigate(['/home/profile', userId]);
  }
  
  protected sendRequest(userId: string, event: Event): void {
    event.stopPropagation();

    if (this.sendingRequestId() || this.sentRequests().has(userId)) {
      return;
    }

    this.requestError.set(false);
    this.sendingRequestId.set(userId);

    this.friendService.sendFriendRequest(userId).subscribe({
      next: () => {
        this.sentRequests.update(current => {
          const updated = new Set(current);
          updated.add(userId);
          return updated;
        });

        this.sendingRequestId.set(null);
      },
      error: () => {
        this.sendingRequestId.set(null);
        this.requestError.set(true);
      }
    });
  }

  protected closeModal(): void {
    this.onClose.emit();
  }
}
