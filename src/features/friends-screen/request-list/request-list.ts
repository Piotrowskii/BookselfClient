import { Component, computed, effect, inject, output, signal } from '@angular/core';
import { FriendService } from '../../../core/services/friend-service';
import { httpResource } from '@angular/common/http';
import { Router } from '@angular/router';
import { MemberFriendDto } from '../../../core/interfaces/api/member-friend-dto';
import { MemberService } from '../../../core/services/member-service';
import { UserService } from '../../../core/services/user-service';
import { IonList, IonItem, IonLabel, IonIcon, IonSpinner, IonButton, RefresherCustomEvent, IonContent, IonRefresher, IonRefresherContent } from '@ionic/angular';
import { MemberPictureComponent } from '../../../shared/member-picture/member-picture';
import { addIcons } from 'ionicons';
import { alertCircleOutline, calendarOutline, checkmark, close, mailOpenOutline, personOutline } from 'ionicons/icons';
import { DatePipe } from '@angular/common';
import { FriendConnectionStatus } from '../../../core/enums/api/friend-connection-status';

@Component({
  imports: [IonList, IonItem, MemberPictureComponent, IonLabel, IonIcon, IonSpinner, IonButton, DatePipe, IonContent, IonRefresher, IonRefresherContent],
  selector: 'app-request-list',
  styleUrl: './request-list.css',
  templateUrl: './request-list.html',
})
export class RequestList {
  public openMemberProfile = output<{memberId: string, status: FriendConnectionStatus}>();

  private friendService = inject(FriendService);
  private memberService = inject(MemberService);
  private userService = inject(UserService);
  private router = inject(Router);

  private activeRefresher: HTMLIonRefresherElement | null = null;

   protected pendingRequestsResource = this.friendService.pendingRequestsResource;

  constructor(){
    addIcons({alertCircleOutline, mailOpenOutline, checkmark, close, calendarOutline});

    effect(() => {
      if (!this.pendingRequestsResource.isLoading() && this.activeRefresher) {
        this.activeRefresher.complete();
        this.activeRefresher = null;
      }
    });
  }

  protected handleRefresh(event: RefresherCustomEvent): void {
    this.activeRefresher = event.target;
    const startedReload = this.pendingRequestsResource.reload();

    if (!startedReload) {
      event.target.complete();
      this.activeRefresher = null;
    }
  }

  protected acceptRequest(requesterId: string, event: Event): void {
    event.stopPropagation();
    this.friendService.acceptFriendRequest(requesterId).subscribe();
  }

  protected removeOrReject(memberId: string, event: Event): void {
    event.stopPropagation();
    this.friendService.removeFriendOrRequest(memberId).subscribe();
  }
}
