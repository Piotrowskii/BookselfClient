import { FontLoader, Font } from 'three/addons/loaders/FontLoader.js';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';


import helvetiker from 'three/examples/fonts/helvetiker_regular.typeface.json';

const loader = new FontLoader();

export const normalFont = loader.parse(helvetiker);
export let simpleBookshelfFont : Font;

export async function initializeThreeFonts() {
  const ttfLoader = new TTFLoader();
  const simpleData = await ttfLoader.loadAsync('assets/fonts/chakra-petch/ChakraPetch-Bold.ttf'); 
  simpleBookshelfFont = new Font(simpleData);
}