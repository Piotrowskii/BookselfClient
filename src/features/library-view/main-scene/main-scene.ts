import { afterNextRender, ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, effect, inject, viewChild } from '@angular/core';
import { beforeRender, injectStore } from 'angular-three';
import { NgtsCameraControls } from 'angular-three-soba/controls';
import * as THREE from 'three';
import { LibraryService } from '../../../core/services/library-service';
import { BookshelfScene } from '../bookshelf-scene/bookshelf-scene/bookshelf-scene';
import { Environment } from '../../../environments/environment.development';
import { NgtsGizmoHelper, NgtsGizmoViewport } from 'angular-three-soba/gizmos';
import { LibraryLightHelper } from '../helpers/library-light-helper';
import { LibraryFpsMonitor } from '../helpers/fps-monitor';

@Component({
  selector: 'library-main-scene',
  imports: [BookshelfScene, NgtsCameraControls, NgtsGizmoViewport, LibraryLightHelper, NgtsGizmoHelper, LibraryFpsMonitor ],
  templateUrl: './main-scene.html',
  styleUrl: './main-scene.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MainScene {
  private store = injectStore();
  private cameraControls = viewChild.required(NgtsCameraControls);
  private libraryService = inject(LibraryService);
  private currentObjectPosition = new THREE.Vector3();

  protected environment = inject(Environment);

  constructor() {
    afterNextRender(() => {
      this.applySoftShadows();
      this.setInitialCameraSettings();
      this.turnOnClipping();
      this.setPrecisionToMedium();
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

      console.log('DPR:', this.store.viewport().dpr);
      console.log('precision:', this.store.gl().capabilities.precision);
      const camera = this.store.camera() as THREE.PerspectiveCamera;
      console.log('fov:', camera.fov);
    })

    beforeRender(() => {
      const selected = this.libraryService.selectedObject();
      
      if(selected === undefined){
        if(this.libraryService.selectedObjectPosition !== undefined) this.libraryService.selectedObjectPosition.set(undefined);
        return;
      }

      selected.object.getWorldPosition(this.currentObjectPosition);

      this.libraryService.selectedObjectPosition.set(this.currentObjectPosition.clone());
    });

    effect(() => {
      const cameraSpeed = this.libraryService.cameraSpeed();
      this.changeCameraSpeed(cameraSpeed);
    });
  }

  applySoftShadows() {
    const gl = this.store.gl();
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  setInitialCameraSettings() {
    const controls = this.cameraControls().controls();
    controls.enabled = false;
  }

  changeCameraSpeed(speed: number) {
    const controls = this.cameraControls().controls();
    controls.smoothTime = speed;
  }

  turnOnClipping() {
    const gl = this.store.gl();
    gl.localClippingEnabled = true;
  }

  setPrecisionToMedium(){
    const gl = this.store.gl();
    gl.capabilities.precision = 'mediump';
  }
}
