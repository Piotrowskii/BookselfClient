import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { DatabaseService } from '../core/services/database-service';
import { provideNgtRenderer } from 'angular-three/dom';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { MemberBookRepository } from '../database/repositories/member-book-repository';
import { jwtInterceptor } from '../core/interceptors/jwt.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([jwtInterceptor])),
    provideHttpClient(),
    provideRouter(routes),
    provideIonicAngular({}),
    provideAppInitializer(async () => {
      const db = inject(DatabaseService);

      await db.initializeDatabase();
      await db.seedDatabase();
    }),
  ],
};
