import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  isDevMode,
} from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { DatabaseService } from '../core/services/database-service';
import { provideNgtRenderer } from 'angular-three/dom';
import { provideHttpClient } from '@angular/common/http';
import { MemberBookRepository } from '../database/repositories/member-book-repository';
import { provideServiceWorker } from '@angular/service-worker';
import { Capacitor } from '@capacitor/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideRouter(routes),
    provideIonicAngular({}),
    provideAppInitializer(async () => {
      const db = inject(DatabaseService);

      await db.initializeDatabase();
      await db.seedDatabase();
    }),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode() && !Capacitor.isNativePlatform(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
};
