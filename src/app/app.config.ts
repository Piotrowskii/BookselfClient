import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { Platform, provideIonicAngular } from '@ionic/angular/standalone';
import { DatabaseService } from '../core/services/database-service';
import { provideNgtRenderer } from 'angular-three/dom';
import { provideHttpClient } from '@angular/common/http';
import { MemberBookRepository } from '../database/repositories/member-book-repository';
import { BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';
import { Capacitor } from '@capacitor/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideRouter(routes),
    provideIonicAngular({}),
    provideAppInitializer(async () => {
      const db = inject(DatabaseService);
        
      if(Capacitor.getPlatform() === 'android'){
        const available  = await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable();  

        if (!available.available) {
        await BarcodeScanner.installGoogleBarcodeScannerModule();
        }
      }
      
      await db.initializeDatabase();
      await db.seedDatabase();
    }),
  ],
};
