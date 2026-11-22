import { Component, inject, signal } from '@angular/core';
import { IonFab, IonFabButton, IonIcon, IonLabel, IonSegment, IonSegmentButton, IonSegmentContent, IonSegmentView, IonContent, IonCard, IonButton } from '@ionic/angular';
import { FriendList } from '../friend-list/friend-list';
import { RequestList } from '../request-list/request-list';
import { addIcons } from 'ionicons';
import { add, cloudOfflineOutline, personCircleOutline } from 'ionicons/icons';
import { SearchFriendsModal } from '../search-friends-modal/search-friends-modal';
import { InternetService } from '../../../core/services/internet-service';
import { UserService } from '../../../core/services/user-service';
import { Router } from '@angular/router';
import { FriendConnectionStatus } from '../../../core/enums/api/friend-connection-status';


@Component({
  imports: [IonSegment, IonSegmentButton, IonSegmentView, IonLabel, IonButton, IonSegmentContent, FriendList, RequestList, IonFab, IonFabButton, IonIcon, IonContent, SearchFriendsModal],
  selector: 'app-friends-screen',
  styleUrl: './friends-screen.css',
  templateUrl: './friends-screen.html',
})
export class FriendsScreen {
  private router = inject(Router);

  protected openSearchModal = signal(false);
  protected internetService = inject(InternetService);
  protected userService = inject(UserService);

  constructor(){
    addIcons({add, cloudOfflineOutline, personCircleOutline});
  }

  protected openMemberProfile(memberId: string, status: FriendConnectionStatus = FriendConnectionStatus.Friends): void {
    this.router.navigate(['/home/profile', memberId], {
      state: { friendshipStatusOverride: status }
    });
  }
}
