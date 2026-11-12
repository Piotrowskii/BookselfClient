import { Component, computed, inject, signal } from '@angular/core';
import { FriendService } from '../../../core/services/friend-service';
import { httpResource } from '@angular/common/http';
import { Router } from '@angular/router';
import { MemberFriendDto } from '../../../core/interfaces/api/member-friend-dto';
import { MemberService } from '../../../core/services/member-service';
import { UserService } from '../../../core/services/user-service';
import { IonList, IonItem, IonLabel, IonIcon, IonSpinner, IonButton } from '@ionic/angular';
import { MemberPictureComponent } from '../../../shared/member-picture/member-picture';
import { addIcons } from 'ionicons';
import { alertCircleOutline, calendarOutline, checkmark, close, mailOpenOutline, personOutline } from 'ionicons/icons';
import { DatePipe } from '@angular/common';

@Component({
  imports: [IonList, IonItem, MemberPictureComponent, IonLabel, IonIcon, IonSpinner, IonButton, DatePipe],
  selector: 'app-request-list',
  styleUrl: './request-list.css',
  templateUrl: './request-list.html',
})
export class RequestList {
  private friendService = inject(FriendService);
  private memberService = inject(MemberService);
  private userService = inject(UserService);
  private router = inject(Router);

  constructor(){
    addIcons({alertCircleOutline, mailOpenOutline, checkmark, close, calendarOutline});
  }

  protected pendingRequestsResource = httpResource<MemberFriendDto[]>(() => {
    const currentMember = this.userService.currentMember();
    if (currentMember === null) return undefined;
    return this.friendService.getPendingRequestsUrl();
  });


  protected acceptRequest(requesterId: string, event: Event): void {
    event.stopPropagation();
    this.friendService.acceptFriendRequest(requesterId).subscribe({
      // next: () => {
      //   this.friendsResource.reload();
      //   this.pendingRequestsResource.reload();
      // }
    });
  }

  protected removeOrReject(memberId: string, event: Event): void {
    event.stopPropagation();
    this.friendService.removeFriendOrRequest(memberId).subscribe({
      // next: () => {
      //   this.friendsResource.reload();
      //   this.pendingRequestsResource.reload();
      // }
    });
  }

  protected openMemberProfile(memberId: string): void {
    this.router.navigate(['/home/profile', memberId]);
  }
}
