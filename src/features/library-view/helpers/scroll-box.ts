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

  //momentum
  private velocity = new THREE.Vector2();
  private lastTime = 0;
  private speed = 0;
  private swingDirection = new THREE.Vector2();
  private momentumFrameId: number | null = null;
  
  protected material = new THREE.MeshStandardMaterial({
    color: 0xff0000, 
    transparent: true,
    opacity: 0.25
  });

  onPointerDown(event: NgtThreeEvent<PointerEvent>){
    event.stopPropagation();

    if (this.momentumFrameId !== null) {
      cancelAnimationFrame(this.momentumFrameId);
      this.momentumFrameId = null;
    }

    this.dragging = true;
    this.start.set(event.clientX, event.clientY);
    this.last.copy(this.start);
    this.accumulated.set(0,0);
    this.lastEmit = performance.now();

    this.velocity.set(0,0);
    this.lastTime = performance.now();
  }

  onPointerMove(event: NgtThreeEvent<PointerEvent>){
    if (!this.dragging){
      return;
    }

    const current = new THREE.Vector2(event.clientX, event.clientY);
    const delta = current.clone().sub(this.last);

    //momentum 
    const deltaNow = performance.now();
    const dt = (deltaNow - this.lastTime) / 1000;
    if(dt > 0){
      const currentVelocity = delta.clone().divideScalar(dt);
      this.velocity.lerp(currentVelocity, 0.3);
    }
    this.lastTime = deltaNow;
    //momentum ^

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

    if (this.velocity.length() > 0){
      this.startMomentum();
    }

    event.stopPropagation();
  }

  startMomentum(){
    this.speed = this.velocity.length();
    this.swingDirection = this.velocity.clone().normalize();

    const animate = (() => {
      if (this.speed < 1000){
        return;
      }

      console.log(this.swingDirection);
      this.scroll.emit(this.swingDirection);

      this.speed -= 250;
      this.momentumFrameId = requestAnimationFrame(animate);
    })

    this.momentumFrameId = requestAnimationFrame(animate);
  }


}