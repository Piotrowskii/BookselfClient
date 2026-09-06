import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));


if (typeof globalThis !== 'undefined' && globalThis.GPUShaderStage === undefined) {
  (globalThis as any).GPUShaderStage = {
    VERTEX: 1,
    FRAGMENT: 2,
    COMPUTE: 4
  };

  // Three.js might also look for these at the top level depending on your r-version
  (globalThis as any).GPUBufferUsage = {
    MAP_READ: 1, MAP_WRITE: 2, COPY_SRC: 4, COPY_DST: 8, INDEX: 16,
    VERTEX: 32, UNIFORM: 64, STORAGE: 128, INDIRECT: 256, QUERY_RESOLVE: 512
  };
  (globalThis as any).GPUTextureUsage = {
    COPY_SRC: 1, COPY_DST: 2, TEXTURE_BINDING: 4, STORAGE_BINDING: 8, RENDER_ATTACHMENT: 16
  };
  (globalThis as any).GPUColorWrite = {
    RED: 1, GREEN: 2, BLUE: 4, ALPHA: 8, ALL: 15
  };
}