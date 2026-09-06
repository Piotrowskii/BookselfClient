import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, input } from "@angular/core";;
import { Font } from 'three/addons/loaders/FontLoader.js';
import * as THREE from 'three';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

const SHARED_TEXT_MATERIAL = new THREE.MeshStandardMaterial({ color: 0xffffff});
const SHARED_TEXT_SHADOW_MATERIAL = new THREE.MeshStandardMaterial({ color: 0x000000});

@Component({
  selector: 'assets-simple-bookshelf-text',
  template: `
    <ngt-group>

      <!-- Text -->
      <ngt-mesh 
       [geometry]="textGeometry()"
       [position.z]="0.003"
      >
      </ngt-mesh>

      <!-- Shadow -->
      <ngt-mesh 
        [geometry]="textGeometry()"
        [position.x]="0.01"
        [position.y]="-0.01"
        [material]="sharedShadowMaterial"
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
export class SimpleBookshelfText{
  public font = input.required<Font>();
  public text = input<string>("");
  public fontSize = input<number>(0.1);
  public clipRect = input<[number, number, number, number] | undefined>();

  protected sharedShadowMaterial = SHARED_TEXT_SHADOW_MATERIAL;

  protected textGeometry = computed(() => {
    const geometry =  new TextGeometry(this.text(), {
      font: this.font(),
      size: this.fontSize(),
      depth: 0
    });

    geometry.center();
    return geometry;
  })

  protected textShadowGeometry = computed(() => {
    const geometry =  new TextGeometry(this.text(), {
      font: this.font(),
      size: this.fontSize(),
      depth: 0
    });

    geometry.center();
    return geometry;
  })


}