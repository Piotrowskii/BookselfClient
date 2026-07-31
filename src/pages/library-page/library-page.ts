import { Component, computed, inject, signal } from '@angular/core';
import { IonContent, ViewWillEnter, ViewDidLeave } from "@ionic/angular/standalone";
import { NgtCanvas } from "angular-three/dom";
import { UiOverlay } from '../../features/library-view/ui-overlay/ui-overlay/ui-overlay';
import { MainScene } from "../../features/library-view/main-scene/main-scene";

@Component({
  selector: 'app-library-page',
  imports: [IonContent, NgtCanvas, UiOverlay, MainScene],
  templateUrl: './library-page.html',
  styleUrl: './library-page.css',
})
export class LibraryPage {
  protected onDemandRendering = signal(false);
  protected frameloop = computed(() => this.onDemandRendering() ? "demand" : "always");

  constructor() {
  
  }

  ionViewWillEnter(){
    this.onDemandRendering.set(false);
  }

  ionViewDidLeave(){
    this.onDemandRendering.set(true);
  }

}
