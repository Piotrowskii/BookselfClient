import { Component, AfterViewInit, inject, DestroyRef, input, CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, computed, signal, effect, OnDestroy } from '@angular/core';
import { injectStore, NgtArgs, NgtThreeEvent } from 'angular-three';
import * as THREE from 'three';
import { BookshelfService } from '../../../core/services/bookshelf-service';

@Component({
  selector: 'library-shelf-box-highlighter',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngt-mesh #mesh 
      [position.x]="position().x"
      [position.y]="position().y"
      [position.z]="position().z"
      [material]="material"

      (pointerup)="onPointerUp($event)"
      (pointermove)="onPointerEnter($event)"
      (pointerleave)="onPointerLeave($event)"
      (pointerenter)="onPointerEnter($event)"
    >
      <ngt-box-geometry *args="[
        dimensions().width,
        dimensions().height,
        dimensions().depth,
        ]">
      </ngt-box-geometry>
    </ngt-mesh>
  `,
  imports: [NgtArgs]
})
export class LibraryShelfBoxHighLighter implements OnDestroy {
  public position = input.required<Position3D>();
  public dimensions = input.required<Dimensions3D>();
  public shelfId = input.required<string>();
  public color = input<THREE.ColorRepresentation>(0x00ff00);

  private bookshelfService = inject(BookshelfService);
  private isHoveringOver = computed(() => this.bookshelfService.highlightedShelfId() === this.shelfId());
  private animationFrameId: number | undefined = undefined;
  
  protected material = new THREE.MeshStandardMaterial({
    color: this.color(), 
    transparent: true,
    opacity: 0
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

  onPointerUp(event: NgtThreeEvent<PointerEvent>){

  }

  onPointerLeave(event: NgtThreeEvent<PointerEvent>){
    this.bookshelfService.unselectShelfForAddingBook();
  }

  onPointerEnter(event: NgtThreeEvent<PointerEvent>){
    this.bookshelfService.selectShelfForAddingBook(this.shelfId());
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