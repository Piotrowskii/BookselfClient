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
import { FriendsScreen } from '../../features/friends-screen/friends-screen/friends-screen';

@Component({
  selector: 'app-friends-page',
  imports: [IonContent,FriendsScreen],
  templateUrl: './friends-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FriendsPage {
  
}