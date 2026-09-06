import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, effect, ElementRef, input, viewChild } from "@angular/core";
import { NgtArgs } from "angular-three";
import { BookshelfPart } from "../bookshelf-part-model";
import * as THREE from 'three';
import { SimpleBookshelfText } from "./simple-bookshelf-text";
import { normalFont } from "../../shared-fonts";

// TODO: in future consider moving this to book-object.ts
const coverMaterialCache = new Map<number, THREE.MeshStandardMaterial>();
const propCoverMaterialCache = new Map<number, THREE.MeshStandardMaterial>();

const SHARED_PAGES_MATERIAL = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.9, clipShadows: true, clippingPlanes: []});
const SHARED_POINTER_MATERIAL = new THREE.MeshBasicMaterial({ color: 0xffffff, clipShadows: true, clippingPlanes: [] });

const SHARED_PAGES_PROP_MATERIAL = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.9 });
const SHARED_POINTER_PROP_MATERIAL = new THREE.MeshBasicMaterial({ color: 0xffffff });

@Component({
  selector: 'assets-simple-bookshelf-book',
  template: `
    <ngt-group #bookGroup>
      
      @if(isSelected()){
        <ngt-mesh 
          [position.y]="(dimensions().height / 2) + 0.2"
          [rotation.x]="PI" 
          [position.z]="0.1"
          [material]="pointerMaterial()"
        >
          <ngt-cone-geometry *args="[0.15, 0.3, 6]" />
        </ngt-mesh>
      }

      <!-- pages -->
      <ngt-mesh [castShadow]="true" [visible]="visible()" [material]="pagesMaterial()"
        [position.z]="-this.coverThickness()/2 + ((dimensions().depth * (1 - pagesSize))/2)"
        [geometry]="sharedBoxGeometry"
        [scale.x]="dimensions().width - this.coverThickness()*2"
        [scale.y]="dimensions().height - (dimensions().height * (1 - pagesSize))"
        [scale.z]="dimensions().depth - this.coverThickness() - (dimensions().depth * (1 - pagesSize))"
      >
      </ngt-mesh>

      <!-- Back cover -->
      <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="coverMaterial()" 
        [position.z]="dimensions().depth/2 - this.coverThickness()/2"
        [geometry]="sharedBoxGeometry"
        [scale.x]="dimensions().width - this.coverThickness()*2"
        [scale.y]="dimensions().height"
        [scale.z]="coverThickness()"
      >
      </ngt-mesh>


      <!-- Left Side -->
      <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="coverMaterial()" 
        [position.x]="-dimensions().width/2 + coverThickness()/2"
        [position.z]="-coverThickness()/2"
        [geometry]="sharedBoxGeometry"
        [scale.x]="coverThickness()"
        [scale.y]="dimensions().height"
        [scale.z]="dimensions().depth - coverThickness()"
      >
      </ngt-mesh>

      <!-- Right Side -->
      <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="coverMaterial()" 
        [position.x]="dimensions().width/2 - coverThickness()/2"
        [position.z]="-coverThickness()/2"
        [geometry]="sharedBoxGeometry"
        [scale.x]="coverThickness()"
        [scale.y]="dimensions().height"
        [scale.z]="dimensions().depth - coverThickness()"
      >
      </ngt-mesh>

      <!-- Right Side Corner -->
      <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="coverMaterial()" 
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
      <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="coverMaterial()" 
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
      <ngt-group
        [rotation]="[0,0,PI/2]" 
        [position]="[0, 0, (dimensions().depth / 2) + 0.01]"
      >
        <assets-simple-bookshelf-text
          [font]="normalFont"
          [text]="title()"
          [fontSize]="0.1"
        >
        </assets-simple-bookshelf-text>
      </ngt-group>


      <!-- @if(!isProp()){
        <ngt-group [rotation]="[0,0,PI/2]" [position]="[0, 0, (dimensions().depth / 2) + 0.01]" [scale]="1">
          <ngts-text [text]="displayedTitle()"
            [options]="{fontSize: 0.18, outlineWidth: 0.03, maxWidth: dimensions().height, 
              material: pagesMaterial(),
              overflowWrap: 'normal',
              clipRect: [-dimensions().height/2, -dimensions().width/2, dimensions().height/2, dimensions().width/2], 
              whiteSpace: 'nowrap',
              outlineColor: '#000000',
              outlineOpacity: 1,
              outlineBlur: 0.01,
              outlineOffsetX: 0.01,
              outlineOffsetY: -0.00,
            }"
            >
          </ngts-text>
        </ngt-group>
      } -->
    </ngt-group>
  `,
  styles: `
  `,
  imports: [NgtArgs, SimpleBookshelfText],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SimpleBookshelfBook extends BookshelfPart {
  public isSelected = input<boolean>(false);
  public title = input<string>("Tytuł");
  public isProp = input<boolean>(false);
  public clippingPlanes = input<THREE.Plane[]>([]);

  private randomColor = (() => {
    const colors = [0x1e3a5f, 0x2f5d50, 0x6b4423, 0x4b0082, 0x8a6d3b, 0x333333, 0x7f1d1d];
    return colors[Math.floor(Math.random() * colors.length)];
  })();

  protected normalFont = normalFont;
  protected coverThickness = computed(() => {
    const d = this.dimensions();
    return d.width * 0.18; //18%
  });
  protected pagesSize = 0.95; //% of the whole book dimensions
  protected displayedTitle = computed(() => {
    const maxChars = 23;
    const t = this.title();
    return t.length > maxChars ? t.substring(0, maxChars - 3) + '..' : t;
  })
  protected testMat = computed(() => {
    return new THREE.MeshStandardMaterial({
      color: 0x1e3a5f,
      clipShadows: true,
      clippingPlanes: this.clippingPlanes(),
      roughness: 0.7,
    });
  })
  protected coverMaterial = computed(() => {
    const color = this.randomColor;

    if (this.isProp()) {
      if (!propCoverMaterialCache.has(color)) {
        propCoverMaterialCache.set(color, new THREE.MeshStandardMaterial({ color: color, roughness: 0.7 }));
      }
      return propCoverMaterialCache.get(color)!;
    }

    const newPlanes = this.clippingPlanes();

    if(!coverMaterialCache.has(color)){
      const newMaterial = new THREE.MeshStandardMaterial({
        color: color,
        clipShadows: true,
        clippingPlanes: newPlanes,
        roughness: 0.7,
      });
      coverMaterialCache.set(color, newMaterial);
    }

    const mat = coverMaterialCache.get(color)!;
    const currentPlanes = mat.clippingPlanes || [];
    mat.clippingPlanes = newPlanes;

    if (currentPlanes.length !== newPlanes.length) {
      mat.needsUpdate = true;
    }
    return mat;
  });
  protected pagesMaterial = computed(() => {
    if(this.isProp()) return SHARED_PAGES_PROP_MATERIAL;

    const newPlanes = this.clippingPlanes();
    const currentPlanes = SHARED_PAGES_MATERIAL.clippingPlanes || [];

    SHARED_PAGES_MATERIAL.clippingPlanes = newPlanes;

    if (newPlanes.length !== currentPlanes.length) {
      SHARED_PAGES_MATERIAL.needsUpdate = true;
    }
    return SHARED_PAGES_MATERIAL;
  })
  protected pointerMaterial = computed(() => {
    if(this.isProp()) return SHARED_POINTER_PROP_MATERIAL;

    const newPlanes = this.clippingPlanes();
    const currentPlanes = SHARED_POINTER_MATERIAL.clippingPlanes || [];

    SHARED_POINTER_MATERIAL.clippingPlanes = newPlanes;

    if (newPlanes.length !== currentPlanes.length) {
      SHARED_POINTER_MATERIAL.needsUpdate = true;
    }
    return SHARED_POINTER_MATERIAL;
  })
}