import { Component, signal } from '@angular/core';
import { IonFab, IonFabButton, IonIcon, IonLabel, IonSegment, IonSegmentButton, IonSegmentContent, IonSegmentView, IonContent, IonCard } from '@ionic/angular';
import { FriendList } from '../friend-list/friend-list';
import { RequestList } from '../request-list/request-list';
import { addIcons } from 'ionicons';
import { add } from 'ionicons/icons';
import { SearchFriendsModal } from '../search-friends-modal/search-friends-modal';

@Component({
  imports: [IonSegment, IonSegmentButton, IonSegmentView, IonLabel, IonSegmentContent, FriendList, RequestList, IonFab, IonFabButton, IonIcon, IonContent, SearchFriendsModal],
  selector: 'app-friends-screen',
  styleUrl: './friends-screen.css',
  templateUrl: './friends-screen.html',
})
export class FriendsScreen {
  protected openSearchModal = signal(false);

  constructor(){
    addIcons({add});
  }
}
