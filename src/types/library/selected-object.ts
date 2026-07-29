import * as THREE from 'three';
import { SelectionType } from '../../enums/library/selection-type';

export type SelectedObject = {
  object: THREE.Object3D,
  type: SelectionType
}