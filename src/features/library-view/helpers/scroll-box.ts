import { Component, CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, input, output } from '@angular/core';
import { NgtArgs, NgtThreeEvent } from 'angular-three';
import * as THREE from 'three';



@Component({
  selector: 'library-scroll-box-helper',
  template: `
    <ngt-mesh #mesh 
      [position.x]="position().x"
      [position.y]="position().y"
      [position.z]="position().z"
      [material]="material"

      (pointerup)="onPointerUp($event)"
      (pointerdown)="onPointerDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerleave)="onPointerUp($event)"
      (pointercancel)="onPointerUp($event)"
    

      ()
    >
      <ngt-box-geometry *args="[
        dimensions().width,
        dimensions().height,
        dimensions().depth,
        ]">
      </ngt-box-geometry>
    </ngt-mesh>
  `,
  imports: [NgtArgs],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LibraryScrollBox {
  public position = input.required<Position3D>();
  public dimensions = input.required<Dimensions3D>();
  public treshold = input<number>(0.2);
  public emitInterval = input<number>(50);
  public scroll = output<THREE.Vector2>();

  private dragging = false;
  private start = new THREE.Vector2();
  private last = new THREE.Vector2();
  private accumulated = new THREE.Vector2();
  private lastEmit = 0;
  
  protected material = new THREE.MeshStandardMaterial({
    color: 0xff0000, 
    transparent: true,
    opacity: 0.25
  });

  onPointerDown(event: NgtThreeEvent<PointerEvent>){
    event.stopPropagation();

    this.dragging = true;
    this.start.set(event.clientX, event.clientY);
    this.last.copy(this.start);
    this.accumulated.set(0,0);
    this.lastEmit = performance.now();
  }

  onPointerMove(event: NgtThreeEvent<PointerEvent>){
    if (!this.dragging){
      return;
    }

    const current = new THREE.Vector2(event.clientX, event.clientY);
    const delta = current.clone().sub(this.last);

    this.last.copy(current);
    this.accumulated.add(delta);

    const now = performance.now();

    if(now - this.lastEmit < this.emitInterval()) return;

    const distance = this.accumulated.length();
    if(distance < this.treshold()) return;

    // Emiting normalized directions
    const direction = this.accumulated.clone().normalize();
    this.scroll.emit(direction);

    this.accumulated.set(0,0);
    this.lastEmit = now;

    event.stopPropagation();
  }

  onPointerUp(event: NgtThreeEvent<PointerEvent>){
    this.dragging = false;
    this.accumulated.set(0,0);
    event.stopPropagation();
  }

}