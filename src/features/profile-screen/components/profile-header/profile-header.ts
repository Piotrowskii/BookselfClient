import { Component, input, output, inject, signal, computed } from '@angular/core';  
import { form, FormField, required, debounce, validateHttp } from '@angular/forms/signals'; 
import { IonAvatar, IonIcon, IonButton, IonItem, IonInput, IonTextarea, IonList, IonLabel, IonText } from '@ionic/angular/standalone'; 
import { addIcons } from 'ionicons'; 
import { person, closeCircle } from 'ionicons/icons'; 
import { MemberDto } from '../../../../core/interfaces/api/member-dto'; 
import { MemberUpdateDto } from '../../../../core/interfaces/api/member-update-dto'; 
import { CountryDto } from '../../../../core/interfaces/api/country-dto'; 
import { Environment } from '../../../../environments/environment.development'; 
import { UserService } from '../../../../core/services/user-service'; 
import { httpResource } from '@angular/common/http';
import { UserPlaceholder } from "../../../../shared/user-placeholder/user-placeholder";
import { MemberService } from '../../../../core/services/member-service';

interface MemberUpdateModel {
  displayName: string;
  description: string,
  country: string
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
    country: ''
  });
  
  protected editForm = form(this.editModel, (schemaPath) => {
    required(schemaPath.displayName, {message: "Nazwa użytkownika jest wymagana"});
    debounce(schemaPath.displayName, 1000);
    
    validateHttp(schemaPath.displayName, {
      
      request: ({value}) => {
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

  protected countries = httpResource<CountryDto[]>(() => `${this.environment.apiUrl()}Countries`);

  protected filteredCountries = computed(() => {
    const search = this.editForm.country().value()?.toLowerCase() || '';
    const list = this.countries.value() || [];
    if (this.selectedCountry()) return [];
    if (!search) return [];
    return list.filter(c => c.name.toLowerCase().includes(search) || c.code.toLowerCase().includes(search)).slice(0,5);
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
      country: ''
    });
    this.selectedCountry.set(null);

    const countryList = this.countries.value();
      
    if (countryList && countryList.length > 0) {
      if (user?.country) {
        const found = countryList.find(c => c.code.toLowerCase() === user.country?.toLowerCase() || c.name.toLowerCase() === user.country?.toLowerCase());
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
    if(!this.editForm().valid()) return;
    this.formSavingError.set(undefined);

    const currentFormValues = this.editModel();
    const selectedCountry = this.selectedCountry();

    const payload: MemberUpdateDto = {
      displayName: currentFormValues.displayName.trim(),
      description: currentFormValues.description.trim(),
      country: selectedCountry ? selectedCountry.code : null
    };

    this.memberService.updateMember(payload).subscribe({
      next: () => {
        this.isEditing.set(false);
        this.profileUpdated.emit();
      },
      error: (_) => this.formSavingError.set('Wystąpił błąd serwera. Spróbuj ponownie później')
    })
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