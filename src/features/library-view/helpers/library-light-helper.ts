import { Component, AfterViewInit, inject, DestroyRef, ChangeDetectionStrategy } from '@angular/core';
import { injectStore } from 'angular-three';
import * as THREE from 'three';

type LightHelper = THREE.DirectionalLightHelper | THREE.PointLightHelper | THREE.SpotLightHelper | THREE.HemisphereLightHelper;

@Component({
  selector: 'library-light-helper',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
})
export class LibraryLightHelper implements AfterViewInit {
  private store = injectStore();
  private helpers: LightHelper[] = [];
  private destroyRef = inject(DestroyRef);

  ngAfterViewInit() {
    const scene = this.store.scene();

    scene.traverse((obj) => {
      let helper: LightHelper | null = null;

      if (obj instanceof THREE.DirectionalLight) {
        helper = new THREE.DirectionalLightHelper(obj);
      } else if (obj instanceof THREE.PointLight) {
        helper = new THREE.PointLightHelper(obj);
      } else if (obj instanceof THREE.SpotLight) {
        helper = new THREE.SpotLightHelper(obj);
      } else if (obj instanceof THREE.HemisphereLight) {
        helper = new THREE.HemisphereLightHelper(obj, 4);
      }

      if (helper) {
        scene.add(helper);
        this.helpers.push(helper);
      }
    });

    this.destroyRef.onDestroy(() => {
      this.helpers.forEach((helper) => {
        scene.remove(helper);
        if (helper != null) {
          helper.dispose();
        }
      });
    });
  }
}
