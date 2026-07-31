import { Component, CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, input, output, OnDestroy, DestroyRef, inject, computed } from '@angular/core';
import { NgtArgs, NgtThreeEvent } from 'angular-three';
import * as THREE from 'three';
import { Environment } from '../../../environments/environment.development';



@Component({
  selector: 'library-scroll-box-helper',
  template: `
    <ngt-mesh #mesh 
      [position.x]="position().x"
      [position.y]="position().y"
      [position.z]="position().z"
      [material]="material()"

      (pointerup)="onPointerUp($event)"
      (pointerdown)="onPointerDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerleave)="onPointerUp($event)"
      (pointercancel)="onPointerUp($event)"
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
export class LibraryScrollBox implements OnDestroy{
  public position = input.required<Position3D>();
  public dimensions = input.required<Dimensions3D>();
  public treshold = input<number>(100);
  public scroll = output<THREE.Vector2>();

  private environment = inject(Environment);

  private dragging = false;
  private last = new THREE.Vector2();
  private accumulated = new THREE.Vector2();
  private velocity = new THREE.Vector2();
  private lastTime = 0;
  private animationFrameId: number | undefined;

  private friction = 0.90;
  private forceDampening = 0.4;
  
  protected material = computed(() => {
    if(this.environment.libraryDebugView()){
      return new THREE.MeshStandardMaterial({
        color: 0xff0000, 
        transparent: true,
        opacity: 0.25
      });
    }
    else{
      return new THREE.MeshStandardMaterial({
        color: 0xffffff, 
        transparent: true,
        opacity: 0
      }); 
    }
  })

  onPointerDown(event: NgtThreeEvent<PointerEvent>){
    event.stopPropagation();

    if(this.animationFrameId){
      cancelAnimationFrame(this.animationFrameId);
    }

    this.dragging = true;
    this.last.set(event.clientX, event.clientY);
    this.accumulated.set(0,0);
    this.velocity.set(0,0);
    this.lastTime = performance.now();
  }

  onPointerMove(event: NgtThreeEvent<PointerEvent>){
    if (!this.dragging) return;  
    event.stopPropagation();

    const current = new THREE.Vector2(event.clientX, event.clientY);
    const delta = current.clone().sub(this.last).multiplyScalar(this.forceDampening);

    const now = performance.now();
    const dt = Math.max(now - this.lastTime, 1);

    const currentVelocity = delta.clone().divideScalar(dt);
    
    const baseAlpha = 0.4;
    const lerpAlpha = 1 - Math.pow(1 - baseAlpha, dt / 16.66);
    this.velocity.lerp(currentVelocity, lerpAlpha);

    this.last.copy(current);
    this.lastTime = now;

    this.processMovement(delta);
  }

  onPointerUp(event: NgtThreeEvent<PointerEvent>){
    if (!this.dragging) return;
    event.stopPropagation();

    this.dragging = false;
    this.lastTime = performance.now();

    this.momentumLoop();
  }

  private processMovement(delta: THREE.Vector2){
    this.accumulated.add(delta);
    const threshold = this.treshold();

    while (Math.abs(this.accumulated.x) >= threshold) {
      const dirX = Math.sign(this.accumulated.x);
      this.scroll.emit(new THREE.Vector2(dirX, 0))
      this.accumulated.x -= dirX * threshold;
    }

    while (Math.abs(this.accumulated.y) >= threshold) {
      const dirY = Math.sign(this.accumulated.y);
      this.scroll.emit(new THREE.Vector2(0, dirY));
      this.accumulated.y -= dirY * threshold;
    }
  }

  private momentumLoop = (() => {
    const now = performance.now();
    const dt = Math.max(now - this.lastTime, 1);
    this.lastTime = now;

    const frictionFactor = Math.pow(this.friction, dt);
    this.velocity.multiplyScalar(frictionFactor);

    const delta = this.velocity.clone().multiplyScalar(dt);
    this.processMovement(delta);

    if(this.velocity.lengthSq() > 0.05){
      this.animationFrameId = requestAnimationFrame(this.momentumLoop);
    }
    else{
      this.accumulated.set(0,0);
    }
  })

  ngOnDestroy(): void {
    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
  }

}