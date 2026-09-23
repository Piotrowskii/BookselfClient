import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../../../core/services/user-service';
import { UserPlaceholder } from '../../../shared/user-placeholder/user-placeholder';
import { IonButton, IonIcon } from '@ionic/angular/standalone';
import { logInOutline, logOutOutline } from 'ionicons/icons';
import { addIcons } from 'ionicons';

@Component({
  selector: 'app-user-bar',
  imports: [UserPlaceholder, IonButton, IonIcon],
  templateUrl: './user-bar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './user-bar.css',
})
export class UserBar {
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
