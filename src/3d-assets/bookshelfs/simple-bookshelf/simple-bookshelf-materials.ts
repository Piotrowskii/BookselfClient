import * as THREE from 'three';

export const woodMaterial = new THREE.MeshStandardMaterial({
  color: 0xc89a63,
  roughness: 0.82,
  metalness: 0,
});

export const bookMaterial = new THREE.MeshStandardMaterial({
  color: 0x3c3c3c, 
  roughness: 0.95,
});

export const selectedBookMaterial = new THREE.MeshStandardMaterial({
  color: 0xf4f1ea, 
  roughness: 0.9,
});