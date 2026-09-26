import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, effect, ElementRef, input, viewChild } from "@angular/core";
import { NgtArgs, NgtSelect } from "angular-three";
import { BookshelfPart } from "../bookshelf-part-model";
import { bookPagesMaterial } from "./simple-bookshelf-materials";
import { NgtsText } from 'angular-three-soba/abstractions';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { NgtsHTML } from 'angular-three-soba/misc';
import * as THREE from 'three';

// TODO: in future consider moving this to book-object.ts
const coverMaterialCache = new Map<number, THREE.MeshStandardMaterial>();
const propCoverMaterialCache = new Map<number, THREE.MeshStandardMaterial>();

const SHARED_PAGES_MATERIAL = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.9, clipShadows: true, clippingPlanes: []});
const SHARED_POINTER_MATERIAL = new THREE.MeshBasicMaterial({ color: 0xffffff, clipShadows: true, clippingPlanes: [] });

const SHARED_PAGES_PROP_MATERIAL = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.9 });
const SHARED_POINTER_PROP_MATERIAL = new THREE.MeshBasicMaterial({ color: 0xffffff });

const bookGeometryCache = new Map();

@Component({
  selector: 'assets-simple-bookshelf-book',
  template: `
    <ngt-group #bookGroup>
      
      <!-- Pointer -->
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

      <!-- Book -->
      <ngt-mesh
        [castShadow]="true"
        [receiveShadow]="true"
        [visible]="visible()"
        [material]="bookMaterials()"
        [geometry]="mergedBookGeometry()"
      >
      </ngt-mesh>


      <!-- Title -->
      @if(!isProp() && showTitle()){
        <ngt-group [rotation]="[0,0,PI/2]" [position]="[0, 0, (dimensions().depth / 2) + 0.01]" [scale]="1">
          <ngts-text [text]="displayedTitle()"
            [options]="{fontSize: 0.18, outlineWidth: 0.03, maxWidth: dimensions().height, 
              material: pagesMaterial(),
              overflowWrap: 'normal',
              clipRect: [-dimensions().height/2, -dimensions().width/2, dimensions().height/2, dimensions().width/2], 
              whiteSpace: 'nowrap',
              outlineColor: '#000000',
              outlineOpacity: 1,
              font: 'assets/fonts/open-sans/OpenSans-Regular.ttf',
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
    .spine-text {
      font-family: 'Open Sans', sans-serif;
      font-size: 1px;
      font-weight: 400;
      color: #f4f1ea;
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
      transform: translate(-50%, -50%);
      text-shadow: 1px 1px 1px #000000, -1px -1px 0 #000000, 1px -1px 0 #000000, -1px 1px 0 #000000, 1px 1px 0 #000000;
      pointer-events: none;
      user-select: none;
    }
  `,
  imports: [NgtArgs, NgtsText, NgtsHTML],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SimpleBookshelfBook extends BookshelfPart {
  public isSelected = input<boolean>(false);
  public title = input<string>("Tytuł");
  public showTitle = input<boolean>(false);
  public isProp = input<boolean>(false);
  public coverColor = input<number>(0);
  public clippingPlanes = input<THREE.Plane[]>([]);

  private randomColor = (() => {
    const colors = [0x1e3a5f, 0x2f5d50, 0x6b4423, 0x4b0082, 0x8a6d3b, 0x333333, 0x7f1d1d];
    return colors[Math.floor(Math.random() * colors.length)];
  })();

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
    const color = this.coverColor();

    if (this.isProp()) {
      if (!propCoverMaterialCache.has(this.randomColor)) {
        propCoverMaterialCache.set(this.randomColor, new THREE.MeshStandardMaterial({ color: this.randomColor, roughness: 0.7 }));
      }
      return propCoverMaterialCache.get(this.randomColor)!;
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

  protected bookMaterials = computed(() => {
    return [this.coverMaterial(), this.pagesMaterial()]
  })

  protected mergedBookGeometry = computed(() => {
    const dim = this.dimensions();
    const cThick = this.coverThickness();
    const pagesSize = this.pagesSize;

    const cacheKey = `(${dim.width}_${dim.height}_${dim.depth}_${cThick})`;

    if (bookGeometryCache.has(cacheKey)) {
      return bookGeometryCache.get(cacheKey)!;
    }

    const parts: THREE.BufferGeometry[] = [];
    const matIndexes: number[] = [];

    const addPart = ( baseGeom: THREE.BufferGeometry, matIndex: number, scale: number[], pos: number[], rot?: number[]) => {
      let g = baseGeom.clone();

      // Make them non indexed, otherwise it complains when merging
      if (g.index !== null) {
        g = g.toNonIndexed();
      }

      g.scale(scale[0], scale[1], scale[2]);
      if (rot) {
        if (rot[0]) g.rotateX(rot[0]);
        if (rot[1]) g.rotateY(rot[1]);
        if (rot[2]) g.rotateZ(rot[2]);
      }
      g.translate(pos[0], pos[1], pos[2]);

      matIndexes.push(matIndex);
      parts.push(g);
    };

    // Pages
    addPart(this.sharedBoxGeometry, 1,
      [dim.width - cThick * 2, dim.height - (dim.height * (1 - pagesSize)), dim.depth - cThick - (dim.depth * (1 - pagesSize))],
      [0, 0, -cThick / 2 + ((dim.depth * (1 - pagesSize)) / 2)]
    );

    // Back Cover
    addPart(this.sharedBoxGeometry, 0,
      [dim.width - cThick * 2, dim.height, cThick],
      [0, 0, dim.depth / 2 - cThick / 2]
    );

    // Left Side
    addPart(this.sharedBoxGeometry, 0,
      [cThick, dim.height, dim.depth - cThick],
      [-dim.width / 2 + cThick / 2, 0, -cThick / 2]
    );

    // Right Side
    addPart(this.sharedBoxGeometry, 0,
      [cThick, dim.height, dim.depth - cThick],
      [dim.width / 2 - cThick / 2, 0, -cThick / 2]
    );

    // Right Side Corner
    addPart(this.sharedBevelGeometry, 0,
      [cThick, cThick, dim.height],
      [dim.width / 2 - cThick / 2, 0, dim.depth / 2 - cThick / 2],
      [Math.PI / 2, -Math.PI /2 , Math.PI]
    );

    // Left Side Corner
    addPart(this.sharedBevelGeometry, 0,
      [cThick, cThick, dim.height],
      [-dim.width / 2 + cThick / 2, 0, dim.depth / 2 - cThick / 2],
      [Math.PI / 2, -Math.PI / 2, 0]
    );

    const mergedGeometry = mergeGeometries(parts, true); 
    parts.forEach(p => p.dispose());

    // assignign materials at the end
    mergedGeometry.groups.forEach((group, index) => {
      group.materialIndex = matIndexes[index];
    });

    mergedGeometry.computeBoundingSphere();
    mergedGeometry.computeBoundingBox();

    bookGeometryCache.set(cacheKey, mergedGeometry);
    return mergedGeometry;
  })
}