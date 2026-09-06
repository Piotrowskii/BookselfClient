import { Component, computed, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { IonContent, ViewWillEnter, ViewDidLeave, IonIcon, IonSpinner, IonText } from "@ionic/angular/standalone";
import { NgtCanvas } from "angular-three/dom";
import { UiOverlay } from '../../features/library-view/ui-overlay/ui-overlay/ui-overlay';
import { MainScene } from "../../features/library-view/main-scene/main-scene";
import { progress } from 'angular-three-soba/loaders';
import { addIcons } from 'ionicons';
import { library, libraryOutline } from 'ionicons/icons';
import { BookshelfService } from '../../core/services/bookshelf-service';
import { NgtFrameloop, NgtGLOptions } from 'angular-three';
import * as THREE from 'three';
import * as THREE_WG from 'three/webgpu';
import WebGPU from 'three/addons/capabilities/WebGPU.js';

@Component({
  selector: 'app-library-page',
  imports: [IonContent, NgtCanvas, UiOverlay, MainScene, IonIcon, IonSpinner, IonText],
  templateUrl: './library-page.html',
  styleUrl: './library-page.css',
})
export class LibraryPage {
  protected onDemandRendering = signal(false);
  protected isLoaded = signal(false);
  private bookshelfService = inject(BookshelfService);

  protected frameloop = signal<NgtFrameloop>('never');
	protected glFactory: NgtGLOptions = (defaultOptions) => {

    // WebGL if WebGpu is not available
    if (!WebGPU.isAvailable()) {
      const fallbackRenderer = new THREE.WebGLRenderer({
        canvas: defaultOptions.canvas as HTMLCanvasElement,
        antialias: true,
      });
      this.frameloop.set('always'); 
      this.isLoaded.set(true);
      return fallbackRenderer;
    }

    const renderer = new THREE_WG.WebGPURenderer({
      canvas: defaultOptions.canvas as HTMLCanvasElement,
      antialias: true,
      forceWebGL: false,
    });

    renderer.init().then(() => {
      this.frameloop.set('always');
      this.isLoaded.set(true);
    }).catch(err => {
      console.error('Failed to initialize WebGPU renderer:', err);
    });

    return renderer as any;
  };

  constructor() {
    addIcons({library});
  }

  ionViewWillEnter(){
    this.frameloop.set('always');
    this.bookshelfService.onIonViewWillEnter();
  }

  ionViewDidLeave(){
    this.frameloop.set('demand');
  }

}
