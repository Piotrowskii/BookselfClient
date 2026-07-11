import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  viewChild,
  ElementRef,
  ChangeDetectionStrategy,
  effect,
  inject
} from '@angular/core';
import { beforeRender, NgtThreeEvent, NgtArgs } from 'angular-three';
import { Mesh, BoxGeometry, MeshBasicMaterial } from 'three';
import { NgtsCameraControls } from 'angular-three-soba/controls';
import { NgtsGrid } from 'angular-three-soba/abstractions';
import { NgtsAccumulativeShadows, NgtsCenter, NgtsEnvironment, NgtsContactShadows, NgtsStage } from 'angular-three-soba/staging';
import { NgtsGizmoHelper, NgtsGizmoViewport  } from 'angular-three-soba/gizmos';

@Component({
  selector: 'app-bookshelf-scene',
  imports: [NgtsCameraControls, NgtsGrid, NgtArgs, NgtsContactShadows, NgtsEnvironment, NgtsStage, NgtsGizmoHelper, NgtsGizmoViewport],
  templateUrl: './bookshelf-scene.html',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './bookshelf-scene.css',
})
export class BookshelfScene {

}
