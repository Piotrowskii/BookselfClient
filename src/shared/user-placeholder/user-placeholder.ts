import { Component } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { person } from 'ionicons/icons';

@Component({
  selector: 'app-user-placeholder',
  standalone: true,
  imports: [IonIcon],
  templateUrl: './user-placeholder.html',
})
export class UserPlaceholder {
  constructor() {
    addIcons({ person });
  }
}
