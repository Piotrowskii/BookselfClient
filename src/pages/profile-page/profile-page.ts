import { Component } from '@angular/core';
import { IonContent } from '@ionic/angular/standalone';
import { ProfileScreen } from '../../features/profile-screen/profile-screen';

@Component({
  selector: 'app-profile-page',
  imports: [IonContent, ProfileScreen],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.css',
})
export class ProfilePage {}
