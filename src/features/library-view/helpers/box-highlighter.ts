import { Component, AfterViewInit, inject, DestroyRef, input, CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, computed, signal, effect, OnDestroy, output } from '@angular/core';
import { injectStore, NgtArgs, NgtThreeEvent } from 'angular-three';
import * as THREE from 'three';
import { BookshelfService } from '../../../core/services/bookshelf-service';

@Component({
  selector: 'library-box-highlighter',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngt-mesh #mesh 
      [position.x]="position().x"
      [position.y]="position().y"
      [position.z]="position().z"
      [material]="material"

      (pointerup)="onPointerUp.emit($event)"
      (pointermove)="onPointerEnter.emit($event)"
      (pointerleave)="onPointerLeave.emit($event)"
      (pointerenter)="onPointerEnter.emit($event)"
    >
      <ngt-box-geometry *args="[
        dimensions().width,
        dimensions().height,
        dimensions().depth,
        ]"
        >
      </ngt-box-geometry>
    </ngt-mesh>
  `,
  imports: [NgtArgs]
})
export class LibraryBoxHighLighter implements OnDestroy {
  public position = input.required<Position3D>();
  public dimensions = input.required<Dimensions3D>();
  public color = input<THREE.ColorRepresentation>(0x00ff00);

  public onPointerUp = output<NgtThreeEvent<PointerEvent>>();
  public onPointerMove = output<NgtThreeEvent<PointerEvent>>();
  public onPointerLeave = output<NgtThreeEvent<PointerEvent>>();
  public onPointerEnter = output<NgtThreeEvent<PointerEvent>>();

  public isHoveringOver = input.required<boolean>();
  private animationFrameId: number | undefined = undefined;

  protected material = new THREE.MeshStandardMaterial({
    color: this.color(), 
    transparent: true,
    opacity: 0,
    depthWrite: false
  });

  constructor(){
    effect(() => {
      const isHoveringOver = this.isHoveringOver();
      if(isHoveringOver){
        this.animateOpacity(0.4);
      }
      else{
        this.animateOpacity(0);
      }
    })
  }

  animateOpacity(targetOpacity: number){
    if(this.animationFrameId !== undefined) cancelAnimationFrame(this.animationFrameId);

    const animate = () => {
      const current = this.material.opacity;
      const next = THREE.MathUtils.lerp(current, targetOpacity, 0.1);

      this.material.opacity = next;

      if(Math.abs(next - targetOpacity) > 0.01){
        this.animationFrameId = requestAnimationFrame(animate);
      }
      else{
        this.material.opacity = targetOpacity;
      }
    };

    this.animationFrameId = requestAnimationFrame(animate);
  }

  ngOnDestroy(): void {
    if(this.animationFrameId !== undefined) cancelAnimationFrame(this.animationFrameId);
  }


}