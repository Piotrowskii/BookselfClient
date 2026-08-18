import { ChangeDetectionStrategy, Component, computed, CUSTOM_ELEMENTS_SCHEMA, input } from "@angular/core";
import { BookshelfPart } from "../bookshelf-part-model";
import { SimpleBookshelfBook } from "./simple-bookshelf-book";
import seedrandom from 'seedrandom';

@Component({
  selector: 'assets-simple-bookshelf-decoration-1',
  template: `
    <ngt-group [position.y]="dimensions().width/2" [rotation.z]="PI*0.5">
      <assets-simple-bookshelf-book [isProp]="true" [dimensions]="{width: dimensions().width, height: dimensions().height, depth: dimensions().depth}"></assets-simple-bookshelf-book>
      @for (rotation of randomRotations(); track $index) {
        <ngt-group [position.x]="($index + 1) * dimensions().width" [rotation.x]="rotation">
          <assets-simple-bookshelf-book [isProp]="true" [dimensions]="{width: dimensions().width, height: dimensions().height, depth: dimensions().depth}"></assets-simple-bookshelf-book>
        </ngt-group>
      }
    </ngt-group>
  `,
  styles: `
  `,
  imports: [SimpleBookshelfBook,],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SimpleBookshelfDecoration1 extends BookshelfPart {
  public rotationSeed = input<string>('seed');

  protected PI = Math.PI;
  protected randomRotations = computed(() => {
    const rng = seedrandom(this.rotationSeed());
    return Array.from({ length: 10 }, () => {
      return rng(); 
    });
  });

  constructor(){
    super();
  }
}