import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { PwaInstallButton } from "../features/pwa/pwa-install-button/pwa-install-button";

@Component({
  selector: 'app-root',
  imports: [IonApp, IonRouterOutlet, PwaInstallButton],
  templateUrl: './app.html',
  styleUrl: './app.css',
  schemas: [] //TODO: jak nie działa to: CUSTOM_ELEMENTS_SCHEMA 
})
export class App {
  
}
