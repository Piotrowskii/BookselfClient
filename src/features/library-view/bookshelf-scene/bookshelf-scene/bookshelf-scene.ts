import { CUSTOM_ELEMENTS_SCHEMA, Component, ChangeDetectionStrategy, inject, resource, afterNextRender, effect, viewChild, ElementRef, computed, untracked} from '@angular/core';
import { NgtArgs, injectStore } from 'angular-three';
import { NgtsEnvironment, NgtsSpotLight } from 'angular-three-soba/staging';
import { NgtsGizmoHelper, NgtsGizmoViewport  } from 'angular-three-soba/gizmos';
import { BookshelfRepository } from '../../../../database/repositories/bookshelf-repository';
import { LIBRARY_CONSTANTS } from '../../../../shared/library-constants';
import { LibraryService } from '../../../../core/services/library-service';
import { BookshelfObject } from '../bookshelf-object';
import * as THREE from 'three';
import { SimpleBookshelfDecoration1 } from "../../../../3d-assets/bookshelfs/simple-bookshelf/simple-bookshelf-decoration-1";
import { SimpleBookshelfBackgroundScene } from '../../../../3d-assets/bookshelfs/simple-bookshelf/simple-bookshelf-background-scene';
import { Environment } from '../../../../environments/environment.development';
import { BookshelfService } from '../../../../core/services/bookshelf-service';
import { SelectionType } from '../../../../enums/library/selection-type';
import { Bookshelf } from '../../../../database/entities/bookshelf.entity';


@Component({
  selector: 'library-bookshelf-scene',
  imports: [NgtArgs, NgtsEnvironment, NgtsGizmoHelper, BookshelfObject, SimpleBookshelfDecoration1, SimpleBookshelfBackgroundScene],
  templateUrl: './bookshelf-scene.html',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './bookshelf-scene.css',
})
export class BookshelfScene {
  private libraryService = inject(LibraryService);
  protected bookshelfService = inject(BookshelfService);
  private store = injectStore();

  protected PI = Math.PI;
  protected environment = inject(Environment);
  protected PARAMS = LIBRARY_CONSTANTS;
  protected lightTarget = new THREE.Object3D();
  protected activeBookshelfWidth = computed(() => {
    const bookshelf = this.bookshelfService.activeBookshelf();
    if(!bookshelf) return undefined;
    return this.PARAMS.getShelfWidth(bookshelf.bookWidth);
  })

  constructor(){
    const camera = this.store.camera();
    camera.position.set(0,50,50);

    afterNextRender(() => {
      this.setLightTarget();
      this.addFog();
      this.addTone();
      this.addHemisphereLight();

      if(this.environment.libraryDebugView()){
        const gl = this.store.gl(); 
    
        setTimeout(() => {
          console.log('--- PERFORMANCE STATS ---');
          console.log('Geometries in Memory:', gl.info.memory.geometries);
          console.log('Textures in Memory:', gl.info.memory.textures);
          console.log('Draw Calls per Frame:', gl.info.render.calls);
          console.log('Triangles Rendered:', gl.info.render.triangles);
        }, 2000);
      }
    });

    this.setStartCameraPosition(this.bookshelfService.activeBookshelf());

    // Camera movement
    effect(() => {
      const pos = this.libraryService.selectedObjectPosition();
      const selected = this.libraryService.selectedObject();
      const bookshelf = this.bookshelfService.activeBookshelf();

      untracked(() => {
        if(pos === undefined || selected === undefined){
          this.setStartCameraPosition(bookshelf);
          return;
        }

        switch(selected.type){
          case SelectionType.Book:
            const coords = this.getCameraCoordinatesForObject(selected.object, 1, 0.35);

            if(coords){
              const newCameraPosition = coords.position.add(new THREE.Vector3(0,1.5,0)); //small offsets for more 'cinematic' look ig
              const newCameraLookAt = coords.lookAt.add(new THREE.Vector3(0,-1.5,0));
              if(newCameraPosition.equals(this.libraryService.cameraPosition())) return;

              this.libraryService.cameraPosition.set(newCameraPosition);
              this.libraryService.cameraLookAt.set(newCameraLookAt);
            }
            break;
          default:
            this.libraryService.cameraPosition.set(new THREE.Vector3(pos.x, pos.y + 2, pos.z + this.PARAMS.CAMERA_BOOKSHELF_DISTANCE/2));
            this.libraryService.cameraLookAt.set(pos);
            break;
        }
      })
    });
  }

