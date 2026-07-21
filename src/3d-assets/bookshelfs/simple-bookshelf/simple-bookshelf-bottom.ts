import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, input } from "@angular/core";
import { NgtArgs, NgtObjectEvents } from "angular-three";
import { BookshelfPart } from "../bookshelf-part-model";
import { woodMaterial } from "./simple-bookshelf-materials";
@Component({
  selector: 'assets-simple-bookshelf-bottom',
  template: `
    <ngt-mesh #mesh castShadow receiveShadow [visible]="visible()" [material]="material">
      <ngt-box-geometry *args="[
        dimensions().width,
        dimensions().height,
        dimensions().depth,
        ]">
      </ngt-box-geometry>
    </ngt-mesh>
  `,
  styles: `
  `,
  imports: [NgtArgs],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SimpleBookshelfBottom extends BookshelfPart {
  protected material = woodMaterial;
}