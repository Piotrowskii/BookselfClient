import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, input } from "@angular/core";
import { NgtObjectEvents, NgtSelect, NgtThreeEvent } from "angular-three";
import { NgtsRoundedBox, NgtsRoundedBoxOptions } from "angular-three-soba/abstractions";
import { ShelfBook } from "../../../database/entities/shelf-book.entity";
import { LIBRARY_CONSTANTS } from "../../../shared/library-constants";
import * as THREE from 'three';
import { Shelf } from "../../../database/entities/shelf.entity";
import { BookObject } from "./book-object";

@Component({
  selector: 'library-shelf-object',
  template: `
    <ngt-mesh #mesh castShadow receiveShadow 
      [position.x]="position().x" 
      [position.y]="position().y" 
      [position.z]="position().z"
      (click)="onClick($event)"
    >
      <ngts-rounded-box [options]="{ 
        width: PARAMS.SHELF_WIDTH, 
        height: PARAMS.SHELF_HEIGHT, 
        depth: PARAMS.SHELF_DEPTH,
        radius: 0.03,
        material: material,
        visible: showShelfModel()
        }">
      </ngts-rounded-box>

      @for(shelfBook of shelf().shelfBooks; track shelfBook.id; let i = $index){
        <library-book-object [position]="{x: bookStartPositionX + (i*(PARAMS.BOOK_WIDTH + PARAMS.SHELF_BOOK_GAP)), y: bookPositionY, z: -PARAMS.SHELF_DEPTH_GAP/2}"[shelfBook]="shelfBook"></library-book-object>
      }
    </ngt-mesh>
  `,
  styles: `
  `,
  imports: [NgtObjectEvents, NgtsRoundedBox, BookObject],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShelfObject {
  public shelf = input.required<Shelf>();
  public position = input.required<Position3D>();
  public showShelfModel = input(true);

  protected PARAMS = LIBRARY_CONSTANTS;
  protected material = new THREE.MeshStandardMaterial({color:  0xFC9B00});

  //WORKS ON LOCAL COORDINATES BECAUSE BOOK IS INSIDE THE SHELF MESH
  get bookStartPositionX() {
    return -this.PARAMS.SHELF_WIDTH / 2 + this.PARAMS.BOOK_WIDTH / 2;
  }

  get bookPositionY() {
    return (this.PARAMS.SHELF_HEIGHT/2) + (this.PARAMS.BOOK_HEIGHT/2);
  }

  protected onClick(event: NgtThreeEvent<MouseEvent>){
    event.stopPropagation();
    console.log(this.shelf());
  }
}