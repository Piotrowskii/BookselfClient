import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  ChangeDetectionStrategy,
  inject,
  resource,
  viewChild,
  effect,
  signal,
  afterNextRender,
} from '@angular/core';
import { NgtArgs, injectStore } from 'angular-three';
import { NgtsCameraControls, NgtsCanvasScrollContent } from 'angular-three-soba/controls';
import { NgtsEnvironment, NgtsSpotLight } from 'angular-three-soba/staging';
import { NgtsGizmoHelper, NgtsGizmoViewport  } from 'angular-three-soba/gizmos';
import { BookshelfRepository } from '../../../../database/repositories/bookshelf-repository';
import { LIBRARY_CONSTANTS } from '../../../../shared/library-constants';
import { LibraryService } from '../../../../core/services/library-service';
import { BookshelfObject } from '../bookshelf-object';
import { LibraryLightHelper } from '../../helpers/library-light-helper';
import * as THREE from 'three';
import { SimpleBookshelfDecoration1 } from "../../../../3d-assets/bookshelfs/simple-bookshelf/simple-bookshelf-decoration-1";
import { SimpleBookshelfBackgroundScene } from '../../../../3d-assets/bookshelfs/simple-bookshelf/simple-bookshelf-background-scene';
import { Environment } from '../../../../environments/environment.development';



@Component({
  selector: 'library-bookshelf-scene',
  imports: [
    NgtsCameraControls,
    NgtArgs,
    NgtsEnvironment,
    NgtsGizmoHelper,
    NgtsGizmoViewport,
    BookshelfObject,
    LibraryLightHelper,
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
  private store = injectStore();

  protected PI = Math.PI;
  protected environment = inject(Environment);
  protected PARAMS = LIBRARY_CONSTANTS;
  protected lightTarget = new THREE.Object3D();
  protected currentBookshelf = resource({
    params: () => {
      const selected = this.libraryService.selectedBookshelf();
      return selected ? { id: selected.id } : undefined;
    },
    loader: ({params}) => this.bookshelfRepository.getOneWithBooks(params.id)
  });
  protected cameraPosition = signal(new THREE.Vector3(0,8,12));
  protected cameraLookAt = signal(new THREE.Vector3(0,8,0));
  protected cameraControls = viewChild.required(NgtsCameraControls);

  constructor(){
    const camera = this.store.camera();
    camera.position.set(0,50,50);

    afterNextRender(() => {
      this.applySoftShadows();
      this.setLightTarget();
      this.addFog();
      this.addTone();
      this.addHemisphereLight();
      this.setInitialCameraSettings();
    });

    effect(() => {
      const controls = this.cameraControls().controls();
      const position = this.cameraPosition();
      const look = this.cameraLookAt();

      controls.setLookAt(
        position.x, position.y, position.z,
        look.x, look.y, look.z,
        true
      );
    })
  }

  applySoftShadows(){
    const gl = this.store.gl();
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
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

  setInitialCameraSettings(){
    const controls = this.cameraControls().controls();
    controls.smoothTime = 0.5;
    controls.enabled = false;
  }
}
