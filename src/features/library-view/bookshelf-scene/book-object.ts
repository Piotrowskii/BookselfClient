import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, inject, input } from "@angular/core";
import { NgtObjectEvents, NgtSelect, NgtThreeEvent } from "angular-three";
import { NgtsRoundedBox, NgtsRoundedBoxOptions } from "angular-three-soba/abstractions";
import { ShelfBook } from "../../../database/entities/shelf-book.entity";
import { LIBRARY_CONSTANTS } from "../../../shared/library-constants";
import * as THREE from 'three';
import { LibraryService } from "../../../core/services/library-service";
import { SimpleBookshelfBook } from "../../../3d-assets/bookshelfs/simple-bookshelf/simple-bookshelf-book";

@Component({
  selector: 'library-book-object',
  template: `
    <ngt-mesh #mesh castShadow receiveShadow 
      [position.x]="position().x" 
      [position.y]="position().y" 
      [position.z]="position().z"
      (click)="onClick($event)"
    >
      <assets-simple-bookshelf-book 
        [dimensions]="{width: PARAMS.BOOK_WIDTH, height: PARAMS.BOOK_HEIGHT, depth: PARAMS.BOOK_DEPTH}"
        [isSelected]="libraryService.selectedBook()?.id === shelfBook().id"
      >
      </assets-simple-bookshelf-book>
    </ngt-mesh>
  `,
  styles: `
  `,
  imports: [NgtObjectEvents, NgtsRoundedBox, SimpleBookshelfBook],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookObject {
  public shelfBook = input.required<ShelfBook>();
  public position = input.required<Position3D>();

  protected PARAMS = LIBRARY_CONSTANTS;
  protected libraryService = inject(LibraryService);

  protected onClick(event: NgtThreeEvent<MouseEvent>){
    event.stopPropagation();
    console.log(this.shelfBook());
    this.libraryService.selectedBook.set(this.shelfBook());
  }
}