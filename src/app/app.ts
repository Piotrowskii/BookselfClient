import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';

@Component({
  selector: 'app-root',
  imports: [IonApp, IonRouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
  schemas: [] //TODO: jak nie działa to: CUSTOM_ELEMENTS_SCHEMA 
})
export class App {
  
}
