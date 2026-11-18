import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { IonContent } from '@ionic/angular';
import { ProfileScreen } from '../../features/profile-screen/profile-screen';

@Component({
  selector: 'app-profile-page',
  imports: [IonContent, ProfileScreen],
  templateUrl: './profile-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './profile-page.css',
})
export class ProfilePage {
  private route = inject(ActivatedRoute);

  protected userId = toSignal(this.route.paramMap.pipe(map(params => params.get('id'))));
}
