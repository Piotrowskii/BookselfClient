import { Component, AfterViewInit, inject } from '@angular/core';
import { injectStore } from 'angular-three';
import * as THREE from 'three';

@Component({
  selector: 'library-light-helper',
  template: ''
})
export class LibraryLightHelper implements AfterViewInit {
  private store = injectStore();

  ngAfterViewInit() {
    const scene = this.store.scene();

    const light = scene.children.find(
      (obj) => obj instanceof THREE.DirectionalLight
    ) as THREE.DirectionalLight;

    if (!light) return;

    const helper = new THREE.DirectionalLightHelper(light, 20, 0xff0000);
    scene.add(helper);
  }
}