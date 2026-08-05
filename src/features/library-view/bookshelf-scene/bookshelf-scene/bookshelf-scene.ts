import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  ChangeDetectionStrategy,
  inject,
  resource,
  afterNextRender,
  effect,
  viewChild,
  ElementRef,
  computed,
} from '@angular/core';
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
import { LibraryMode } from '../../../../enums/library/library-mode';
import { LibraryEditService } from '../../../../core/services/library-edit-service';



@Component({
  selector: 'library-bookshelf-scene',
  imports: [
    NgtArgs,
    NgtsEnvironment,
    NgtsGizmoHelper,
    BookshelfObject,
    SimpleBookshelfDecoration1,
    SimpleBookshelfBackgroundScene,
  ],
  templateUrl: './bookshelf-scene.html',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './bookshelf-scene.css',
})
export class BookshelfScene {
  private bookshelfRepository = inject(BookshelfRepository);
  private libraryService = inject(LibraryService);
  private libEditService = inject(LibraryEditService);
  private store = injectStore();

  protected bookshelfGroup = viewChild<ElementRef<THREE.Group>>('bookshelfGroup');
  protected PI = Math.PI;
  protected environment = inject(Environment);
  protected PARAMS = LIBRARY_CONSTANTS;
  protected lightTarget = new THREE.Object3D();
  protected currentBookshelf = computed(() => {
    const selected = this.libraryService.selectedBookshelf.value();
    const active = this.libEditService.activeBookshelf.value();
    const mode = this.libraryService.libraryMode();

    return mode === LibraryMode.View ? selected : active;
  });

  constructor(){
    const camera = this.store.camera();
    camera.position.set(0,50,50);

    afterNextRender(() => {
      this.setLightTarget();
      this.addFog();
      this.addTone();
      this.addHemisphereLight();
    });

    this.setStartCameraPosition();

    effect(() => {
      const pos = this.libraryService.selectedObjectPosition();
      if(pos === undefined){
        this.setStartCameraPosition();
        return;
      }

      this.libraryService.cameraPosition.set(new THREE.Vector3(pos.x, pos.y + 2, pos.z + this.PARAMS.CAMERA_BOOKSHELF_DISTANCE/2));
      this.libraryService.cameraLookAt.set(pos);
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

  // If this ever get's changed to calculations based on real 3d object width and height
  // remember to exclude ScrollBoxHelper from calculations
  setStartCameraPosition(){
    const bookshelf = this.currentBookshelf();
    const camera = this.store.camera();
    if (bookshelf === null || bookshelf === undefined || !(camera instanceof THREE.PerspectiveCamera)){
      this.libraryService.cameraPosition.set(new THREE.Vector3(0,8,12));
      this.libraryService.cameraLookAt.set(new THREE.Vector3(0,8,0));
      return;
    }

    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);

    const bookshelfHeight = this.PARAMS.SHELF_SPACING * bookshelf.shelves.length + (this.PARAMS.BOOKSHELF_THICKNESS * 2);
    const bookshelfWidth = this.PARAMS.SHELF_WIDTH + (this.PARAMS.BOOKSHELF_THICKNESS * 2);

    const distanceHeight = (bookshelfHeight / 2) / Math.tan(vFov / 2);
    const distanceWidth = (bookshelfWidth / 2) / Math.tan(hFov / 2);

    const heightOffset = 1.2;
    const distance = Math.max(distanceHeight, distanceWidth);


    this.libraryService.cameraPosition.set(new THREE.Vector3(0,bookshelfHeight/2, distance * heightOffset));
    this.libraryService.cameraLookAt.set(new THREE.Vector3(0,bookshelfHeight/2, 0));
  }

}
