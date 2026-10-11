import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, ChangeDetectionStrategy, DestroyRef, inject, Optional, viewChild, effect } from '@angular/core';
import { IonApp, IonRouterOutlet, Platform, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { App as CapApp } from '@capacitor/app';
import { ToastService } from '../core/services/toast-service';

@Component({
  selector: 'app-root',
  imports: [IonApp, IonRouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [],
})
export class App {
  private ionRouterOutlet = viewChild.required<IonRouterOutlet>('ionRouterOutlet');
  private wantsToQuitApp = false;
  private toastService = inject(ToastService);

  constructor(private platform: Platform, private destroyRef: DestroyRef, private router: Router){
    let backButtonSub = this.platform.backButton.subscribeWithPriority(1, (processNextHandler) => {
      const routerOutlet = this.ionRouterOutlet();

      if(routerOutlet.canGoBack()){
        processNextHandler();
        return;
      }

      if(router.url !== '/home/book-list'){
        router.navigate(['/home/book-list']);
      }
      else{
        this.tryToQuitApp(); 
      }
    })
    
    destroyRef.onDestroy(() => {
      backButtonSub.unsubscribe();
    })
  }

  async tryToQuitApp(){
    if(this.wantsToQuitApp){
      CapApp.exitApp();
      return;
    }

    this.wantsToQuitApp = true;
    
    await this.toastService.showToast('Cofnij ponownie, aby zamknąć aplikację', true, 4000, true)

    this.wantsToQuitApp = false;
  }
}
