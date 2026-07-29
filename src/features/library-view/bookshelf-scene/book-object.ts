import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, effect, ElementRef, inject, input, viewChild } from "@angular/core";
import { NgtThreeEvent } from "angular-three";
import { ShelfBook } from "../../../database/entities/shelf-book.entity";
import { LIBRARY_CONSTANTS } from "../../../shared/library-constants";
import { LibraryService } from "../../../core/services/library-service";
import { SimpleBookshelfBook } from "../../../3d-assets/bookshelfs/simple-bookshelf/simple-bookshelf-book";
import { SelectionType } from "../../../enums/library/selection-type";
import * as THREE from 'three';

@Component({
  selector: 'library-book-object',
  template: `
    <ngt-mesh #bookMesh castShadow receiveShadow 
      [position.x]="position().x" 
      [position.y]="position().y" 
      [position.z]="position().z"
      (click)="onClick($event)"
    >
      <assets-simple-bookshelf-book 
        [dimensions]="{width: PARAMS.BOOK_WIDTH, height: PARAMS.BOOK_HEIGHT, depth: PARAMS.BOOK_DEPTH}"
        [isSelected]="isSelected()"
      >
      </assets-simple-bookshelf-book>
    </ngt-mesh>
  `,
  styles: `
  `,
  imports: [SimpleBookshelfBook],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookObject {
  public shelfBook = input.required<ShelfBook>();
  public position = input.required<Position3D>();

  private mesh = viewChild.required<ElementRef<THREE.Mesh>>("bookMesh");

  protected PARAMS = LIBRARY_CONSTANTS;
  protected libraryService = inject(LibraryService);
  protected isSelected = computed(() => {
    return this.libraryService.selectedBook()?.id === this.shelfBook().id;
  })

  constructor(){
    effect(() => {
      if (this.isSelected()){
        this.libraryService.selectedObject.set({object: this.mesh().nativeElement, type: SelectionType.Book});
      }
    })
  }

  protected onClick(event: NgtThreeEvent<MouseEvent>){
    this.libraryService.selectedBook.set(this.shelfBook());
  }
}