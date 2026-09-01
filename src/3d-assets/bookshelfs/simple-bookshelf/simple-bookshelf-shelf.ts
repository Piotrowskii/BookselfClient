import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, input } from "@angular/core";
import { NgtArgs } from "angular-three";
import { BookshelfPart } from "../bookshelf-part-model";
import { woodMaterial } from "./simple-bookshelf-materials";
import { NgtsCanvasScrollContent } from "angular-three-soba/controls";
import * as THREE from 'three';

@Component({
  selector: 'assets-simple-bookshelf-shelf',
  template: `
    <ngt-group [visible]="visible()">

      <!-- Shelf -->
      <ngt-mesh castShadow receiveShadow [material]="material"
        [position.z]="-frontGapDepth()/2"
        [geometry]="sharedBoxGeometry"
        [scale.x]="dimensions().width"
        [scale.y]="dimensions().height"
        [scale.z]="dimensions().depth - frontGapDepth()"
      >
      </ngt-mesh>

      <!-- Front gap top -->
      <ngt-mesh castShadow receiveShadow  [material]="material"
        [position.z]="dimensions().depth/2 - frontGapDepth()/2"
        [position.x]="0"
        [position.y]="dimensions().height/4 + bevelHeight()/2"
        [rotation.y]="PI/2"
        [rotation.z]="PI/2"
        [geometry]="sharedBevelGeometry"
        [scale.x]="bevelHeight()"
        [scale.y]="frontGapDepth()"
        [scale.z]="dimensions().width"
      >
      </ngt-mesh>

      <!-- Front gap middle -->
      <ngt-mesh castShadow receiveShadow [material]="material"
        [position.z]="dimensions().depth/2 - frontGapDepth()/2"
        [geometry]="sharedBoxGeometry"
        [scale.x]="dimensions().width"
        [scale.y]="dimensions().height - bevelHeight()*2"
        [scale.z]="frontGapDepth()"
      >
      </ngt-mesh>

      <!-- Front gap bottom -->
      <ngt-mesh castShadow receiveShadow [material]="material"
        [position.z]="dimensions().depth/2 - frontGapDepth()/2"
        [position.x]="0"
        [position.y]="-bevelHeight() - bevelHeight()/2"
        [rotation.y]="PI/2"
        [rotation.z]="PI"
        [geometry]="sharedBevelGeometry"
        [scale.x]="frontGapDepth()"
        [scale.y]="bevelHeight()"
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
export class SimpleBookshelfShelf extends BookshelfPart {
  public depthGap = input.required<number>();

  // only take 50% of the front gap for the bevel so books don't look like they are gonna fall
  protected shelfDepth = computed(() => {
    return this.dimensions().depth + this.depthGap()/2;
  })
  protected frontGapDepth = computed(() => {
    return this.depthGap() /2;
  })
  protected bevelHeight = computed(() => {
    return this.dimensions().height/4;
  })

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