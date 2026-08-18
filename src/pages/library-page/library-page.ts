import { Component, computed, effect, inject, signal } from '@angular/core';
import { IonContent, ViewWillEnter, ViewDidLeave, IonIcon, IonSpinner, IonText } from "@ionic/angular/standalone";
import { NgtCanvas } from "angular-three/dom";
import { UiOverlay } from '../../features/library-view/ui-overlay/ui-overlay/ui-overlay';
import { MainScene } from "../../features/library-view/main-scene/main-scene";
import { progress } from 'angular-three-soba/loaders';
import { addIcons } from 'ionicons';
import { library, libraryOutline } from 'ionicons/icons';
import * as THREE from 'three';

@Component({
  selector: 'app-library-page',
  imports: [IonContent, NgtCanvas, UiOverlay, MainScene, IonIcon, IonSpinner, IonText],
  templateUrl: './library-page.html',
  styleUrl: './library-page.css',
})
export class LibraryPage {
  protected onDemandRendering = signal(false);
  protected frameloop = computed(() => this.onDemandRendering() ? "demand" : "always");
  protected isLoaded = signal(false);
  private loadingState = progress();

  constructor() {
    addIcons({library});
    THREE.DefaultLoadingManager.onLoad = () => {
      setTimeout(() => {
        this.isLoaded.set(true);
      },100)
    };
  }

  ionViewWillEnter(){
    this.onDemandRendering.set(false);
  }

  ionViewDidLeave(){
    this.onDemandRendering.set(true);
  }

}
