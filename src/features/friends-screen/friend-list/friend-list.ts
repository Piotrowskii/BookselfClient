import { Component, computed, inject, OnInit } from '@angular/core';
import { FriendService } from '../../../core/services/friend-service';
import { MemberService } from '../../../core/services/member-service';
import { UserService } from '../../../core/services/user-service';
import { Router } from '@angular/router';
import { httpResource } from '@angular/common/http';
import { MemberFriendDto } from '../../../core/interfaces/api/member-friend-dto';
import { IonItem, IonLabel, IonList, IonIcon, IonSpinner } from '@ionic/angular';
import { MemberPictureComponent } from '../../../shared/member-picture/member-picture';
import { addIcons } from 'ionicons';
import { calendarOutline, personOutline } from 'ionicons/icons';
import { DatePipe } from '@angular/common';
import { FriendshipStatusBadge } from '../../../shared/friendship-status-badge/friendship-status-badge';

@Component({
  imports: [IonList, IonItem, MemberPictureComponent, IonLabel, IonIcon, IonSpinner, DatePipe, FriendshipStatusBadge],
  selector: 'app-friend-list',
  styleUrl: './friend-list.css',
  templateUrl: './friend-list.html',
})
export class FriendList implements OnInit{
  private friendService = inject(FriendService);
  private router = inject(Router);


  protected friendsResource = this.friendService.friendsResource;

  constructor(){
    addIcons({personOutline, calendarOutline});
  }

  ngOnInit(): void {
    this.friendService.enableFetching();
  }

  protected openMemberProfile(memberId: string): void {
    this.router.navigate(['/home/profile', memberId]);
  }
}
