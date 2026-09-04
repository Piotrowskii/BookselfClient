import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, effect, ElementRef, input, viewChild } from "@angular/core";
import {  NgtArgs } from "angular-three";
import { BookshelfPart } from "../bookshelf-part-model";
import { bookPagesMaterial, darkWoodMaterial, woodMaterial } from "./simple-bookshelf-materials";
import { NgtsText, NgtsTextOptions } from 'angular-three-soba/abstractions';
import * as THREE from 'three';
import { NgtsCanvasScrollContent } from "angular-three-soba/controls";


// TODO: in future consider moving this to book-object.ts
const coverMaterialCache = new Map<number, THREE.MeshStandardMaterial>();
const propCoverMaterialCache = new Map<number, THREE.MeshStandardMaterial>();

const SHARED_PAGES_MATERIAL = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.9, clipShadows: true, clippingPlanes: []});
const SHARED_POINTER_MATERIAL = new THREE.MeshBasicMaterial({ color: 0xffffff, clipShadows: true, clippingPlanes: [] });

const SHARED_PAGES_PROP_MATERIAL = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.9 });
const SHARED_POINTER_PROP_MATERIAL = new THREE.MeshBasicMaterial({ color: 0xffffff });

@Component({
  selector: 'assets-simple-bookshelf-text',
  template: `
    @let displayText = text();

    <ngt-group>
      <ngt-group [position.z]="0.005">
        <ngts-text [text]="displayText"
          [options]="textOptions()"
          >
        </ngts-text>
      </ngt-group>
      <ngt-group [position.x]="0.01" [position.y]="-0.01">
        <ngts-text [text]="displayText"
          [options]="shadowOptions()"
          >
      </ngts-text>
      </ngt-group>
    </ngt-group>
  `,
  styles: `
  `,
  imports: [NgtsText],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SimpleBookshelfText{
  public text = input<string>("");
  public fontSize = input<number>(0.2);
  public clipRect = input<[number, number, number, number] | undefined>();

  protected textOptions = computed<Partial<NgtsTextOptions>>(() => {
    return {
      fontSize: this.fontSize(), 
      clipRect: this.clipRect(), 
      overflowWrap: 'normal',
      font: 'assets/fonts/chakra-petch/ChakraPetch-Bold.ttf',
      whiteSpace: 'nowrap',
      color: '#ffffff'
    };
  })

  protected shadowOptions = computed<Partial<NgtsTextOptions>>(() => {
    return {
      fontSize: this.fontSize(), 
      clipRect: this.clipRect(), 
      overflowWrap: 'normal',
      font: 'assets/fonts/chakra-petch/ChakraPetch-Bold.ttf',
      whiteSpace: 'nowrap',
      color: '#000000'
    };
  })
}