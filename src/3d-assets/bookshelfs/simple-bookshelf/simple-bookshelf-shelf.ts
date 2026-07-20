import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, input } from "@angular/core";
import { NgtObjectEvents } from "angular-three";
import { NgtsRoundedBox } from "angular-three-soba/abstractions";
import * as THREE from 'three';
import { BookshelfPart } from "../bookshelf-part-model";
import { woodMaterial } from "./simple-bookshelf-materials";
@Component({
  selector: 'assets-simple-bookshelf-shelf',
  template: `
    <ngt-mesh #mesh castShadow receiveShadow [visible]="visible()">
      <ngts-rounded-box [options]="{ 
        width: dimensions().width, 
        height: dimensions().height, 
        depth: dimensions().depth,
        radius: 0.03,
        material: material,
        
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
export class SimpleBookshelfShelf extends BookshelfPart {
  protected material = woodMaterial;
}