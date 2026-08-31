import { Component, CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, input, OnDestroy, computed, signal, inject} from '@angular/core';
import { NgtArgs, NgtThreeEvent } from 'angular-three';
import { NgtsLine } from 'angular-three-soba/abstractions';
import * as THREE from 'three';
import { Environment } from '../../../environments/environment.development';

@Component({
  selector: 'library-range-slider-helper',
  template: `
    <ngt-group
      [position.x]="position().x"
      [position.y]="position().y"
      [position.z]="position().z"
    >
    <ngts-line 
      [points]="points()" 
      [options]="{ color: 'cyan', lineWidth: 4 }" 
    />

    <!-- background trigger -->
     <!-- TODO: change to calculate based on sticking object dimensions -->
    <ngt-mesh
      (pointermove)="onPointerMove($event)"
      (pointerleave)="onPointerUp()"
      (pointercancel)="onPointerUp()"
      [position.y]="-hitboxHeight()/2 + 0.25" 
      [material]="debugMaterial()"
    >
      <ngt-box-geometry *args="[width() + 1.5, hitboxHeight(), 0.1]"/>
    </ngt-mesh>

    <!-- pivot handle -->
    <ngt-mesh
      [position]="handlePosition()"
      (pointerdown)="onPointerDown($event)"
      (pointerup)="onPointerUp()"
    >
      <ngt-box-geometry *args="[0.6, 0.6, 0.6]" />
      <ngt-mesh-standard-material 
        [color]="isDragging() ? 'hotpink' : 'white'" 
      />
    </ngt-mesh>
        

    </ngt-group>
  `,
  imports: [NgtArgs, NgtsLine],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LibraryRangeSliderHelper implements OnDestroy{
  public position = input.required<Position3D>();
  public width = input.required<number>();
  public sliderHeight = input(0.2);
  public hitboxHeight = input(2);
  public numberOfPoints = input(10);

  protected environment = inject(Environment);
  protected points = computed(() => {
    const count = Math.max(2, this.numberOfPoints()); 
    const pts: [number, number, number][] = [];
    const startX = -this.width() / 2;
    const step = this.width() / (count - 1);

    for (let i = 0; i < count; i++) {
      pts.push([startX + i * step, 0, 0]);
    }
    return pts;
  });

  protected handlePosition = computed(() => {
    const pts = this.points();
    const idx = this.currentIndex();
    return pts[idx] || [0, 0, 0];
  });

  protected debugMaterial = computed(() => {
    if(this.environment.libraryDebugView()){
      return new THREE.MeshStandardMaterial({
        color: 0x00ff00, 
        transparent: true,
        opacity: 0.5,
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

  isDragging = signal(false);
  currentIndex = signal(0);

  onPointerDown(event: NgtThreeEvent<PointerEvent>) {
    event.stopPropagation();
    this.isDragging.set(true);
  }

  onPointerUp() {
    this.isDragging.set(false);
  }

  onPointerMove(event: NgtThreeEvent<PointerEvent>) {
    if (!this.isDragging()) return;

    const intersect = event.point;

    const pts = this.points();
    let closestIdx = 0;
    let minDistance = Infinity;

    const localX = intersect.x - this.position().x;
    const localY = intersect.y - this.position().y;
    const localZ = intersect.z - this.position().z;

    pts.forEach((pt, idx) => {
      const dx = pt[0] - localX;
      const dy = pt[1] - localY;
      const dz = pt[2] - localZ;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

      if(dist < minDistance){
        minDistance = dist;
        closestIdx = idx;
      }
    })

    this.currentIndex.set(closestIdx);
  }
  
  ngOnDestroy(): void {
    
  }

}