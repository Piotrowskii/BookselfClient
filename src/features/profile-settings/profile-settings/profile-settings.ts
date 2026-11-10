import { Component, computed, inject, signal } from '@angular/core';
import { IonItem, IonLabel, IonList, IonSelect, IonSelectOption, SelectCustomEvent } from '@ionic/angular';
import { UserService } from '../../../core/services/user-service';
import { BookSourceLanguage } from '../../../core/enums/api/book-source-language';
import { BookSource } from '../../../database/entities/enums/book-source';
import { ProfileVisibility } from '../../../core/enums/api/profile-visibility';
import { ToastService } from '../../../core/services/toast-service';

@Component({
  imports: [IonItem, IonSelect, IonSelectOption, IonList, IonLabel],
  selector: 'app-profile-settings',
  styleUrl: './profile-settings.css',
  templateUrl: './profile-settings.html',
})
export class ProfileSettings {
  private userService = inject(UserService);
  private toastService = inject(ToastService);

  protected busyUpdatingPreferences = signal(false);

  protected isLoggedIn = computed(() => {
    return this.userService.currentMember() !== null;
  });
  protected selectedLanguage = computed(() => {
    return this.userService.preferedBookSource();
  })
  protected selectedProfileVisibility = computed(() => {
    return this.userService.currentMember()?.preferences.profileVisibility
  })

  protected BookSourceLanguage = BookSourceLanguage;
  protected ProfileVisibility = ProfileVisibility;

  async onBookSourceSelect(event: SelectCustomEvent<BookSourceLanguage>){
    const newSource = event.detail.value;
    this.userService.setBookSourceLanguage(newSource);

    if (!this.isLoggedIn()) return;

    const preferences = this.userService.currentMember()?.preferences;

    if (preferences?.preferredLanguage === null || preferences?.preferredLanguage === undefined) return;

    if (preferences.preferredLanguage === newSource) return;

    if (this.busyUpdatingPreferences()) return;
    this.busyUpdatingPreferences.set(true);

    try{
      const status = await this.userService.updateMemberPreferences({profileVisibility: preferences.profileVisibility, preferredLanguage: newSource});
      this.toastService.showToast(status ? "Ustawienia zostały pomyślnie zapisane" : "Nie udało się zsynchronizować języka z serwerem");
    }
    finally{
      this.busyUpdatingPreferences.set(false);
    }
  }

  async onProfileVisibilitySelect(event: SelectCustomEvent<ProfileVisibility>){
    if(this.busyUpdatingPreferences()) return;
    
    const newVisibliity = event.detail.value;
    if(newVisibliity === this.selectedProfileVisibility()) return;
    this.busyUpdatingPreferences.set(true);

    const status = await this.userService.updateMemberPreferences({profileVisibility: newVisibliity, preferredLanguage: this.selectedLanguage()});
    if(status) this.toastService.showToast("Ustawienia zostały pomyślnie zapisane");
    else this.toastService.showToast("Błąd podczas zapisywania ustawień")

    this.busyUpdatingPreferences.set(false);
  }
}
