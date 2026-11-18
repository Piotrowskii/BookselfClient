import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, effect, ElementRef, inject, input, signal, Signal, untracked, viewChild } from "@angular/core";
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
import { LibraryService } from "../../../core/services/library-service";
import { SelectionType } from "../../../enums/library/selection-type";
import { NgtsText, NgtsTextOptions } from "angular-three-soba/abstractions";
import { SimpleBookshelfSign } from "../../../3d-assets/bookshelfs/simple-bookshelf/simple-bookshelf-sign";
import { SimpleBookshelfText } from "../../../3d-assets/bookshelfs/simple-bookshelf/simple-bookshelf-text";

@Component({
  selector: 'library-shelf-object',
  template: `
    <ngt-group
      [position.x]="position().x" 
      [position.y]="position().y" 
      [position.z]="position().z"
      (click)="onClick($event)",
    >
      <!-- Shelf mesh -->
      <ngt-group #shelfAssetGroup>
        <assets-simple-bookshelf-shelf
          [dimensions]="{width: width(), height: PARAMS.SHELF_HEIGHT, depth: PARAMS.SHELF_DEPTH}",
          [visible]="showShelfModel()"
          [depthGap]="PARAMS.BOOK_DEPTH_GAP"    
        >
        </assets-simple-bookshelf-shelf>
      </ngt-group>

      <!-- Highlight when hovering to add book -->
      @if(bookshelfService.viewMode() === ViewMode.EditBookAdd){
        <library-box-highlighter 
          [isHoveringOver]="isHoveringOverHighlight()"
          [dimensions]="{width: width(), height: (PARAMS.BOOK_HEIGHT + PARAMS.SHELF_TOP_GAP), depth: PARAMS.SHELF_TOTAL_DEPTH}" 
          [position]="{x: 0, y:scrollBoxPositionY, z:0}"
          (onPointerEnter)="onHighlightEnter()"
          (onPointerLeave)="onHighlightLeave()"
          (onPointerMove)="onHighlightEnter()"
          (onPointerUp)="onHighlightUp()"
          >
        </library-box-highlighter>
      }

      <!-- First check if moves based on edit mode, second based on normal view -->
      @if(activateScrollBox())
      {
        <library-scroll-box-helper 
          [position]="{x: 0, y: scrollBoxPositionY, z: -PARAMS.SHELF_TOTAL_DEPTH}" 
          [dimensions]="{width: width() * 3, height: (PARAMS.BOOK_HEIGHT + PARAMS.SHELF_TOP_GAP) * 4, depth: PARAMS.SHELF_TOTAL_DEPTH}"
          [treshold]="10"
          (scroll)="onShelfScroll($event)"
          >
        </library-scroll-box-helper>
      }

      <!-- ShelfBooks -->
      @for(item of visibleBooks(); track item.book.id){
        @let i = item.index;
        @let bookScale = PARAMS.getShelfBookScale(PARAMS.getShelfBookSeed(item.book));
        @let bookPostionZ = getBookPositionZ(i, bookScale);
        @let bookPositionX = this.enableBooksXMovement() ? bookStartPositionX + (i*(PARAMS.BOOK_WIDTH + PARAMS.SHELF_BOOK_GAP)) + booksPositionXOffset() : bookStartPositionX + (i*(PARAMS.BOOK_WIDTH + PARAMS.SHELF_BOOK_GAP));

        <library-book-object 
          [position]="{x: bookPositionX, y: getBookPositionY(bookScale), z: bookPostionZ}"
          [shelfBook]="item.book"
          [clippingPlanes]="bookClippingPlanes()"
          [showTitle]="selectedBookIndex() !== undefined"
          >
        </library-book-object>
        
        @if(environment.libraryDebugView()){
          <library-book-text-info-helper [position]="{x: bookPositionX, y: getBookPositionY(bookScale), z: bookPostionZ + PARAMS.BOOK_DEPTH/2 + 0.5}"[shelfBook]="item.book"></library-book-text-info-helper>
        }
      }

      <!-- index sign -->
      @if(indexText(); as indexText){
        <ngt-group [position.y]="0" [position.z]="PARAMS.SHELF_DEPTH/2 + PARAMS.SHELF_SIGN_OFFSET" [rotation.x]="PI/2/2">
          <assets-simple-bookshelf-sign [fontSize]="0.4" [cornerSize]="0.15" [dimensions]="{width: indexSignWidth(), height: 0.05, depth: 0.5}" [text]="indexText"></assets-simple-bookshelf-sign>
        </ngt-group>
      }

      <!-- Overflow texts and index sign-->
      @if(enableBooksXMovement() && selectedBookIndex() !== undefined){

        <!-- Left overflow number sign -->
        @if(leftOverflowText() && !hideSideSigns()){
          <ngt-group [position.y]="0" [position.x]="-width()/2 + (leftSignWidth()/2)" [position.z]="PARAMS.SHELF_DEPTH/2 + PARAMS.SHELF_SIGN_OFFSET" [rotation.x]="PI/2/2">
            <assets-simple-bookshelf-sign [fontSize]="0.4" [cornerSize]="0.15" [dimensions]="{width: leftSignWidth(), height: 0.05, depth: 0.5}" [text]="leftOverflowText()!"></assets-simple-bookshelf-sign>
          </ngt-group>
        }

        <!-- Right overflow number sign -->
        @if(rightOverflowText() && !hideSideSigns()){
          <ngt-group [position.y]="0" [position.x]="width()/2 - (rightSignWidth()/2)" [position.z]="PARAMS.SHELF_DEPTH/2 + PARAMS.SHELF_SIGN_OFFSET" [rotation.x]="PI/2/2">
            <assets-simple-bookshelf-sign [fontSize]="0.4" [cornerSize]="0.15" [dimensions]="{width: rightSignWidth(), height: 0.05, depth: 0.5}" [text]="rightOverflowText()!"></assets-simple-bookshelf-sign>
          </ngt-group>
        }

      }
    </ngt-group>
  `,
  styles: `
  `,
  imports: [BookObject, SimpleBookshelfShelf, LibraryScrollBox, BookTextInfo, LibraryBoxHighLighter, SimpleBookshelfSign],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShelfObject {
  public shelf = input.required<Shelf>();
  public bookWidth = input.required<number>();
  public width = input.required<number>();
  public position = input.required<Position3D>();
  public showShelfModel = input(true);

  protected Math = Math;
  protected PI = Math.PI;
  protected ViewMode = ViewMode;
  protected PARAMS = LIBRARY_CONSTANTS;
  
  protected environment = inject(Environment);
  protected bookshelfService = inject(BookshelfService);

  protected shelfAssetGroup = viewChild.required<ElementRef<THREE.Group>>('shelfAssetGroup');
  protected sortedBooks = computed(() => {
    return [...this.shelf().shelfBooks].sort((a,b) => a.order - b.order);
  })
  protected visibleBooks = computed(() => {
    const allBooks = this.sortedBooks();
    const offset = this.Math.abs(this.booksXOffset());
    const capacity = this.bookWidth();
    const buffer = 5;

    const startIndex = Math.max(0, offset - buffer);
    const endIndex = Math.min(allBooks.length, offset + capacity + buffer);

    return allBooks.map((book, index) => ({ book, index })).slice(startIndex, endIndex);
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
  protected enableBooksXMovement = computed(() => {
    return this.shelf().shelfBooks.length > this.bookWidth();
  })
  protected booksXOffset = signal(0); //number of books
  protected booksPositionXOffset = computed(() => {
    return this.booksXOffset() * (this.PARAMS.BOOK_WIDTH + this.PARAMS.SHELF_BOOK_GAP);
  })
  protected bookClippingPlanes = computed<THREE.Plane[]>(() => {
    const posX = this.shelfAssetGroup().nativeElement.getWorldPosition(new THREE.Vector3()).x;
    const offset = this.width() / 2 - 0.01;

    return [
      new THREE.Plane(new THREE.Vector3(-1, 0, 0), posX + offset),
      new THREE.Plane(new THREE.Vector3(1, 0, 0), -(posX - offset))
    ];
  }) 

  protected activateScrollBox = computed<boolean>(() => {
    const mode = this.bookshelfService.viewMode();
    const selectedBook = this.bookshelfService.selectedBook();

    if (!selectedBook || selectedBook.shelfId !== this.shelf().id) {
      return false;
    }

    if (mode === ViewMode.EditBookOrder) return true;
    

    if ( mode === ViewMode.Edit || mode === ViewMode.View || mode === ViewMode.VisitMember){
      return true;
    }

    return false;
  });

  protected leftOverflowText = computed<string | undefined>(() => {
    return this.getOverflowText(Math.abs(this.booksXOffset()), '←', true);
  });
  protected rightOverflowText = computed<string | undefined>(() => {
    return this.getOverflowText(this.shelf().shelfBooks.length - this.bookWidth() - Math.abs(this.booksXOffset()), '→', false);
  });
  protected indexText = computed<string | undefined>(() => {
    const currentIndex = this.selectedBookIndex();
    return currentIndex !== undefined ? this.getIndexSignText(currentIndex) : undefined;
  });
  protected leftSignWidth = computed<number>(() => {
    return (this.leftOverflowText()?.length ?? 0) * 0.25;
  });
  protected rightSignWidth = computed<number>(() => {
    return (this.rightOverflowText()?.length ?? 0) * 0.26;
  });
  protected indexSignWidth = computed<number>(() => {
    return (this.indexText()?.length ?? 0) * 0.35;
  });
  protected hideSideSigns = computed<boolean>(() => {
    const shelfWidth = this.PARAMS.getShelfWidth(this.bookWidth());
    const spaceLeft = shelfWidth - this.indexSignWidth();

    if(spaceLeft/2 < this.leftSignWidth() || spaceLeft/2 < this.rightSignWidth()) return true;

    return false;
  })
  

  private isAddingShelfBook = false;
  private libraryService = inject(LibraryService);

  //WORKS ON LOCAL COORDINATES BECAUSE BOOK IS INSIDE THE SHELF MESH
  get bookStartPositionX() {
    return -this.width() / 2 + this.PARAMS.BOOK_WIDTH / 2;
  }

  getBookPositionY(scale: Dimensions3D) {
    return ((this.PARAMS.SHELF_HEIGHT * scale.height)/2) + ((this.PARAMS.BOOK_HEIGHT * scale.height)/2);
  }

  get scrollBoxPositionY(){
    return this.PARAMS.BOOK_HEIGHT/2 + this.PARAMS.SHELF_TOP_GAP/2 + this.PARAMS.SHELF_HEIGHT/2;
  }

  constructor(){

    // selecting shelf when book is selected
    effect(() => {
      const hasSelectedBook = this.selectedBookIndex() !== undefined;

      untracked(() => {
        if(hasSelectedBook){
          const shelfMesh = this.shelfAssetGroup().nativeElement;
          if(shelfMesh !== this.libraryService.selectedObject()?.object){
            this.libraryService.selectedObject.set({object: shelfMesh, type: SelectionType.Book});
          }
        }
      })
    })

    //moving books when there are more books than shelf supports
    effect(() => {
      const currentIndex = this.selectedBookIndex();
      const enable = this.enableBooksXMovement();

      untracked(() => {
        if(enable){
          this.offsetBooks(currentIndex, 3);
        }
        else{
          this.booksXOffset.set(0);
        }
      })
    })
  }

  protected getBookPositionZ(index: number, bookScale: Dimensions3D): number{
    const isAtTheEnd = (index === Math.abs(this.booksXOffset())) || ((index + 1) + this.booksXOffset() === this.bookWidth());
    const isLastOrFirstBook = index === 0 || index === this.shelf().shelfBooks.length - 1;
    const bookDepth = this.PARAMS.BOOK_DEPTH * bookScale.depth;

    //Editing book order
    if(index === this.selectedBookIndex() && this.bookshelfService.viewMode() === ViewMode.EditBookOrder){
      return bookDepth;
    }
    //Book is selected
    else if(index === this.selectedBookIndex()){
      return this.PARAMS.SHELF_SELECTEDBOOK_FRONT_GAP;
    }
    //Book is a the end of overflowing shelf
    else if(this.enableBooksXMovement() && isAtTheEnd && !isLastOrFirstBook){
      return -this.PARAMS.BOOK_DEPTH_GAP/2 - this.PARAMS.SHELF_EDGEBOOK_FRONT_GAP;
    }
    else{
      return -this.PARAMS.BOOK_DEPTH_GAP/2 - (this.PARAMS.BOOK_DEPTH - bookDepth)/2;
    }
  }

  protected onClick(event: NgtThreeEvent<MouseEvent>){
    event.stopPropagation();
  }

  // scrolling
  protected onShelfScroll(direction: THREE.Vector2){
    const offset = direction.x > 0 ? -1 : 1;
    var currentIndex = this.selectedBookIndex();

    if(this.bookshelfService.viewMode() !== ViewMode.EditBookOrder){
      this.selectNextBook(offset, currentIndex);
    }
    else{
      this.bookshelfService.changeBookOrder(offset);
    }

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

  offsetBooks(currentIndex: number | undefined, startOffsetPoint: number){
    this.clampBookXOffset();

    if(currentIndex === undefined) return;

    const visualIndex = currentIndex + this.booksXOffset();

    // left scroll
    const rightThreshold = this.bookWidth() - startOffsetPoint;
    let overflow = visualIndex - rightThreshold;

    if (overflow > 0) {
      const isOverflowGoingOver = this.bookWidth() + Math.abs(this.booksXOffset()) + overflow > this.shelf().shelfBooks.length;
      if(isOverflowGoingOver){
        overflow = this.shelf().shelfBooks.length - this.bookWidth() - Math.abs(this.booksXOffset());
      }
      this.booksXOffset.update((x) => x - overflow);
    }

    // right scroll
    const leftThreshold = startOffsetPoint - 1;
    let overflow2 = leftThreshold - visualIndex;

    if (overflow2 > 0){
      if(this.booksXOffset() + overflow2 > 0){
        this.booksXOffset.set(0)
      }
      else{
        this.booksXOffset.update((x) => x + overflow2);
      }
    }
  }

  clampBookXOffset(){
    const value = this.booksXOffset();
    if(Math.abs(value) + this.bookWidth() > this.shelf().shelfBooks.length){
      this.booksXOffset.set((this.shelf().shelfBooks.length - this.bookWidth()) * -1);
    }
    else if(this.booksXOffset() > 0){
      this.booksXOffset.set(0);
    }
  }

  getOverflowText(numberOfBooks: number, sign: string, signOnLeft: boolean): string | undefined{
    if(numberOfBooks > 99){
      return signOnLeft ? `${sign} 99..` : `99.. ${sign}`;
    }
    if(numberOfBooks > 0){
      return signOnLeft ? `${sign} ${numberOfBooks}` : `${numberOfBooks} ${sign}`;
    }
    else{
      return undefined;
    }
  }

  getIndexSignText(currentIndex: number): string{
    return `${currentIndex+1}/${this.shelf().shelfBooks.length}`;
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