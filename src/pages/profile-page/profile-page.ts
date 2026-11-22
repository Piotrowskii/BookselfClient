import { Component, ChangeDetectionStrategy, inject, linkedSignal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { IonContent } from '@ionic/angular';
import { ProfileScreen } from '../../features/profile-screen/profile-screen';
import { FriendConnectionStatus } from '../../core/enums/api/friend-connection-status';

@Component({
  selector: 'app-profile-page',
  imports: [IonContent, ProfileScreen],
  templateUrl: './profile-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './profile-page.css',
})
export class ProfilePage {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  protected userId = toSignal(this.route.paramMap.pipe(map(params => params.get('id'))));
  protected navigationFriendshipStatus = linkedSignal<FriendConnectionStatus | null>(() => {
    this.userId();
    const navState = this.router.currentNavigation()?.extras.state ?? history.state;
    return (navState?.['friendshipStatusOverride'] as FriendConnectionStatus) ?? null;
  });
}
