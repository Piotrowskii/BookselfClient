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
import { LibraryService } from '../../../../core/services/library-service';
import { BookshelfObject } from '../bookshelf-object';
import { Bookshelf } from '../../../../database/entities/bookshelf.entity';

@Component({
  selector: 'library-bookshelf-scene',
  imports: [NgtsCameraControls, NgtsGrid, NgtArgs, NgtsContactShadows, NgtsEnvironment, NgtsStage, NgtsGizmoHelper, NgtsGizmoViewport, BookshelfObject],
  templateUrl: './bookshelf-scene.html',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './bookshelf-scene.css',
})
export class BookshelfScene {
  private bookshelfRepository = inject(BookshelfRepository);
  private libraryService = inject(LibraryService);

  protected currentBookshelf = resource({
    params: () => {
      const selected = this.libraryService.selectedBookshelf();
      return selected ? { id: selected.id } : undefined;
    },
    loader: ({params}) => this.bookshelfRepository.getOneWithBooks(params.id)
  });

  protected PARAMS = LIBRARY_CONSTANTS;

  constructor(){
    effect(() => {
      
    })
  }
}
