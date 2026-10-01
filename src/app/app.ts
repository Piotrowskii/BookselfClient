import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, ChangeDetectionStrategy, DestroyRef, inject, Optional, viewChild, effect } from '@angular/core';
import { IonApp, IonRouterOutlet, Platform, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { App as CapApp } from '@capacitor/app';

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

  constructor(private platform: Platform, private destroyRef: DestroyRef, private router: Router, private toastCtrl: ToastController){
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
    
    const toast = await this.toastCtrl.create({
      message: 'Cofnij ponownie, aby zamknąć aplikację',
      duration: 4000,
      cssClass: 'ionic-toast',
      position: 'bottom',
      positionAnchor: 'bottom-nav-bar',
      swipeGesture: 'vertical'
    })

    await toast.present();

    await toast.onDidDismiss();

    this.wantsToQuitApp = false;
  }
}
