import { Component } from '@angular/core';
import {
  IonIcon,
  IonTitle,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonButton,
  IonContent,
  IonSelect,
  IonItem,
  IonList,
  IonSelectOption,
  IonLabel,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { helpCircle } from 'ionicons/icons';

@Component({
  selector: 'app-book-placeholder',
  standalone: true,
  imports: [IonIcon],
  templateUrl: './book-placeholder.html',
})
export class BookPlaceholder {
  constructor() {
    addIcons({ helpCircle });
  }
}
