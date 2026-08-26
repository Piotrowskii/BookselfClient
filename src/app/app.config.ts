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
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { jwtInterceptor } from '../core/interceptors/jwt-interceptor';
import { BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';
import { Capacitor } from '@capacitor/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([jwtInterceptor])),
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
