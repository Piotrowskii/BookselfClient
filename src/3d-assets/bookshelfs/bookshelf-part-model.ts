import { Directive, input } from "@angular/core";
import * as THREE from "three";
import { sharedBevelGeometry, sharedBoxGeometry } from "../shared-geometry";

@Directive()
export abstract class BookshelfPart {
  public dimensions = input.required<Dimensions3D>();
  public visible = input(true);

  protected sharedBoxGeometry = sharedBoxGeometry;
  protected sharedBevelGeometry = sharedBevelGeometry;
  protected PI = Math.PI;
}