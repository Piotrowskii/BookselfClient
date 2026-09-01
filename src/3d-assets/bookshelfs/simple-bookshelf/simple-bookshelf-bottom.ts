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
      >
        <ngt-box-geometry *args="[
          sidesThickness(),
          dimensions().height,
          dimensions().depth,
          ]">
        </ngt-box-geometry>
      </ngt-mesh>

      <!-- Middle block -->
      <ngt-mesh castShadow receiveShadow [material]="material"
        [position.z]="-bevelDepth()/2"
      >
        <ngt-box-geometry *args="[
          middleWidth(),
          dimensions().height,
          dimensions().depth - bevelDepth(),
          ]">
        </ngt-box-geometry>
      </ngt-mesh>

      <!-- Middle block front bottom -->
      <ngt-mesh castShadow receiveShadow [material]="material"
        [position.z]="dimensions().depth/2 - bevelDepth()/2"
        [position.y]="- bevelDepth()/2"      
      >
        <ngt-box-geometry *args="[
          middleWidth(),
          dimensions().height - bevelDepth(),
          bevelDepth(),
          ]">
        </ngt-box-geometry>
      </ngt-mesh>

      <!-- Middle block front bevel -->
      @let bevelGeometry = getCornerGeometry(middleWidth(), [[0, bevelDepth()], [bevelDepth(),0]], PI/2, PI/2);
      <ngt-mesh castShadow receiveShadow [material]="material"
        [position.z]="dimensions().depth/2 - bevelDepth()"
        [position.x]="-middleWidth()/2"
        [position.y]="dimensions().height/2 - bevelDepth()"
        [geometry]="bevelGeometry"
      >
      </ngt-mesh>

      <!-- Right block -->
      <ngt-mesh castShadow receiveShadow [material]="material"
        [position.x]="middleWidth()/2 + sidesThickness()/2"
      >
        <ngt-box-geometry *args="[
          sidesThickness(),
          dimensions().height,
          dimensions().depth,
          ]">
        </ngt-box-geometry>
      </ngt-mesh>
    </ngt-group>
  `,
  styles: `
  `,
  imports: [NgtArgs],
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

  getCornerGeometry(depth: number, points: [number,number][], rotationX: number = 0, rotationZ: number = 0, rotationY: number = 0){
    const shape = new THREE.Shape();

    shape.moveTo(0,0);
    for(const line of points){
      shape.lineTo(line[0], line[1]);
    }
    shape.closePath();

    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: false
    })

    geometry.rotateX(rotationX);
    geometry.rotateY(rotationY);
    geometry.rotateZ(rotationZ);

    return geometry;
  }
}