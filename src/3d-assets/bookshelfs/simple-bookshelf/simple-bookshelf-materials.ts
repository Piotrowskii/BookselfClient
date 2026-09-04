import * as THREE from 'three';

export const bookPagesMaterial = new THREE.MeshStandardMaterial({
  color: 0xf4f1ea, 
  roughness: 0.9,
});

export const woodColor = 0xc89a63;

export const woodMaterial = new THREE.MeshStandardMaterial({
  color: woodColor,
  roughness: 0.82,
  metalness: 0,
});

export const darkWoodMaterial = new THREE.MeshStandardMaterial({
  color: 0x825b2b,
  roughness: 0.82,
  metalness: 0,
});

export const selectedBookCoverMaterial = new THREE.MeshStandardMaterial({
  color: 0xff0000,
  roughness: 0.9,
  emissive: 0xff0000,
  emissiveIntensity: 1,
});

