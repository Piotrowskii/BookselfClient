import { Component, computed, inject } from '@angular/core';
import { IonItem, IonLabel, IonList, IonSelect, IonSelectOption, SelectCustomEvent } from '@ionic/angular';
import { UserService } from '../../../core/services/user-service';
import { BookSourceLanguage } from '../../../core/enums/api/book-source-language';
import { BookSource } from '../../../database/entities/enums/book-source';
import { ProfileVisibility } from '../../../core/enums/api/profile-visibility';

@Component({
  imports: [IonItem, IonSelect, IonSelectOption, IonList, IonLabel],
  selector: 'app-profile-settings',
  styleUrl: './profile-settings.css',
  templateUrl: './profile-settings.html',
})
export class ProfileSettings {
  private userService = inject(UserService);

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

  onBookSourceSelect(event: SelectCustomEvent<BookSourceLanguage>){
    const newSource = event.detail.value;
    this.userService.setBookSourceLanguage(newSource);
  }

  onProfileVisibilitySelect(event: SelectCustomEvent<ProfileVisibility>){
    
  }
}
