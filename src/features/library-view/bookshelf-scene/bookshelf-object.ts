import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, input } from "@angular/core";
import { NgtThreeEvent } from "angular-three";
import { LIBRARY_CONSTANTS } from "../../../shared/library-constants";
import * as THREE from 'three';
import { Bookshelf } from "../../../database/entities/bookshelf.entity";
import { ShelfObject } from "./shelf-object";
import { SimpleBookshelfBack } from "../../../3d-assets/bookshelfs/simple-bookshelf/simple-bookshelf-back";
import { SimpleBookshelfSide } from "../../../3d-assets/bookshelfs/simple-bookshelf/simple-bookshelf-sides";
import { SimpleBookshelfBottom } from "../../../3d-assets/bookshelfs/simple-bookshelf/simple-bookshelf-bottom";
import { SimpleBookshelfTop } from "../../../3d-assets/bookshelfs/simple-bookshelf/simple-bookshelf-top";

@Component({
  selector: 'library-bookshelf-object',
  template: `
    <!-- With y offset -->
    <ngt-group
      [position.x]="position().x" 
      [position.y]="position().y - PARAMS.SHELF_HEIGHT/2" 
      [position.z]="position().z"
      (click)="onClick($event)"
    >

      <!-- Back -->
      <ngt-group [position.x]="backPosition.x" [position.y]="backPosition.y" [position.z]="backPosition.z">
        <assets-simple-bookshelf-back [dimensions]="{ width: shelfWidth(), height: backHeight, depth: PARAMS.BOOKSHELF_THICKNESS}" >
        </assets-simple-bookshelf-back>
      </ngt-group>
        

      <!-- Left -->
      <ngt-group [position.x]="leftPosition.x" [position.y]="leftPosition.y" [position.z]="leftPosition.z">
        <assets-simple-bookshelf-side [dimensions]="{ width: PARAMS.BOOKSHELF_THICKNESS, height: backHeight, depth: sidesDepth}" [bevelDepth]="PARAMS.SHELF_DEPTH_GAP/2">
        </assets-simple-bookshelf-side>
      </ngt-group>

      <!-- Right -->
      <ngt-group [position.x]="rightPosition.x" [position.y]="rightPosition.y" [position.z]="rightPosition.z">
        <assets-simple-bookshelf-side [dimensions]="{ width: PARAMS.BOOKSHELF_THICKNESS, height: backHeight, depth: sidesDepth}" [bevelDepth]="PARAMS.SHELF_DEPTH_GAP/2">
        </assets-simple-bookshelf-side>
      </ngt-group>

      <!-- Top -->
      <ngt-group [position.x]="topPosition.x" [position.y]="topPosition.y" [position.z]="topPosition.z">
        <assets-simple-bookshelf-top [dimensions]="{ width: topWidth, height: PARAMS.BOOKSHELF_THICKNESS, depth: sidesDepth}" [bevelDepth]="PARAMS.SHELF_DEPTH_GAP" [sidesThickness]="PARAMS.BOOKSHELF_THICKNESS">
        </assets-simple-bookshelf-top>
      </ngt-group>

      <!-- Bottom -->
      <ngt-group [position.x]="bottomPosition.x" [position.y]="bottomPosition.y" [position.z]="bottomPosition.z">
        <assets-simple-bookshelf-bottom [dimensions]="{ width: topWidth, height: PARAMS.BOOKSHELF_THICKNESS, depth: sidesDepth}" [bevelDepth]="PARAMS.SHELF_DEPTH_GAP" [sidesThickness]="PARAMS.BOOKSHELF_THICKNESS">
        </assets-simple-bookshelf-bottom>
      </ngt-group>

      @for (shelf of sortedShelves(); track shelf.id; let i = $index) {
        <library-shelf-object 
          [position]="{x: 0, y: i * PARAMS.SHELF_SPACING, z: -PARAMS.SHELF_DEPTH_GAP}"
          [shelf]="shelf"
          [showShelfModel]="i !== 0 ? true : false"
          [bookWidth]="bookshelf().bookWidth"
          [width]="shelfWidth()"
        >
        </library-shelf-object>
      }
    </ngt-group>
  `,
  styles: `
  `,
  imports: [ShelfObject, SimpleBookshelfBack, SimpleBookshelfBottom, SimpleBookshelfSide, SimpleBookshelfTop],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookshelfObject {
  public bookshelf = input.required<Bookshelf>();
  public position = input.required<Position3D>();

  protected PARAMS = LIBRARY_CONSTANTS;
  protected material = new THREE.MeshStandardMaterial({color: 0xFC7100});

  protected shelfWidth = computed(() => {
    return this.PARAMS.getShelfWidth(this.bookshelf().bookWidth);
  });
  protected sortedShelves = computed(() => {
    return [...this.bookshelf().shelves].sort((a,b) => a.order - b.order);     
  });

  protected get leftPosition(): Position3D {
    return {x: this.leftPositionX, y: this.sidesPositionY, z: this.leftPositionZ}
  };
  protected get rightPosition(): Position3D {
    return {x: -this.leftPositionX, y: this.sidesPositionY, z: this.leftPositionZ}
  };
  protected get topPosition(): Position3D {
    return {x: 0, y: this.topPositionY, z: this.leftPositionZ}
  };
  protected get bottomPosition(): Position3D {
    return {x: 0, y: this.bottomPositionY, z: this.leftPositionZ}
  };
  protected get backPosition(): Position3D {
    return {x: 0, y: this.sidesPositionY, z: this.backPositionZ}
  };

  get sidesPositionY(): number{
    return (this.backHeight/2) - (this.PARAMS.SHELF_HEIGHT/2) + this.PARAMS.SHELF_HEIGHT;
  }

  get sidesDepth(): number{
    return this.PARAMS.SHELF_TOTAL_DEPTH + this.PARAMS.BOOKSHELF_THICKNESS;
  }

  get backPositionZ(): number{
    return -(this.PARAMS.SHELF_TOTAL_DEPTH/2 + this.PARAMS.SHELF_DEPTH_GAP/2  + this.PARAMS.BOOKSHELF_THICKNESS/2)
  }

  get backHeight(): number{
    let shelfsCombinedHeight = this.bookshelf().shelves.length * (this.PARAMS.SHELF_SPACING);
    return shelfsCombinedHeight - this.PARAMS.SHELF_HEIGHT;
  }

  get leftPositionX(): number{
    return -this.shelfWidth()/2 - this.PARAMS.BOOKSHELF_THICKNESS/2;
  }

  get leftPositionZ(): number{
    return -this.PARAMS.BOOKSHELF_THICKNESS/2 - this.PARAMS.SHELF_DEPTH_GAP/2;
  }

  get topWidth(): number{
    return this.shelfWidth() + this.PARAMS.BOOKSHELF_THICKNESS*2;
  }

  get topPositionY(): number{
    return this.sidesPositionY + this.backHeight/2 + this.PARAMS.BOOKSHELF_THICKNESS / 2;
  }

  get bottomPositionY(): number{
    return -this.PARAMS.BOOKSHELF_THICKNESS/2 + this.PARAMS.SHELF_HEIGHT/2;
  }

  protected onClick(event: NgtThreeEvent<MouseEvent>){
    event.stopPropagation();
  }
}