import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { IonRouterOutlet, IonTabs, IonTabBar, IonTabButton, IonLabel, IonIcon, NavController } from "@ionic/angular";
import { addIcons } from 'ionicons';
import { book, flask, library, people, person, personOutline } from 'ionicons/icons';

@Component({
  selector: 'app-navigation-tabs',
  imports: [IonTabs, IonTabBar, IonTabButton, IonLabel, IonIcon],
  templateUrl: './navigation-tabs.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './navigation-tabs.css',
})
export class NavigationTabs {
  private navCtrl = inject(NavController);

  constructor() {
    addIcons({ library, book, people, person, flask });
  }

  protected goToOwnProfile(): void {
    this.navCtrl.navigateRoot('/home/profile');
  }
}
