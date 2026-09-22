import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, input } from "@angular/core";;
import { NgtsText, NgtsTextOptions } from 'angular-three-soba/abstractions';
import * as THREE from 'three';

const SHARED_TEXT_MATERIAL = new THREE.MeshStandardMaterial({ color: 0xffffff});
const SHARED_TEXT_SHADOW_MATERIAL = new THREE.MeshStandardMaterial({ color: 0x000000});

@Component({
  selector: 'assets-simple-bookshelf-text',
  template: `
    @let displayText = text();

    <ngt-group>
      <ngt-group [position.z]="0.01">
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
      material: SHARED_TEXT_MATERIAL
    };
  })

  protected shadowOptions = computed<Partial<NgtsTextOptions>>(() => {
    return {
      fontSize: this.fontSize(), 
      clipRect: this.clipRect(), 
      overflowWrap: 'normal',
      font: 'assets/fonts/chakra-petch/ChakraPetch-Bold.ttf',
      whiteSpace: 'nowrap',
      material: SHARED_TEXT_SHADOW_MATERIAL
    };
  })


}