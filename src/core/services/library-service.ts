import { computed, Injectable, Signal, signal } from '@angular/core';
import * as THREE from 'three';
import { SelectedObject } from '../../types/library/selected-object';
import { SelectionType } from '../../enums/library/selection-type';

@Injectable({
  providedIn: 'root',
})
export class LibraryService {
  public selectedObject = signal<SelectedObject | undefined>(undefined);
  public selectedObjectPosition: Signal<THREE.Vector3 | undefined> = computed(() => {
    const selected = this.selectedObject();
    if(selected === undefined || !selected.object.parent) return undefined;
    const pos = new THREE.Vector3(0,0,0);
    selected.object.getWorldPosition(pos);
    return pos;
  });

  public cameraPosition = signal(new THREE.Vector3(0,0,0));
  public cameraLookAt = signal(new THREE.Vector3(0,0,0));
  public cameraSpeed = computed(() => {
    const selected = this.selectedObject();
    if (selected === undefined) return 0.25;
    switch (selected.type){
      case SelectionType.Book:
        return 0.1;
    }
  });

  unselectObject(){
    this.selectedObject.set(undefined);
  }
}
