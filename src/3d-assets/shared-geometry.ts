import * as THREE from 'three';

export const sharedBoxGeometry = new THREE.BoxGeometry(1,1,1);

const shape = new THREE.Shape();
shape.moveTo(0, 0);
shape.lineTo(1, 0);
shape.lineTo(0, 1);
shape.closePath();

export const sharedBevelGeometry = new THREE.ExtrudeGeometry(shape, {
  depth: 1,
  bevelEnabled: false
});

sharedBevelGeometry.center();