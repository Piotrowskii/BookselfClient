import { Component, input, output, inject, signal, effect, computed } from '@angular/core'; 
import { HttpClient } from '@angular/common/http'; 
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

@Component({
  selector: 'app-profile-header',
  standalone: true,
  imports: [IonAvatar, IonIcon, IonButton, IonItem, IonInput, IonTextarea, IonList, IonLabel, FormField, UserPlaceholder, IonText],
  templateUrl: './profile-header.html'
})
export class ProfileHeader {
  public member = input.required<MemberDto>();
  public profileUpdated = output<void>();

  private http = inject(HttpClient);
  private environment = inject(Environment);
  private userService = inject(UserService);

  protected isEditing = signal(false);
  protected selectedCountry = signal<CountryDto | null>(null);

  private countryInitialized = false;

  protected editModel = signal<MemberUpdateDto>({
    displayName: '',
    description: '',
    country: ''
  });
  
  protected editForm = form(this.editModel, (schemaPath) => {
    required(schemaPath.displayName, {message: "Nazwa użytkownika jest wymagana"});
    debounce(schemaPath.displayName, 1000);
    
    validateHttp(schemaPath.displayName, {
      request: ({value}) => {
        const displayName = value()?.trim();
        
        if (displayName === this.member().displayName) return undefined;
        
        return `${this.environment.apiUrl()}Account/check-username?displayName=${displayName}`;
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
    if (!search) return list;
    return list.filter(c => c.name.toLowerCase().includes(search) || c.code.toLowerCase().includes(search));
  });

  constructor() {
    addIcons({ person, closeCircle });

    effect(() => {
      const list = this.countries.value();
      const user = this.member();
      
      if (this.isEditing() && list && list.length > 0 && !this.countryInitialized) {
        
        this.countryInitialized = true; 

        if (user?.country) {
          const found = list.find(c => c.code.toLowerCase() === user.country?.toLowerCase() || c.name.toLowerCase() === user.country?.toLowerCase());
          if (found) {
            this.selectedCountry.set(found);
            this.editForm.country().value.set(found.name);
          }
        }
      }
    });
  }

  protected startEditing(): void {
    const user = this.member();
    this.editModel.set({
      displayName: user.displayName || '',
      description: user.description || '',
      country: user.country || ''
    });
    
    this.selectedCountry.set(null);
    this.countryInitialized = false;
    this.isEditing.set(true);
  }

  protected cancelEditing(): void {
    this.isEditing.set(false);
  }

  protected saveProfile(): void {
    const currentFormValues = this.editModel();
    const payload: MemberUpdateDto = {
      displayName: currentFormValues.displayName,
      description: currentFormValues.description,
      country: this.selectedCountry() ? this.selectedCountry()!.code : currentFormValues.country
    };

    this.http.put(`${this.environment.apiUrl()}Members`, payload).subscribe({
      next: () => {
        this.isEditing.set(false);
        this.profileUpdated.emit();
      },
      error: (err) => console.error('Błąd podczas zapisywania profilu:', err.error || err)
    });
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