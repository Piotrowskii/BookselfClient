import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, input } from "@angular/core";
import { NgtArgs } from "angular-three";
import { BookshelfPart } from "../bookshelf-part-model";
import { selectedBookCoverMaterial, woodMaterial } from "./simple-bookshelf-materials";
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

import * as THREE from 'three';
import { NgtsCanvasScrollContent } from "angular-three-soba/controls";

@Component({
  selector: 'assets-simple-bookshelf-bottom',
  template: `
    <ngt-group [visible]="visible()">


      <!-- Left block -->
      <ngt-mesh castShadow receiveShadow [material]="material"
        [position.x]="-middleWidth()/2 - sidesThickness()/2"
        [geometry]="sharedBoxGeometry"
        [scale.x]="sidesThickness()"
        [scale.y]="dimensions().height"
        [scale.z]="dimensions().depth"
      >
      </ngt-mesh>

      <!-- Middle block -->
      <ngt-mesh castShadow receiveShadow [material]="material"
        [position.z]="-bevelDepth()/2"
        [geometry]="sharedBoxGeometry"
        [scale.x]="middleWidth()"
        [scale.y]="dimensions().height"
        [scale.z]="dimensions().depth - bevelDepth()"
      >
      </ngt-mesh>

      <!-- Middle block front bottom -->
      <ngt-mesh castShadow receiveShadow [material]="material"
        [position.z]="dimensions().depth/2 - bevelDepth()/2"
        [position.y]="- bevelDepth()/2"
        [geometry]="sharedBoxGeometry"
        [scale.x]="middleWidth()"
        [scale.y]="dimensions().height - bevelDepth()"
        [scale.z]="bevelDepth()"      
      >
      </ngt-mesh>

      <!-- Middle block front bevel -->
      <ngt-mesh castShadow receiveShadow [material]="material"
        [position.z]="dimensions().depth/2 - bevelDepth()/2"
        [position.x]="0"
        [position.y]="dimensions().height/2 - bevelDepth()/2"
        [rotation.y]="PI/2"
        [rotation.z]="PI/2"
        [geometry]="sharedBevelGeometry"
        [scale.x]="bevelDepth()"
        [scale.y]="bevelDepth()"
        [scale.z]="middleWidth()"
      >
      </ngt-mesh>

      <!-- Right block -->
      <ngt-mesh castShadow receiveShadow [material]="material"
        [position.x]="middleWidth()/2 + sidesThickness()/2"
        [geometry]="sharedBoxGeometry"
        [scale.x]="sidesThickness()"
        [scale.y]="dimensions().height"
        [scale.z]="dimensions().depth" 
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
export class SimpleBookshelfBottom extends BookshelfPart {
  public bevelDepth = input.required<number>();
  public sidesThickness = input.required<number>();

  protected middleWidth = computed(() => {
    return this.dimensions().width - (this.sidesThickness() * 2);
  });
  protected material = woodMaterial;
}