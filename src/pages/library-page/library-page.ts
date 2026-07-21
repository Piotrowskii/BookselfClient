import { Component, computed, inject, signal } from '@angular/core';
import { IonContent, ViewWillEnter, ViewDidLeave } from "@ionic/angular/standalone";
import { NgtCanvas } from "angular-three/dom";
import { BookshelfScene } from '../../features/library-view/bookshelf-scene/bookshelf-scene/bookshelf-scene';
import { UiOverlay } from '../../features/library-view/ui-overlay/ui-overlay/ui-overlay';


@Component({
  selector: 'app-library-page',
  imports: [IonContent, NgtCanvas, BookshelfScene, UiOverlay],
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
