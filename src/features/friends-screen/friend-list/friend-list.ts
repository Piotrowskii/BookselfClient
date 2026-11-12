import { Component, computed, inject } from '@angular/core';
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

@Component({
  imports: [IonList, IonItem, MemberPictureComponent, IonLabel, IonIcon, IonSpinner, DatePipe],
  selector: 'app-friend-list',
  styleUrl: './friend-list.css',
  templateUrl: './friend-list.html',
})
export class FriendList {
  private friendService = inject(FriendService);
  private memberService = inject(MemberService);
  private userService = inject(UserService);
  private router = inject(Router);

  constructor(){
    addIcons({personOutline, calendarOutline});
  }

  protected friendsResource = httpResource<MemberFriendDto[]>(() => {
    const currentMember = this.userService.currentMember();
    if (currentMember === null) return undefined;
    return this.friendService.getFriendsUrl();
  });

  protected openMemberProfile(memberId: string): void {
    this.router.navigate(['/home/profile', memberId]);
  }
}
