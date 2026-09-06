import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, effect, ElementRef, input, viewChild } from "@angular/core";
import {  NgtArgs } from "angular-three";
import { BookshelfPart } from "../bookshelf-part-model";
import { bookPagesMaterial, darkWoodMaterial, woodMaterial } from "./simple-bookshelf-materials";
import { NgtsText } from 'angular-three-soba/abstractions';
import * as THREE from 'three';
import { SimpleBookshelfText } from "./simple-bookshelf-text";
import { simpleBookshelfFont } from "../../shared-fonts";


// TODO: in future consider moving this to book-object.ts
const coverMaterialCache = new Map<number, THREE.MeshStandardMaterial>();
const propCoverMaterialCache = new Map<number, THREE.MeshStandardMaterial>();

const SHARED_PAGES_MATERIAL = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.9, clipShadows: true, clippingPlanes: []});
const SHARED_POINTER_MATERIAL = new THREE.MeshBasicMaterial({ color: 0xffffff, clipShadows: true, clippingPlanes: [] });

const SHARED_PAGES_PROP_MATERIAL = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.9 });
const SHARED_POINTER_PROP_MATERIAL = new THREE.MeshBasicMaterial({ color: 0xffffff });

@Component({
  selector: 'assets-simple-bookshelf-sign',
  template: `
    <ngt-group>
      
      

      <!-- center block -->
      <ngt-mesh [castShadow]="true" [visible]="visible()" [material]="material"
        [geometry]="sharedBoxGeometry"
        [scale.x]="dimensions().width - radius()"
        [scale.y]="dimensions().height"
        [scale.z]="dimensions().depth - radius()"
      >
      </ngt-mesh>

      <!-- left block -->
      <ngt-mesh [castShadow]="true" [visible]="visible()" [material]="darkWoodMaterial"
        [geometry]="sharedBoxGeometry"
        [position.x]="-dimensions().width/2"
        [scale.x]="radius()"
        [scale.y]="dimensions().height"
        [scale.z]="dimensions().depth - radius()"
      >
      </ngt-mesh>

      <!-- right block -->
      <ngt-mesh [castShadow]="true" [visible]="visible()" [material]="darkWoodMaterial"
        [geometry]="sharedBoxGeometry"
        [position.x]="dimensions().width/2"
        [scale.x]="radius()"
        [scale.y]="dimensions().height"
        [scale.z]="dimensions().depth - radius()"
      >
      </ngt-mesh>

      <!-- top block -->
      <ngt-mesh [castShadow]="true" [visible]="visible()" [material]="darkWoodMaterial"
        [geometry]="sharedBoxGeometry"
        [position.z]="-dimensions().depth/2"
        [scale.x]="dimensions().width - radius()"
        [scale.y]="dimensions().height"
        [scale.z]="radius()"
      >
      </ngt-mesh>

      <!-- bottom block -->
      <ngt-mesh [castShadow]="true" [visible]="visible()" [material]="darkWoodMaterial"
        [geometry]="sharedBoxGeometry"
        [position.z]="dimensions().depth/2"
        [scale.x]="dimensions().width - radius()"
        [scale.y]="dimensions().height"
        [scale.z]="radius()"
      >
      </ngt-mesh>

      <!-- Top left corner -->
      <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="darkWoodMaterial" 
        [position.x]="-dimensions().width/2"
        [position.z]="-dimensions().depth/2"
        [position.y]="0"
        [rotation.y]="PI"
        [rotation.z]="-PI/2"
        [rotation.x]="PI/2"
        [geometry]="sharedBevelGeometry"
        [scale.x]="radius()"
        [scale.y]="radius()"
        [scale.z]="dimensions().height"
      >
      </ngt-mesh>

      <!-- Bottom left corner -->
      <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="darkWoodMaterial" 
        [position.x]="-dimensions().width/2"
        [position.z]="dimensions().depth/2"
        [position.y]="0"
        [rotation.y]="PI"
        [rotation.z]="0"
        [rotation.x]="PI/2"
        [geometry]="sharedBevelGeometry"
        [scale.x]="radius()"
        [scale.y]="radius()"
        [scale.z]="dimensions().height"
      >
      </ngt-mesh>

      <!-- Top right corner -->
      <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="darkWoodMaterial" 
        [position.x]="dimensions().width/2"
        [position.z]="-dimensions().depth/2"
        [position.y]="0"
        [rotation.y]="PI"
        [rotation.z]="PI"
        [rotation.x]="PI/2"
        [geometry]="sharedBevelGeometry"
        [scale.x]="radius()"
        [scale.y]="radius()"
        [scale.z]="dimensions().height"
      >
      </ngt-mesh>

      <!-- Bottom right corner -->
      <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="darkWoodMaterial" 
        [position.x]="dimensions().width/2"
        [position.z]="dimensions().depth/2"
        [position.y]="0"
        [rotation.y]="PI"
        [rotation.z]="PI/2"
        [rotation.x]="PI/2"
        [geometry]="sharedBevelGeometry"
        [scale.x]="radius()"
        [scale.y]="radius()"
        [scale.z]="dimensions().height"
      >
      </ngt-mesh>

      <!-- text -->
      <ngt-group 
        [position.y]="dimensions().height/2 + 0.001"
        [rotation.x]="-PI/2"
        [position.x]="0.01"
        [position.z]="0.01"
      >
        <assets-simple-bookshelf-text
          [font]="simpleFont"
          [text]="text()"
          [fontSize]="fontSize()"
          [clipRect]="[-dimensions().width/2 + radius()/2, -dimensions().depth/2 + radius()/2, dimensions().width/2 - radius()/2, dimensions().depth/2 - radius()/2]"
        >
        </assets-simple-bookshelf-text>
      </ngt-group>
      
    </ngt-group>
  `,
  styles: `
  `,
  imports: [SimpleBookshelfText],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SimpleBookshelfSign extends BookshelfPart {
  public text = input<string>("");
  public cornerSize = input<number>(0.2);
  public fontSize = input<number>(0.18);

  protected simpleFont = simpleBookshelfFont;
  protected radius = computed(() => {
    return this.dimensions().depth * this.cornerSize();
  })
  protected material = woodMaterial;
  protected darkWoodMaterial = darkWoodMaterial;
  
}