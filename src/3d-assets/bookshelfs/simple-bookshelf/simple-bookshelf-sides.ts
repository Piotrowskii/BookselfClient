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
    >
      <ngt-box-geometry *args="[
        dimensions().width,
        dimensions().height,
        dimensions().depth - bevelDepth(),
        ]">
      </ngt-box-geometry>
    </ngt-mesh>

    <!-- Top bevels -->
    @let bevelGeometryTop = getCornerGeometry(dimensions().width, [[bevelDepth(), 0], [0, bevelDepth()]], 0, PI, PI * 3/2);
    <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="material"
      [position.z]="dimensions().depth/2 - bevelDepth()"
      [position.y]="dimensions().height/2"
      [position.x]="-dimensions().width/2"
      [geometry]="bevelGeometryTop"
    >
    </ngt-mesh>

    <!-- Bottom bevels -->
    @let bevelGeometryBottom = getCornerGeometry(dimensions().width, [[bevelDepth(), 0], [0, bevelDepth()]], PI, PI, PI * 3/2);
    <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="material"
      [position.z]="dimensions().depth/2 - bevelDepth()"
      [position.y]="-dimensions().height/2"
      [position.x]="dimensions().width/2"
      [geometry]="bevelGeometryBottom"
    >
    </ngt-mesh>
  </ngt-group>
  `,
  styles: `
  `,
  imports: [NgtArgs],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SimpleBookshelfSide extends BookshelfPart {
  public bevelDepth = input.required<number>();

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