  setLightTarget(){
    this.lightTarget.position.set(0,5,0);
  }

  addFog(){
    const scene = this.store.scene();
    scene.fog = new THREE.Fog(0xEDEDFF,20,300);
    scene.background = new THREE.Color(0xEDEDFF);
  }

  addTone(){
    const gl = this.store.gl();
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.5;
  }

  addHemisphereLight(){
    const scene = this.store.scene();
    const hemisphere = new THREE.HemisphereLight(
      0xffe8c0,
      0x332211,
      0.8
    );
    scene.add(hemisphere);
  }

  getCameraCoordinatesForObject(targetObject: THREE.Object3D, padding: number, screenFocusY: number = 0.5): {position: THREE.Vector3, lookAt: THREE.Vector3} | undefined{
    const camera = this.store.camera();

    if(!(camera instanceof THREE.PerspectiveCamera)){
      this.libraryService.cameraPosition.set(new THREE.Vector3(0,8,12));
      this.libraryService.cameraLookAt.set(new THREE.Vector3(0,8,0));
      return undefined;
    }

    const box = new THREE.Box3().setFromObject(targetObject);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    const objectWidth = size.x;

    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);

    const distanceWidth = (objectWidth / 2) / Math.tan(hFov / 2);

    const finalDistance = distanceWidth + padding;

    const visibleHeight = 2 * finalDistance * Math.tan(vFov / 2);
    const verticalShift = (0.5 - screenFocusY) * visibleHeight;

    return {
      position: new THREE.Vector3(center.x,  center.y + verticalShift, center.z + finalDistance), 
      lookAt: new THREE.Vector3( center.x, center.y + verticalShift,  center.z)
    };
  }


  // If this ever get's changed to calculations based on real 3d object width and height
  // remember to exclude ScrollBoxHelper from calculations
  setStartCameraPosition(bookshelf: Bookshelf | null | undefined){
    const camera = this.store.camera();
    if (bookshelf === null || bookshelf === undefined || !(camera instanceof THREE.PerspectiveCamera)){
      this.libraryService.cameraPosition.set(new THREE.Vector3(0,8,12));
      this.libraryService.cameraLookAt.set(new THREE.Vector3(0,8,0));
      return;
    }

    const shelfWidth = this.PARAMS.getShelfWidth(bookshelf.bookWidth);

    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);

    const bookshelfHeight = this.PARAMS.SHELF_SPACING * bookshelf.shelves.length + (this.PARAMS.BOOKSHELF_THICKNESS * 2);
    const bookshelfWidth = shelfWidth + (this.PARAMS.BOOKSHELF_THICKNESS * 2);

    const uiTopPadding = 0.06;
    const uiBottomPadding = 0.02;
    const usableVerticalSpace = 1 - uiTopPadding - uiBottomPadding;

    const requiredVisibleHeight = bookshelfHeight / usableVerticalSpace;

    const distanceHeight = (requiredVisibleHeight / 2) / Math.tan(vFov / 2);
    const distanceWidth = (bookshelfWidth / 2) / Math.tan(hFov / 2);

    const heightOffset = 1.1; 
    const finalDistance = Math.max(distanceHeight, distanceWidth) * heightOffset;

    const actualVisibleHeight = 2 * finalDistance * Math.tan(vFov / 2);

    const verticalShift = actualVisibleHeight * (uiTopPadding - uiBottomPadding) / 2;
    const targetY = (bookshelfHeight / 2) + verticalShift;
    
    this.libraryService.cameraPosition.set(new THREE.Vector3(0, targetY, finalDistance));
    this.libraryService.cameraLookAt.set(new THREE.Vector3(0, targetY, 0));
  }

}
