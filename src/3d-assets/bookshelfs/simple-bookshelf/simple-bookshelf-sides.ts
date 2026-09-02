import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, input } from "@angular/core";
import { NgtArgs } from "angular-three";
import { BookshelfPart } from "../bookshelf-part-model";
import { woodMaterial } from "./simple-bookshelf-materials";
import * as THREE from 'three';

@Component({
  selector: 'assets-simple-bookshelf-side',
  template: `
  <ngt-group [visible]="visible()">

    <!-- Main body -->
    <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="material"
      [position.z]="-bevelDepth()/2"
      [geometry]="sharedBoxGeometry"
      [scale.x]="dimensions().width"
      [scale.y]="dimensions().height"
      [scale.z]="dimensions().depth - bevelDepth()"
    >
    </ngt-mesh>

    <!-- Top bevels -->
    <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="material"
      [position.z]="dimensions().depth/2 - bevelDepth()/2"
      [position.y]="dimensions().height/2 - bevelDepth()/2"
      [position.x]="0"
      [rotation.y]="PI/2"
      [rotation.z]="PI"
      [geometry]="sharedBevelGeometry"
      [scale.x]="bevelDepth()"
      [scale.y]="bevelDepth()"
      [scale.z]="dimensions().width"
    >
    </ngt-mesh>

    <!-- Bottom bevels -->
    <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="material"
      [position.z]="dimensions().depth/2 - bevelDepth()/2"
      [position.y]="-dimensions().height/2 + bevelDepth()/2"
      [position.x]="0"
      [rotation.y]="PI/2"
      [rotation.z]="PI/2"
      [geometry]="sharedBevelGeometry"
      [scale.x]="bevelDepth()"
      [scale.y]="bevelDepth()"
      [scale.z]="dimensions().width"
    >
    </ngt-mesh>
  </ngt-group>
  `,
  styles: `
  `,
  imports: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SimpleBookshelfSide extends BookshelfPart {
  public bevelDepth = input.required<number>();

  protected material = woodMaterial;
}