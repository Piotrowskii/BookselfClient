import { Component, input, output, inject, signal, computed } from '@angular/core';  
import { form, FormField, required, debounce, validateHttp } from '@angular/forms/signals'; 
import { IonAvatar, IonIcon, IonButton, IonItem, IonInput, IonTextarea, IonList, IonLabel, IonText } from '@ionic/angular'; 
import { addIcons } from 'ionicons'; 
import { person, closeCircle } from 'ionicons/icons'; 
import { MemberDto } from '../../../../core/interfaces/api/member-dto'; 
import { MemberUpdateDto } from '../../../../core/interfaces/api/member-update-dto'; 
import { CountryDto } from '../../../../core/interfaces/api/country-dto'; 
import { FilePicker } from '@capawesome/capacitor-file-picker';
import { Environment } from '../../../../environments/environment.development'; 
import { UserService } from '../../../../core/services/user-service'; 
import { UserPlaceholder } from '../../../../shared/user-placeholder/user-placeholder';
import { MemberService } from '../../../../core/services/member-service';
import { allCountries } from '../../../../../public/assets/country-list';

interface MemberUpdateModel {
  displayName: string;
  description: string;
  country: string;
}

@Component({
  selector: 'app-profile-header',
  standalone: true,
  imports: [IonAvatar, IonIcon, IonButton, IonItem, IonInput, IonTextarea, IonList, IonLabel, FormField, UserPlaceholder, IonText],
  templateUrl: './profile-header.html'
})
export class ProfileHeader {
  public member = input.required<MemberDto>();
  public profileUpdated = output<void>();

  private environment = inject(Environment);
  private userService = inject(UserService);
  private memberService = inject(MemberService);

  protected isEditing = signal(false);
  protected selectedCountry = signal<CountryDto | null>(null);
  protected formSavingError = signal<string | undefined>(undefined);

  protected editModel = signal<MemberUpdateModel>({
    displayName: '',
    description: '',
    country: '',
  });

  protected editForm = form(this.editModel, (schemaPath) => {
    required(schemaPath.displayName, { message: 'Nazwa użytkownika jest wymagana' });

    validateHttp(schemaPath.displayName, {
      debounce: 500,
      request: ({ value }) => {
        const displayName = value()?.trim() ?? null;

        if (displayName === null || displayName === this.member().displayName) return undefined;

        return this.userService.checkUsernameAvailabilityUrl(displayName);
      },
      onSuccess: (response: boolean) => {
        return response ? null : {kind: 'displayNameTaken', message: 'Nazwa użytkownika jest zajęta'};
      },
      onError: (_) => {
        return {kind: 'displayNameTakenError', message: 'Błąd serwera podczas sprawdzania dostępności nazwy'};
      }
    });
  });

  protected countries = allCountries;

  protected filteredCountries = computed(() => {
    const search = this.editForm.country().value()?.toLowerCase() || '';
    const list = this.countries;
    if (this.selectedCountry()) return [];
    if (!search) return [];
    return list.filter(c => c.name.toLowerCase().includes(search) || c.code.toLowerCase().includes(search)).slice(0,5);
  });

  protected selectedPhotoFile = signal<File | null>(null);
  protected photoPreviewUrl = signal<string | null>(null);
  protected photoRemoved = signal<boolean>(false);

  protected currentPreviewUrl = computed(() => {
    if (this.photoPreviewUrl()) return this.photoPreviewUrl();
    if (this.photoRemoved()) return null;
    return this.member()?.imageUrl || null;
  });

  constructor() {
    addIcons({ person, closeCircle });
  }

  protected startEditing(): void {
    this.formSavingError.set(undefined);

    const user = this.member();
    this.editModel.set({
      displayName: user.displayName,
      description: user.description || '',
      country: '',
    });
    this.selectedCountry.set(null);

    const countryList = this.countries;

    if (countryList.length > 0) {
      if (user?.countryCode) {
        const found = countryList.find(c => c.code.toLowerCase() === user.countryCode?.toLowerCase());
        if (found) {
          this.selectedCountry.set(found);
          this.editForm.country().value.set(found.name);
        }
      }
    }
    this.isEditing.set(true);
  }

  protected cancelEditing(): void {
    this.isEditing.set(false);
  }

  protected saveProfile(): void {
    if (!this.editForm().valid()) return;
    this.formSavingError.set(undefined);

    const currentFormValues = this.editModel();
    const selectedCountry = this.selectedCountry();

    const payload: MemberUpdateDto = {
      displayName: currentFormValues.displayName.trim(),
      description: currentFormValues.description.trim(),
      countryCode: selectedCountry ? selectedCountry.code : null,
    };

    this.memberService.updateMember(payload).subscribe({
      next: () => {
        this.isEditing.set(false);
        this.profileUpdated.emit();
      },
      error: (_) => this.formSavingError.set('Wystąpił błąd serwera. Spróbuj ponownie później'),
    });
  }

  protected async onPhotoSelected(): Promise<void> {
    try {
      const result = await FilePicker.pickImages({
        readData: true 
      });

      const picked = result.files[0];
      if (!picked) return;

      let file: File;

      if (picked.webPath) {
        const res = await fetch(picked.webPath);
        const blob = await res.blob();
        file = new File([blob], picked.name || 'photo.jpg', { type: picked.mimeType || 'image/jpeg' });
      } 
      else if (picked.data) {
        const res = await fetch(`data:${picked.mimeType || 'image/jpeg'};base64,${picked.data}`);
        const blob = await res.blob();
        file = new File([blob], picked.name || 'photo.jpg', { type: picked.mimeType || 'image/jpeg' });
      } else {
        console.error('Plugin nie zwrócił danych pliku.');
        return;
      }

      this.selectedPhotoFile.set(file);
      this.photoRemoved.set(false);
      this.photoPreviewUrl.set(URL.createObjectURL(file));
    } catch (error) {
      console.log('Anulowano wybór zdjęcia lub wystąpił błąd', error);
    }
  }

  protected logout(): void {
    this.userService.logout();
  }

  protected selectAutocompleteCountry(country: CountryDto): void {
    this.selectedCountry.set(country);
    this.editForm.country().value.set(country.name);
  }

  protected clearCountrySelection(): void {
    this.editForm.country().value.set('');
    this.selectedCountry.set(null);
  }
}