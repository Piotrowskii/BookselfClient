import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, effect, ElementRef, inject, input, Output, output, untracked, viewChild } from "@angular/core";
import { NgtThreeEvent } from "angular-three";
import { ShelfBook } from "../../../database/entities/shelf-book.entity";
import { LIBRARY_CONSTANTS } from "../../../shared/library-constants";
import { LibraryService } from "../../../core/services/library-service";
import { SimpleBookshelfBook } from "../../../3d-assets/bookshelfs/simple-bookshelf/simple-bookshelf-book";
import { SelectionType } from "../../../enums/library/selection-type";
import * as THREE from 'three';
import { BookshelfService } from "../../../core/services/bookshelf-service";
import { beforeRender } from 'angular-three';
import seedrandom from "seedrandom";

// materialUi 900 colors
//const availableColors = [0xB71C1C, 0x880E4F, 0x4A148C, 0x311B92, 0x1A237E, 0x0D47A1, 0x01579B, 0x006064, 0x004D40, 0x1B5E20, 0x33691E, 0x827717, 0xF57F17, 0xFF6F00, 0xE65100, 0xBF360C, 0x3E2723, 0x212121, 0x263238];
const availableColors = [
  0x7F1D1D, 0x991B1B, 0x9F1239, 0x881337, // Reds
  0x701A75, 0x86198F, 0x831843, // Pinks / magentas
  0x581C87, 0x6B21A8, 0x4C1D95, 0x3730A3, // Purples
  0x1E3A8A, 0x1E40AF, 0x1D4ED8, 0x164E63, 0x0C4A6E, 0x075985, // Blues
  0x134E4A, 0x115E59, 0x155E75, // Teal
  0x14532D, 0x166534, 0x365314, 0x3F6212, // Greens
  0x4D4D0C, 0x713F12, 0x78350F, 0x854D0E, // Olives / yellows
  0x7C2D12, 0x9A3412, 0x7F1D1D, 0x7C2D12, // Orange / rust
  0x451A03, 0x3F1D0D, 0x422006, 0x3B2F2F, // Browns
  0x292524, 0x27272A, 0x1C1917, 0x18181B, 0x1F2937, 0x1E293B, 0x263238, // Dark neutrals
];

@Component({
  selector: 'library-book-object',
  template: `
    <ngt-mesh #bookMesh castShadow receiveShadow 
      (pointerup)="onPointerUp($event)"
      (pointerdown)="onPointerDown($event)"
      (pointerleave)="onPointerLeave($event)"
      (pointercancel)="onPointerLeave($event)"
    >
      <assets-simple-bookshelf-book 
        [dimensions]="{width: PARAMS.BOOK_WIDTH, height: PARAMS.BOOK_HEIGHT * bookScale().height, depth: PARAMS.BOOK_DEPTH * bookScale().depth}"
        [isSelected]="isSelected()"
        [title]="shelfBook().memberBook.bookTitle"
        [clippingPlanes]="clippingPlanes()"
        [coverColor]="coverColor()"
        [showTitle]="showTitle()"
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
  public showTitle = input<boolean>(false);
  public clippingPlanes = input.required<THREE.Plane[]>();

  //public onBookSelection = output<ShelfBook>();

  private mesh = viewChild.required<ElementRef<THREE.Mesh>>("bookMesh");
  //to instantly set initial position
  private isInitialized = false;
  private wantsToSelect = false;

  protected PARAMS = LIBRARY_CONSTANTS;
  protected libraryService = inject(LibraryService);
  protected bookshelfService = inject(BookshelfService);
  protected isSelected = computed(() => {
    return this.bookshelfService.selectedBook()?.id === this.shelfBook().id;
  });
  protected bookScale = computed(() => {
    return this.PARAMS.getShelfBookScale(this.baseSeed());
  })

  protected baseSeed = computed(() => {
    return this.PARAMS.getShelfBookSeed(this.shelfBook());
  });
  protected coverColor = computed(() => {
    const rng = seedrandom(this.baseSeed() + '_color');
    return availableColors[Math.floor(rng() * availableColors.length)];
    // const hue = Math.floor(rng() * 360);
    // const saturation = 50 + Math.floor(rng() * 31); // 45–75%
    // const lightness = 15 + Math.floor(rng() * 16); 
    // return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  });

  constructor(){
    beforeRender(({delta}) => {
      this.updateBookPosition(delta);
    })
  }

  private updateBookPosition(delta: number): void {
    if (!this.mesh()) return;
    
    const targetPos = this.position();
    const mesh = this.mesh().nativeElement;
    
    if (!this.isInitialized) {
      mesh.position.set(targetPos.x, targetPos.y, targetPos.z);
      this.isInitialized = true;
      return;
    }

    const speed = this.PARAMS.BOOK_ANIMATION_SPEED * delta;
    
    if (mesh.position.distanceToSquared(new THREE.Vector3(targetPos.x, targetPos.y, targetPos.z)) > 0.0001) {
      mesh.position.x = THREE.MathUtils.lerp(mesh.position.x, targetPos.x, speed);
      mesh.position.y = THREE.MathUtils.lerp(mesh.position.y, targetPos.y, speed);
      mesh.position.z = THREE.MathUtils.lerp(mesh.position.z, targetPos.z, speed);
    }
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