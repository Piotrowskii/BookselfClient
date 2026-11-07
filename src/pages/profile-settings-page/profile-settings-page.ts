import { Component, inject } from '@angular/core';
import { IonButton, IonContent, IonIcon } from '@ionic/angular';
import { ProfileSettings } from '../../features/profile-settings/profile-settings/profile-settings';
import { addIcons } from 'ionicons';
import { arrowBack } from 'ionicons/icons';
import { Router } from '@angular/router';

@Component({
  imports: [IonContent, ProfileSettings, IonButton, IonIcon],
  selector: 'app-profile-settings-page',
  styleUrl: './profile-settings-page.css',
  templateUrl: './profile-settings-page.html',
})
export class ProfileSettingsPage {
  private router = inject(Router);

  constructor(){
    addIcons({arrowBack});
  }

  navigateToProfile(){
    this.router.navigate(['/home/profile']);
  }
}
