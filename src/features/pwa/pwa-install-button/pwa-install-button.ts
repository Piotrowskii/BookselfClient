import { afterNextRender, Component, computed, isDevMode, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { IonFab, IonFabButton, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { downloadOutline } from 'ionicons/icons';

@Component({
  selector: 'app-pwa-install-button',
  imports: [IonFab, IonFabButton, IonIcon],
  templateUrl: './pwa-install-button.html',
  styleUrl: './pwa-install-button.css',
})
export class PwaInstallButton {
  private installPromopt: any;
  protected isInstalled = signal(false);
  protected canInstall = signal(false);
  protected showInstallButton = computed(() => !this.isInstalled() && this.canInstall() && !Capacitor.isNativePlatform());

  constructor() {
    addIcons({downloadOutline});
    
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.installPromopt = e;
      this.canInstall.set(true);
    });

    afterNextRender(() => {
      const isRunningAsApp = (window.matchMedia('(display-mode: standalone)').matches) || (window.matchMedia('(display-mode: minimal-ui)').matches);
      this.isInstalled.set(isRunningAsApp);
    });
  }

  promptToInstall(): void {
    if (!this.installPromopt) {
      return;
    }
    this.installPromopt.prompt();

    this.installPromopt.userChoice.then(() => {
      this.installPromopt = null;
      this.canInstall.set(false);
    });
  }
}

