import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  viewChild,
  ElementRef,
  ChangeDetectionStrategy,
  effect,
  inject,
  resource
} from '@angular/core';
import { beforeRender, NgtThreeEvent, NgtArgs } from 'angular-three';
import { Mesh, BoxGeometry, MeshBasicMaterial } from 'three';
import { NgtsCameraControls } from 'angular-three-soba/controls';
import { NgtsGrid } from 'angular-three-soba/abstractions';
import { NgtsAccumulativeShadows, NgtsCenter, NgtsEnvironment, NgtsContactShadows, NgtsStage } from 'angular-three-soba/staging';
import { NgtsGizmoHelper, NgtsGizmoViewport  } from 'angular-three-soba/gizmos';
import { BookshelfRepository } from '../../../../database/repositories/bookshelf-repository';
import { BookObject } from '../book-object';
import { ShelfObject } from '../shelf-object';
import { LIBRARY_CONSTANTS } from '../../../../shared/library-constants';

@Component({
  selector: 'library-bookshelf-scene',
  imports: [NgtsCameraControls, NgtsGrid, NgtArgs, NgtsContactShadows, NgtsEnvironment, NgtsStage, NgtsGizmoHelper, NgtsGizmoViewport, BookObject, ShelfObject],
  templateUrl: './bookshelf-scene.html',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './bookshelf-scene.css',
})
export class BookshelfScene {
  private bookshelfRepository = inject(BookshelfRepository);

  protected currentBookshelf = resource({
    loader: ({params}) => this.bookshelfRepository.getOneWithBooks()
  });
  protected PARAMS = LIBRARY_CONSTANTS;

  constructor(){
    effect(() => {
      console.log(this.currentBookshelf.value());
    })
  }

}
