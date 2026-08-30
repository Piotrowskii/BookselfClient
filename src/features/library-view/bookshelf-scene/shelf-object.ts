import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, effect, ElementRef, inject, input, signal, Signal, viewChild } from "@angular/core";
import { NgtThreeEvent } from "angular-three";
import { LIBRARY_CONSTANTS } from "../../../shared/library-constants";
import { Shelf } from "../../../database/entities/shelf.entity";
import { BookObject } from "./book-object";
import { SimpleBookshelfShelf } from "../../../3d-assets/bookshelfs/simple-bookshelf/simple-bookshelf-shelf";
import { LibraryScrollBox } from "../helpers/scroll-box";
import * as THREE from 'three';
import { Environment } from "../../../environments/environment.development";
import { BookTextInfo } from "../helpers/book-text-info";
import { BookshelfService } from "../../../core/services/bookshelf-service";
import { ViewMode } from "../../../enums/library/view-mode";
import { LibraryBoxHighLighter } from "../helpers/box-highlighter";
import { ShelfBook } from "../../../database/entities/shelf-book.entity";
import { LibraryService } from "../../../core/services/library-service";
import { SelectionType } from "../../../enums/library/selection-type";
import { NgtsCanvasScrollContent } from "angular-three-soba/controls";

@Component({
  selector: 'library-shelf-object',
  template: `
    <ngt-group
      [position.x]="position().x" 
      [position.y]="position().y" 
      [position.z]="position().z"
      (click)="onClick($event)",
    >
      <ngt-group #shelfAssetGroup>
        <assets-simple-bookshelf-shelf
          [dimensions]="{width: PARAMS.SHELF_WIDTH, height: PARAMS.SHELF_HEIGHT, depth: PARAMS.SHELF_DEPTH}",
          [visible]="showShelfModel()"    
        >
        </assets-simple-bookshelf-shelf>
      </ngt-group>
      <!-- Highlight when hovering to add book -->
      @if(bookshelfService.viewMode() === ViewMode.EditBookAdd){
        <library-box-highlighter 
          [isHoveringOver]="isHoveringOverHighlight()"
          [dimensions]="{width: PARAMS.SHELF_WIDTH, height: (PARAMS.BOOK_HEIGHT + PARAMS.SHELF_TOP_GAP), depth: PARAMS.SHELF_TOTAL_DEPTH}" 
          [position]="{x: 0, y:scrollBoxPositionY, z:0}"
          (onPointerEnter)="onHighlightEnter()"
          (onPointerLeave)="onHighlightLeave()"
          (onPointerMove)="onHighlightEnter()"
          (onPointerUp)="onHighlightUp()"
          >
        </library-box-highlighter>
      }

      <!-- First check if moves based on edit mode, second based on normal view -->
      @if(  (bookshelfService.viewMode() === ViewMode.EditBookOrder && bookshelfService.selectedBook()?.shelfId === shelf().id) 
        || ((bookshelfService.viewMode() === ViewMode.Edit || bookshelfService.viewMode() === ViewMode.View) && bookshelfService.selectedBook() !== undefined && bookshelfService.selectedBook()!.shelfId === shelf().id) 
      ){
        <library-scroll-box-helper 
          [position]="{x: 0, y: scrollBoxPositionY, z: -PARAMS.SHELF_TOTAL_DEPTH}" 
          [dimensions]="{width: PARAMS.SHELF_WIDTH * 3, height: (PARAMS.BOOK_HEIGHT + PARAMS.SHELF_TOP_GAP) * 4, depth: PARAMS.SHELF_TOTAL_DEPTH}"
          [treshold]="10"
          (scroll)="onShelfScroll($event)"
          >
        </library-scroll-box-helper>
      }

      @for(shelfBook of sortedBooks(); track shelfBook.id; let i = $index){
        @let bookPoistionZ = getBookPositionZ(i);
        @let shouldBookBeHidden = (i + booksXOffset()) < 0 || ((i +1) + booksXOffset()) > PARAMS.SHELF_BOOK_WIDTH;

        <library-book-object 
          [position]="{x: bookStartPositionX + (i*(PARAMS.BOOK_WIDTH + PARAMS.SHELF_BOOK_GAP)) + booksPositionXOffset(), y: bookPositionY, z: bookPoistionZ}"
          [shelfBook]="shelfBook"
          [hideMesh]="shouldBookBeHidden"
          >
        </library-book-object>
        
        @if(environment.libraryDebugView()){
          <library-book-text-info-helper [position]="{x: bookStartPositionX + (i*(PARAMS.BOOK_WIDTH + PARAMS.SHELF_BOOK_GAP)) + booksPositionXOffset(), y: bookPositionY, z: bookPoistionZ + PARAMS.BOOK_DEPTH/2 + 0.5}"[shelfBook]="shelfBook"></library-book-text-info-helper>
        }
      }
    </ngt-group>
  `,
  styles: `
  `,
  imports: [BookObject, SimpleBookshelfShelf, LibraryScrollBox, BookTextInfo, LibraryBoxHighLighter],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShelfObject {
  public shelf = input.required<Shelf>();
  public position = input.required<Position3D>();
  public showShelfModel = input(true);

  protected ViewMode = ViewMode;
  protected environment = inject(Environment);
  protected shelfAssetGroup = viewChild.required<ElementRef<THREE.Group>>('shelfAssetGroup');
  protected bookshelfService = inject(BookshelfService);
  protected PARAMS = LIBRARY_CONSTANTS;
  protected sortedBooks = computed(() => {
    return [...this.shelf().shelfBooks].sort((a,b) => a.order - b.order);
  })
  protected selectedBookIndex: Signal<number | undefined> = computed(() => {
    const selected = this.bookshelfService.selectedBook();
    if (selected === undefined) return undefined;
    const index = this.sortedBooks().findIndex(x => x.id === selected.id)

    return index !== -1 ? index : undefined;
  });
  protected isHoveringOverHighlight = computed(() => {
    if (this.bookshelfService.viewMode() !== ViewMode.EditBookAdd) return false;
    return this.bookshelfService.highlightedShelfId() === this.shelf().id;
  });
  protected booksXOffset = signal(0); //number of books
  protected booksPositionXOffset = computed(() => {
    return this.booksXOffset() * (this.PARAMS.BOOK_WIDTH + this.PARAMS.SHELF_BOOK_GAP);
  })

  private isAddingShelfBook = false;
  private libraryService = inject(LibraryService);

  //WORKS ON LOCAL COORDINATES BECAUSE BOOK IS INSIDE THE SHELF MESH
  get bookStartPositionX() {
    return -this.PARAMS.SHELF_WIDTH / 2 + this.PARAMS.BOOK_WIDTH / 2;
  }

  get bookPositionY() {
    return (this.PARAMS.SHELF_HEIGHT/2) + (this.PARAMS.BOOK_HEIGHT/2);
  }

  get scrollBoxPositionY(){
    return this.PARAMS.BOOK_HEIGHT/2 + this.PARAMS.SHELF_TOP_GAP/2 + this.PARAMS.SHELF_HEIGHT/2;
  }

  constructor(){

    // selecting shelf when book is selected
    effect(() => {
      const hasSelectedBook = this.selectedBookIndex() !== undefined;
      if(hasSelectedBook){
        const shelfMesh = this.shelfAssetGroup().nativeElement;
        this.libraryService.selectedObject.set({object: shelfMesh, type: SelectionType.Book});
      }
    })
  }

  protected getBookPositionZ(index: number): number{
    if(index === this.selectedBookIndex() && this.bookshelfService.viewMode() === ViewMode.EditBookOrder){
      return this.PARAMS.BOOK_DEPTH;
    }
    else if(index === this.selectedBookIndex()){
      return this.PARAMS.SHELF_SELECTEDBOOK_FRONT_GAP;
    }
    else{
      return -this.PARAMS.BOOK_DEPTH_GAP/2;
    }
  }

  protected onClick(event: NgtThreeEvent<MouseEvent>){
    event.stopPropagation();
  }

  protected onShelfScroll(direction: THREE.Vector2){
    const offset = direction.x > 0 ? -1 : 1;
    var currentIndex = this.selectedBookIndex();

    if(this.bookshelfService.viewMode() !== ViewMode.EditBookOrder){
      this.selectNextBook(offset, currentIndex);
    }
    else{
      this.bookshelfService.changeBookOrder(offset);
    }

    currentIndex = this.selectedBookIndex();
    this.offsetBooks(offset, currentIndex, 3);

    // //RIGHT
    // if (direction.x > 0)  this.selectNextBook(-1);
    // //LEFT
    // if (direction.x < 0) this.selectNextBook(1);
  }

  selectNextBook(indexOffset: number, currentIndex: number | undefined){
    if (currentIndex === undefined || currentIndex + indexOffset === -1) return;

    const nextBook = this.sortedBooks().at(currentIndex + indexOffset);
    if (nextBook === undefined) return;

    this.bookshelfService.selectedBookId.set(nextBook.id);
  }

  offsetBooks(offset: number, currentIndex: number | undefined, startOffsetPoint: number){
    if(currentIndex === undefined) return;

    if(offset === 1){
      const isAtOffsetPoint = this.PARAMS.SHELF_BOOK_WIDTH - currentIndex < startOffsetPoint + 1;
      const isNotAtTheEnd = this.PARAMS.SHELF_BOOK_WIDTH + Math.abs(this.booksXOffset()) < this.shelf().shelfBooks.length;

      if(isAtOffsetPoint && isNotAtTheEnd) this.booksXOffset.update((x) => x - 1);
    }
    else if(offset === -1 && this.booksXOffset() < 0){
      const isAtOffsetPoint = currentIndex + this.booksXOffset() < startOffsetPoint;
      const isNotAtTheEnd = this.booksXOffset() < 0;

      if(isAtOffsetPoint && isNotAtTheEnd) this.booksXOffset.update((x) => x + 1);
    }
  }

  //Adding Book Edit logic
  onHighlightLeave(){
    if(this.isAddingShelfBook) return;
    this.bookshelfService.unselectShelfForAddingBook();
  }

  onHighlightEnter(){
    this.bookshelfService.selectShelfForAddingBook(this.shelf().id);
  }

  async onHighlightUp(){
    this.isAddingShelfBook = true;

    try{
      await this.bookshelfService.addBookToShelf();
    }
    finally{
      this.isAddingShelfBook = false;
      this.bookshelfService.unselectShelfForAddingBook();
      this.bookshelfService.unselectBookForAdding();
    }
  
  }
}