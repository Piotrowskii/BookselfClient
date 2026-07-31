import { afterNextRender, Component, CUSTOM_ELEMENTS_SCHEMA, effect, inject, viewChild } from '@angular/core';
import { injectStore } from 'angular-three';
import { NgtsCameraControls } from 'angular-three-soba/controls';
import * as THREE from 'three';
import { LibraryService } from '../../../core/services/library-service';
import { BookshelfScene } from "../bookshelf-scene/bookshelf-scene/bookshelf-scene";
import { Environment } from '../../../environments/environment.development';
import { NgtsGizmoHelper, NgtsGizmoViewport } from 'angular-three-soba/gizmos';
import { LibraryLightHelper } from '../helpers/library-light-helper';

@Component({
  selector: 'library-main-scene',
  imports: [BookshelfScene, NgtsCameraControls, NgtsGizmoViewport, LibraryLightHelper, NgtsGizmoHelper ],
  templateUrl: './main-scene.html',
  styleUrl: './main-scene.css',
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class MainScene {
  private store = injectStore();
  private cameraControls = viewChild.required(NgtsCameraControls);
  private libraryService = inject(LibraryService);

  protected environment = inject(Environment);

  constructor(){
    afterNextRender(() => {
      this.applySoftShadows();
      this.setInitialCameraSettings();
    });

    effect(() => {
      const controls = this.cameraControls().controls();
      const position = this.libraryService.cameraPosition();
      const look = this.libraryService.cameraLookAt();

      controls.setLookAt(
        position.x, position.y, position.z,
        look.x, look.y, look.z,
        true
      );
    })

    effect(() => {
      const cameraSpeed = this.libraryService.cameraSpeed();
      this.changeCameraSpeed(cameraSpeed);
    })
  }

  applySoftShadows(){
    const gl = this.store.gl();
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  setInitialCameraSettings(){
    const controls = this.cameraControls().controls();
    controls.enabled = false;
  }

  changeCameraSpeed(speed: number){
    const controls = this.cameraControls().controls();
    controls.smoothTime = speed;
  }
}
