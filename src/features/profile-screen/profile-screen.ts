import { Component, inject, signal, resource } from '@angular/core';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import {
  logInOutline,
  personCircleOutline,
  personAddOutline,
  logOutOutline,
  ellipse,
  libraryOutline,
  checkmarkDoneOutline,
  starOutline,
  heartOutline,
  bookOutline,
} from 'ionicons/icons';
import {
  IonContent,
  IonButton,
  IonIcon,
  IonText,
  IonItem,
  IonLabel,
  IonAvatar,
  IonList,
  IonGrid,
  IonRow,
  IonCol,
  IonBadge,
} from '@ionic/angular/standalone';
import { MemberService } from '../../core/services/member-service';
import { MemberProfileDto } from '../../core/interfaces/api/member-dto';

export interface MockFriend {
  id: string;
  name: string;
  avatarUrl: string;
}

@Component({
  selector: 'app-profile-screen',
  imports: [
    IonContent,
    IonButton,
    IonIcon,
    IonText,
    IonItem,
    IonLabel,
    IonAvatar,
    IonList,
    IonGrid,
    IonRow,
    IonCol,
    IonBadge,
  ],
  templateUrl: './profile-screen.html',
})
export class ProfileScreen {
  private router = inject(Router);
  private memberService = inject(MemberService);

  protected isLoggedIn = signal(true);

  protected isCurrentUser = signal(false);

  protected profileIdToLoad = signal('mock-123');

  protected mockFriends = signal<MockFriend[]>([
    { id: 'f1', name: 'Marek', avatarUrl: 'https://ionicframework.com/docs/img/demos/avatar.svg' },
    { id: 'f2', name: 'Zosia', avatarUrl: 'https://ionicframework.com/docs/img/demos/avatar.svg' },
  ]);

  protected memberProfile = resource({
    loader: async () => {
      const currentId = this.profileIdToLoad();

      return await this.memberService.getMemberProfileMock(currentId);
    },
  });

  constructor() {
    addIcons({
      logInOutline,
      personCircleOutline,
      personAddOutline,
      logOutOutline,
      ellipse,
      libraryOutline,
      checkmarkDoneOutline,
      starOutline,
      heartOutline,
      bookOutline,
    });
  }

  protected navigateToAuth(): void {
    this.router.navigate(['/auth']);
  }

  protected logout(): void {
    console.log('Wylogowano');
  }

  protected addFriend(): void {
    console.log('Dodano do znajomych');
  }
}
