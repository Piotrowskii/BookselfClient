import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, effect, ElementRef, inject, input, Output, output, untracked, viewChild } from "@angular/core";
import { NgtThreeEvent } from "angular-three";
import { ShelfBook } from "../../../database/entities/shelf-book.entity";
import { LIBRARY_CONSTANTS } from "../../../shared/library-constants";
import { LibraryService } from "../../../core/services/library-service";
import { SimpleBookshelfBook } from "../../../3d-assets/bookshelfs/simple-bookshelf/simple-bookshelf-book";
import { SelectionType } from "../../../enums/library/selection-type";
import * as THREE from 'three';
import { BookshelfService } from "../../../core/services/bookshelf-service";

@Component({
  selector: 'library-book-object',
  template: `
    <ngt-mesh #bookMesh castShadow receiveShadow 
      (pointerup)="onPointerUp($event)"
      (pointerdown)="onPointerDown($event)"
      (pointerleave)="onPointerLeave($event)"
      (pointercancel)="onPointerLeave($event)"
      [scale]="[scale(),scale(),scale()]";
    >
      @if(!hideMesh()){
        <assets-simple-bookshelf-book 
          [dimensions]="{width: PARAMS.BOOK_WIDTH, height: PARAMS.BOOK_HEIGHT, depth: PARAMS.BOOK_DEPTH}"
          [isSelected]="isSelected()"
          [title]="shelfBook().memberBook.bookTitle"
          [clippingPlanes]="clippingPlanes()"
        >
        </assets-simple-bookshelf-book>
      }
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
  public clippingPlanes = input.required<THREE.Plane[]>();
  public hideMesh = input(false);
  public scale = input(1);

  //public onBookSelection = output<ShelfBook>();

  private mesh = viewChild.required<ElementRef<THREE.Mesh>>("bookMesh");
  private animationFrameId: number | undefined;
  //to instantly set initial position
  private isInitialized = false;
  private wantsToSelect = false;

  protected PARAMS = LIBRARY_CONSTANTS;
  protected libraryService = inject(LibraryService);
  protected bookshelfService = inject(BookshelfService);
  protected isSelected = computed(() => {
    return this.bookshelfService.selectedBook()?.id === this.shelfBook().id;
  })

  constructor(){
    effect(() => {
      const post = this.position();
      this.animatePositionChange();
    })
  }

  private animatePositionChange(){
    const targetPos = this.position();
    const mesh = this.mesh().nativeElement;

    if(!this.isInitialized){
      mesh.position.set(targetPos.x, targetPos.y, targetPos.z);
      this.isInitialized = true;
      return;
    }

    let lastTime = performance.now();

    if(this.animationFrameId !== undefined){
      cancelAnimationFrame(this.animationFrameId);
    }

    const animateToPosition = ((time: number) => {
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      const speed = this.PARAMS.BOOK_ANIMATION_SPEED * delta;
      const current = mesh.position;

      current.x = THREE.MathUtils.lerp(current.x , targetPos.x, speed);
      current.y = THREE.MathUtils.lerp(current.y , targetPos.y, speed);
      current.z = THREE.MathUtils.lerp(current.z , targetPos.z, speed);

      const distance = current.distanceTo(new THREE.Vector3(targetPos.x, targetPos.y, targetPos.z));

      if (distance < 0.01){
        current.set(targetPos.x, targetPos.y, targetPos.z);
      }

      this.animationFrameId = requestAnimationFrame(animateToPosition);
    });

    this.animationFrameId = requestAnimationFrame(animateToPosition);
  }

  protected onPointerUp(event: NgtThreeEvent<MouseEvent>){
    if(this.wantsToSelect){
      this.onSelect();
      event.stopPropagation();
    }
  }

  protected onPointerLeave(event: NgtThreeEvent<MouseEvent>){
    this.wantsToSelect = false;
  }

  protected onPointerDown(event: NgtThreeEvent<MouseEvent>){
    this.wantsToSelect = true;
  }

  protected onSelect(){
    if(this.bookshelfService.disableBookSelection()) return;
    this.bookshelfService.selectedBookId.set(this.shelfBook().id);
  }
}