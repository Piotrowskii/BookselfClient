import { Component, ChangeDetectionStrategy } from '@angular/core';
import { IonContent } from '@ionic/angular/standalone';
import { ProfileScreen } from '../../features/profile-screen/profile-screen';

@Component({
  selector: 'app-profile-page',
  imports: [IonContent, ProfileScreen],
  templateUrl: './profile-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './profile-page.css',
})
export class ProfilePage {}
