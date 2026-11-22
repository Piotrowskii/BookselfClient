import { Component, computed, effect, inject, OnInit, output } from '@angular/core';
import { FriendService } from '../../../core/services/friend-service';
import { Router } from '@angular/router';
import { IonItem, IonLabel, IonList, IonIcon, IonSpinner, RefresherCustomEvent, IonRefresher, IonRefresherContent, IonContent } from '@ionic/angular';
import { MemberPictureComponent } from '../../../shared/member-picture/member-picture';
import { addIcons } from 'ionicons';
import { calendarOutline, personOutline } from 'ionicons/icons';
import { FriendshipStatusBadge } from '../../../shared/friendship-status-badge/friendship-status-badge';
import { FriendConnectionStatus } from '../../../core/enums/api/friend-connection-status';

@Component({
  imports: [IonList, IonItem, MemberPictureComponent, IonLabel, IonIcon, IonSpinner, FriendshipStatusBadge, IonRefresher, IonRefresherContent, IonContent],
  selector: 'app-friend-list',
  styleUrl: './friend-list.css',
  templateUrl: './friend-list.html',
})
export class FriendList implements OnInit{
  public openMemberProfile = output<{memberId: string, status: FriendConnectionStatus}>();

  private friendService = inject(FriendService);
  private router = inject(Router);

  private activeRefresher: HTMLIonRefresherElement | null = null;

  protected friendsResource = this.friendService.friendsResource;

  constructor(){
    addIcons({personOutline, calendarOutline});

    effect(() => {
      if (!this.friendsResource.isLoading() && this.activeRefresher) {
        this.activeRefresher.complete();
        this.activeRefresher = null;
      }
    });
  }

  ngOnInit(): void {
    this.friendService.enableFetching();
  }

  protected handleRefresh(event: RefresherCustomEvent): void {
    this.activeRefresher = event.target;
    const startedReload = this.friendsResource.reload();

    if (!startedReload) {
      event.target.complete();
      this.activeRefresher = null;
    }
  }
}
