import { inject, Service } from '@angular/core';
import { ToastController } from '@ionic/angular';

@Service()
export class ToastService {
  private toastCtrl: ToastController = inject(ToastController)
  
  private currentToast: HTMLIonToastElement | undefined;

  public async showToast(message: string, aboveNavBar: boolean = true, duration: number = 4000, awaitDismissing: boolean = false){
    if(this.currentToast){
      await this.currentToast.dismiss();
      this.currentToast = undefined;
    }

    const toast = await this.toastCtrl.create({
      message,
      duration: duration,
      cssClass: 'ionic-toast',
      position: 'bottom',
      positionAnchor: aboveNavBar ? 'bottom-nav-bar' : undefined,
      swipeGesture: 'vertical'
    })

    this.currentToast = toast;
    await toast.present();
  
    toast.onDidDismiss().then(() => {
      if (this.currentToast === toast) {
        this.currentToast = undefined;
      }
    });

    if(awaitDismissing){
      await toast.onDidDismiss();
    }
  }
}
