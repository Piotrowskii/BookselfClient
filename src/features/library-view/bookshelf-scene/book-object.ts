import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, input } from "@angular/core";
import { NgtObjectEvents, NgtSelect, NgtThreeEvent } from "angular-three";
import { NgtsRoundedBox, NgtsRoundedBoxOptions } from "angular-three-soba/abstractions";
import { ShelfBook } from "../../../database/entities/shelf-book.entity";
import { LIBRARY_CONSTANTS } from "../../../shared/library-constants";
import * as THREE from 'three';

@Component({
  selector: 'library-book-object',
  template: `
    <ngt-mesh #mesh castShadow receiveShadow 
      [position.x]="pX()" 
      [position.y]="pY()" 
      [position.z]="pZ()"
      (click)="onClick($event)"
    >
      <ngts-rounded-box [options]="{ 
        width: PARAMS.BOOK_WIDTH, 
        height: PARAMS.BOOK_HEIGHT, 
        depth: PARAMS.BOOK_DEPTH,
        radius: 0.1,
        material: material
        }">
      </ngts-rounded-box>
    </ngt-mesh>
  `,
  styles: `
  `,
  imports: [NgtObjectEvents, NgtsRoundedBox],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookObject {
  public shelfBook = input.required<ShelfBook>();
  public pX = input.required<number>();
  public pY = input.required<number>();  
  public pZ = input.required<number>();

  protected PARAMS = LIBRARY_CONSTANTS;
  protected material = new THREE.MeshStandardMaterial({color: 'red'});

  protected onClick(event: NgtThreeEvent<MouseEvent>){
    event.stopPropagation();
    console.log(this.shelfBook());
  }
}