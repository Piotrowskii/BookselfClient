import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, inject, input } from "@angular/core";
import { NgtObjectEvents, NgtSelect, NgtThreeEvent } from "angular-three";
import { NgtsRoundedBox, NgtsRoundedBoxOptions } from "angular-three-soba/abstractions";
import { ShelfBook } from "../../../database/entities/shelf-book.entity";
import { LIBRARY_CONSTANTS } from "../../../shared/library-constants";
import * as THREE from 'three';
import { LibraryService } from "../../../core/services/library-service";

@Component({
  selector: 'library-book-object',
  template: `
    <ngt-mesh #mesh castShadow receiveShadow 
      [position.x]="position().x" 
      [position.y]="position().y" 
      [position.z]="position().z"
      (click)="onClick($event)"
    >
      <ngts-rounded-box [options]="{ 
        width: PARAMS.BOOK_WIDTH, 
        height: PARAMS.BOOK_HEIGHT, 
        depth: PARAMS.BOOK_DEPTH,
        radius: 0.1,
        material: libraryService.selectedBook()?.id === shelfBook().id ? selectedMaterial : material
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
  public position = input.required<Position3D>();

  protected PARAMS = LIBRARY_CONSTANTS;
  protected libraryService = inject(LibraryService);
  protected material = new THREE.MeshStandardMaterial({color: 0xFCB900});
  protected selectedMaterial = new THREE.MeshStandardMaterial({color: 'red'});

  protected onClick(event: NgtThreeEvent<MouseEvent>){
    event.stopPropagation();
    console.log(this.shelfBook());
    this.libraryService.selectedBook.set(this.shelfBook());
  }
}