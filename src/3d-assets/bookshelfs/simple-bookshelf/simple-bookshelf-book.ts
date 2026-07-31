import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, ElementRef, input, viewChild } from "@angular/core";
import { injectStore, NgtArgs, NgtSelectionApi } from "angular-three";
import { BookshelfPart } from "../bookshelf-part-model";
import { bookPagesMaterial, selectedBookCoverMaterial } from "./simple-bookshelf-materials";
import * as THREE from 'three';

@Component({
  selector: 'assets-simple-bookshelf-book',
  template: `
    <ngt-group #bookGroup>

      <!-- pages -->
      <ngt-mesh [castShadow]="true" [visible]="visible()" [material]="bookPagesMaterial"
        [position.z]="-this.coverThicness()/2 + ((dimensions().depth * (1 - pagesSize))/2)"
      >
        <ngt-box-geometry *args="[
          dimensions().width - this.coverThicness()*2,
          dimensions().height - (dimensions().height * (1 - pagesSize)),
          dimensions().depth - this.coverThicness() - (dimensions().depth * (1 - pagesSize))
          ]" >
        </ngt-box-geometry>
      </ngt-mesh>

      <!-- Back cover -->
      <ngt-mesh #bookBack castShadow receiveShadow [visible]="visible()" [material]="coverColor()" 
        [position.z]="dimensions().depth/2 - this.coverThicness()/2"
      >
        <ngt-box-geometry *args="[dimensions().width - this.coverThicness()*2, dimensions().height, coverThicness()]" >
        </ngt-box-geometry>
      </ngt-mesh>

      <!-- Left Side -->
      <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="coverColor()" 
        [position.x]="-dimensions().width/2 + coverThicness()/2"
      >
        <ngt-box-geometry *args="[coverThicness(), dimensions().height, dimensions().depth]" >
        </ngt-box-geometry>
      </ngt-mesh>

      <!-- Right Side -->
      <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="coverColor()" 
        [position.x]="+dimensions().width/2 - coverThicness()/2"
      >
        <ngt-box-geometry *args="[coverThicness(), dimensions().height, dimensions().depth]" >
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
export class SimpleBookshelfBook extends BookshelfPart {
  public isSelected = input<boolean>(false);

  protected back = viewChild.required<ElementRef<THREE.Group>>('bookBack');
  protected coverThicness = computed(() => {
    const d = this.dimensions();
    return d.width * 0.18; //18%
  });

  protected coverColor = computed(() => {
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

    const isSelected = this.isSelected();
    return isSelected ? randomMeterial : randomMeterial;
  });
  protected pagesSize = 0.95; //% of the whole book dimensions

  protected selectedBookCoverMaterial = selectedBookCoverMaterial;
  protected bookPagesMaterial = bookPagesMaterial;

  
}