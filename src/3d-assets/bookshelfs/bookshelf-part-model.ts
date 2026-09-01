import { Directive, input } from "@angular/core";
import * as THREE from "three";

@Directive()
export abstract class BookshelfPart {
  public dimensions = input.required<Dimensions3D>();
  public visible = input(true);

  protected PI = Math.PI;
}