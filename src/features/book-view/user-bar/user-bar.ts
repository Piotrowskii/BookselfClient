import { Component, inject, ChangeDetectionStrategy, output } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../../../core/services/user-service';
import { IonButton, IonIcon } from '@ionic/angular';
import { logInOutline, logOutOutline } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { MemberPictureComponent } from '../../../shared/member-picture/member-picture';
import { SyncIcon } from '../../sync/sync-icon/sync-icon';

@Component({
  selector: 'app-user-bar',
  imports: [IonButton, IonIcon, MemberPictureComponent, SyncIcon],
  templateUrl: './user-bar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './user-bar.css',
})
export class UserBar {
  public onDbChange = output<void>();

  private router = inject(Router);
  protected userService = inject(UserService);

  constructor() {
    addIcons({ logInOutline, logOutOutline });
  }

  protected goToAuth() {
    this.router.navigate(['/auth']);
  }

  protected logout() {
    this.userService.logout();
  }
}
