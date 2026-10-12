import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners} from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideIonicAngular } from '@ionic/angular';
import { DatabaseService } from '../core/services/database-service';
import { provideHttpClient, withInterceptors, withXhr } from '@angular/common/http';
import { jwtInterceptor } from '../core/interceptors/jwt-interceptor';
import { BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';
import { Capacitor } from '@capacitor/core';
import { InternetService } from '../core/services/internet-service';
import { UserService } from '../core/services/user-service';
import { ScreenOrientation } from '@capacitor/screen-orientation';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { isDevMode } from '@angular/core';

// WARNING: Never push final code changes with experimentalCloseWatcher: true, because it breaks on normal android
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([jwtInterceptor])),
    provideRouter(routes),
    provideIonicAngular({
      experimentalCloseWatcher: false 
    }),
    provideAppInitializer(async () => {
      const db = inject(DatabaseService);
      const internet = inject(InternetService); //for initialization
      const userService = inject(UserService);

      await userService.init();

      if (Capacitor.getPlatform() !== 'web') await ScreenOrientation.lock({ orientation: 'portrait' });

      if (Capacitor.getPlatform() === 'web'){
        defineCustomElements(window);
      }

      if (Capacitor.getPlatform() === 'android') {
        const available = await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable();

        if (!available.available) {
          await BarcodeScanner.installGoogleBarcodeScannerModule();
        }
      }

      await db.initializeDatabase();
      // await db.seedDatabase();
    }),
  ],
};
