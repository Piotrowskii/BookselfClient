import * as THREE from 'three';

export const woodMaterial = new THREE.MeshStandardMaterial({
  color: 0xc89a63,
  roughness: 0.82,
  metalness: 0,
});

export const bookPagesMaterial = new THREE.MeshStandardMaterial({
  color: 0xf4f1ea, 
  roughness: 0.9,
});

export const selectedBookCoverMaterial = new THREE.MeshStandardMaterial({
  color: 0xff0000,
  roughness: 0.9,
  emissive: 0xff0000,
  emissiveIntensity: 1,
});

