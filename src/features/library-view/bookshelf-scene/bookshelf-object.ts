import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, input } from "@angular/core";
import { NgtObjectEvents, NgtSelect, NgtThreeEvent } from "angular-three";
import { NgtsRoundedBox, NgtsRoundedBoxOptions } from "angular-three-soba/abstractions";
import { LIBRARY_CONSTANTS } from "../../../shared/library-constants";
import * as THREE from 'three';
import { Bookshelf } from "../../../database/entities/bookshelf.entity";
import { ShelfObject } from "./shelf-object";

@Component({
  selector: 'library-bookshelf-object',
  template: `
    <!-- With y offset -->
    <ngt-mesh #mesh castShadow receiveShadow 
      [position.x]="position().x" 
      [position.y]="position().y - PARAMS.SHELF_HEIGHT/2" 
      [position.z]="position().z"
      (click)="onClick($event)"
    >

      <!-- Back -->
      <ngt-mesh [position.x]="backPosition.x" [position.y]="backPosition.y" [position.z]="backPosition.z" >
        <ngts-rounded-box [options]="{ width: PARAMS.SHELF_WIDTH, height: backHeight, depth: PARAMS.BOOKSHELF_THICKNESS - PARAMS.SHELF_DEPTH_GAP, radius: 0.03, material: material}">
        </ngts-rounded-box>
      </ngt-mesh>

      <!-- Left -->
      <ngt-mesh [position.x]="leftPosition.x" [position.y]="leftPosition.y" [position.z]="leftPosition.z">
        <ngts-rounded-box [options]="{ width: PARAMS.BOOKSHELF_THICKNESS, height: backHeight, depth: sidesDepth, material: material}">
        </ngts-rounded-box>
      </ngt-mesh>

      <!-- Right -->
      <ngt-mesh [position.x]="rightPosition.x" [position.y]="rightPosition.y" [position.z]="rightPosition.z">
        <ngts-rounded-box [options]="{ width: PARAMS.BOOKSHELF_THICKNESS, height: backHeight, depth: sidesDepth, material: material}">
        </ngts-rounded-box>
      </ngt-mesh>

      <!-- Top -->
      <ngt-mesh [position.x]="topPosition.x" [position.y]="topPosition.y" [position.z]="topPosition.z">
        <ngts-rounded-box [options]="{ width: topWidth, height: PARAMS.BOOKSHELF_THICKNESS, depth: sidesDepth, material: material}">
        </ngts-rounded-box>
      </ngt-mesh>

      <!-- Bottom -->
      <ngt-mesh [position.x]="bottomPosition.x" [position.y]="bottomPosition.y" [position.z]="bottomPosition.z">
        <ngts-rounded-box [options]="{ width: topWidth, height: PARAMS.BOOKSHELF_THICKNESS, depth: sidesDepth, material: material}">
        </ngts-rounded-box>
      </ngt-mesh>

      @for (shelf of bookshelf().shelves; track shelf.id; let i = $index) {
        <library-shelf-object 
          [position]="{x: 0, y: i * PARAMS.SHELF_SPACING, z: -PARAMS.SHELF_DEPTH_GAP/2}"
          [shelf]="shelf"
          [showShelfModel]="i !== 0 ? true : false"
        >
        </library-shelf-object>
      }
    </ngt-mesh>
  `,
  styles: `
  `,
  imports: [NgtObjectEvents, NgtsRoundedBox, ShelfObject, NgtSelect],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookshelfObject {
  public bookshelf = input.required<Bookshelf>();
  public position = input.required<Position3D>();

  protected PARAMS = LIBRARY_CONSTANTS;
  protected material = new THREE.MeshStandardMaterial({color: 0xFC7100});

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
    return this.PARAMS.SHELF_DEPTH + this.PARAMS.BOOKSHELF_THICKNESS;
  }

  get backPositionZ(): number{
    return -(this.PARAMS.SHELF_DEPTH/2 + this.PARAMS.SHELF_DEPTH_GAP/2 + this.PARAMS.BOOKSHELF_THICKNESS/2)
  }

  get backHeight(): number{
    var shelfsCombinedHeight = this.bookshelf().shelves.length * (this.PARAMS.SHELF_SPACING);
    return shelfsCombinedHeight - this.PARAMS.SHELF_HEIGHT;
  }

  get leftPositionX(): number{
    return -this.PARAMS.SHELF_WIDTH/2 - this.PARAMS.BOOKSHELF_THICKNESS/2;
  }

  get leftPositionZ(): number{
    return -this.PARAMS.BOOKSHELF_THICKNESS/2;
  }

  get topWidth(): number{
    return this.PARAMS.SHELF_WIDTH + this.PARAMS.BOOKSHELF_THICKNESS*2;
  }

  get topPositionY(): number{
    return this.sidesPositionY + this.backHeight/2 + this.PARAMS.BOOKSHELF_THICKNESS / 2;
    //this.backPosition.y*2 - this.PARAMS.BOOKSHELF_THICKNESS*2
  }

  get bottomPositionY(): number{
    return -this.PARAMS.BOOKSHELF_THICKNESS/2 + this.PARAMS.SHELF_HEIGHT/2;
  }

  protected onClick(event: NgtThreeEvent<MouseEvent>){
    event.stopPropagation();
    console.log(this.bookshelf());
  }
}