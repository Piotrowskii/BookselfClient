import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, input } from "@angular/core";
import {  NgtArgs } from "angular-three";
import { BookshelfPart } from "../bookshelf-part-model";
import { bookPagesMaterial } from "./simple-bookshelf-materials";
import { NgtsText } from 'angular-three-soba/abstractions';
import * as THREE from 'three';

@Component({
  selector: 'assets-simple-bookshelf-book',
  template: `
    <ngt-group #bookGroup>
      
      @if(isSelected()){
        <ngt-mesh 
          [position.y]="(dimensions().height / 2) + 0.2"
          [rotation.x]="PI" 
          [position.z]="0.1"
          [material]="pointerMaterial"
        >
          <ngt-cone-geometry *args="[0.15, 0.3, 6]" />
        </ngt-mesh>
      }

      <!-- pages -->
      <ngt-mesh [castShadow]="true" [visible]="visible()" [material]="bookPagesMaterial"
        [position.z]="-this.coverThickness()/2 + ((dimensions().depth * (1 - pagesSize))/2)"
        [geometry]="sharedBoxGeometry"
        [scale.x]="dimensions().width - this.coverThickness()*2"
        [scale.y]="dimensions().height - (dimensions().height * (1 - pagesSize))"
        [scale.z]="dimensions().depth - this.coverThickness() - (dimensions().depth * (1 - pagesSize))"
      >
      </ngt-mesh>

      <!-- Back cover -->
      <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="coverColor" 
        [position.z]="dimensions().depth/2 - this.coverThickness()/2"
        [geometry]="sharedBoxGeometry"
        [scale.x]="dimensions().width - this.coverThickness()*2"
        [scale.y]="dimensions().height"
        [scale.z]="coverThickness()"
      >
      </ngt-mesh>


      <!-- Left Side -->
      <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="coverColor" 
        [position.x]="-dimensions().width/2 + coverThickness()/2"
        [position.z]="-coverThickness()/2"
        [geometry]="sharedBoxGeometry"
        [scale.x]="coverThickness()"
        [scale.y]="dimensions().height"
        [scale.z]="dimensions().depth - coverThickness()"
      >
      </ngt-mesh>

      <!-- Right Side -->
      <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="coverColor" 
        [position.x]="dimensions().width/2 - coverThickness()/2"
        [position.z]="-coverThickness()/2"
        [geometry]="sharedBoxGeometry"
        [scale.x]="coverThickness()"
        [scale.y]="dimensions().height"
        [scale.z]="dimensions().depth - coverThickness()"
      >
      </ngt-mesh>

      <!-- Right Side Corner -->
      <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="coverColor" 
        [position.x]="dimensions().width/2 - coverThickness()/2"
        [position.z]="dimensions().depth/2 - coverThickness()/2"
        [position.y]="0"
        [rotation.y]="PI"
        [rotation.z]="PI/2"
        [rotation.x]="PI/2"
        [geometry]="sharedBevelGeometry"
        [scale.x]="coverThickness()"
        [scale.y]="coverThickness()"
        [scale.z]="dimensions().height"
      >
      </ngt-mesh>

      <!-- Left Side Corner -->
      <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="coverColor" 
        [position.x]="-dimensions().width/2 + coverThickness()/2"
        [position.z]="dimensions().depth/2 - coverThickness()/2"
        [position.y]="0"
        [rotation.y]="PI"
        [rotation.x]="PI/2"
        [geometry]="sharedBevelGeometry"
        [scale.x]="coverThickness()"
        [scale.y]="coverThickness()"
        [scale.z]="dimensions().height"
      >
      </ngt-mesh>

      <!-- Title -->
      @if(!isProp()){
        <ngt-group [rotation]="[0,0,PI/2]" [position]="[0, 0, (dimensions().depth / 2) + 0.01]" [scale]="1">
          <ngts-text [text]="displayedTitle()"
            [options]="{fontSize: 0.18, outlineWidth: 0.03, maxWidth: dimensions().height, 
              overflowWrap: 'normal',
              clipRect: [-dimensions().height/2, -dimensions().width/2, dimensions().height/2, dimensions().width/2], 
              whiteSpace: 'nowrap',
              outlineColor: '#000000',
              outlineOpacity: 0.5,
              outlineBlur: 0.01,
              outlineOffsetX: 0.01,
              outlineOffsetY: -0.00,
            }"
            >
          </ngts-text>
        </ngt-group>
      }
    </ngt-group>
  `,
  styles: `
  `,
  imports: [NgtArgs, NgtsText],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SimpleBookshelfBook extends BookshelfPart {
  public isSelected = input<boolean>(false);
  public title = input<string>("Tytuł");
  public isProp = input<boolean>(false);

  protected coverThickness = computed(() => {
    const d = this.dimensions();
    return d.width * 0.18; //18%
  });
  protected coverColor: THREE.MeshStandardMaterial;
  protected pagesSize = 0.95; //% of the whole book dimensions
  protected bookPagesMaterial = bookPagesMaterial;
  protected pointerMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff
  })
  protected displayedTitle = computed(() => {
    const maxChars = 23;
    const t = this.title();
    return t.length > maxChars ? t.substring(0, maxChars - 3) + '..' : t;
  })

  constructor(){
    super();
    const bookCoverColors = [
      0x1e3a5f,
      0x2f5d50,
      0x6b4423,
      0x4b0082,
      0x8a6d3b,
      0x333333,
      0x7f1d1d,
    ];

    const randomMeterial = new THREE.MeshStandardMaterial({
      color: bookCoverColors[
        Math.floor(Math.random() * bookCoverColors.length)
      ],
      roughness: 0.7,
    });

    this.coverColor = randomMeterial;
  }
}