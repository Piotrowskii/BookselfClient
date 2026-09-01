import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, input } from "@angular/core";
import { BookshelfPart } from "../bookshelf-part-model";
import { woodMaterial } from "./simple-bookshelf-materials";

@Component({
  selector: 'assets-simple-bookshelf-back',
  template: `
    <ngt-mesh castShadow receiveShadow [visible]="visible()" [material]="material"
      [geometry]="sharedBoxGeometry"
      [scale.x]="dimensions().width"
      [scale.y]="dimensions().height"
      [scale.z]="dimensions().depth"
    >
    </ngt-mesh>
  `,
  styles: `
  `,
  imports: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SimpleBookshelfBack extends BookshelfPart {
  protected material = woodMaterial;
}