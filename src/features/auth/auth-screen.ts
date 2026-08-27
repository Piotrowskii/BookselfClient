import { Component, computed, inject, signal, effect } from '@angular/core';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { checkmarkCircle, closeCircle, closeOutline, ellipseOutline } from 'ionicons/icons';
import { debounce, email, form, FormField, minLength, pattern, required, schema, validate, validateHttp } from '@angular/forms/signals';
import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { IonContent, IonItem, IonInput, IonButton, IonText, IonIcon, IonList, IonLabel, IonInputPasswordToggle, IonCard} from '@ionic/angular/standalone';
import { Environment } from '../../environments/environment.development';
import { CountryDto } from '../../core/interfaces/api/country-dto';
import { Location } from '@angular/common';
import { InternetService } from '../../core/services/internet-service';

export interface LoginModel {
  email: string;
  password: string;
}

export interface RegisterModel {
  email: string;
  password: string;
  confirmPassword: string;
  displayName: string;
  country: string | null;
  selectedCountry: CountryDto | null;
}

@Component({
  selector: 'app-auth-screen',
  imports: [ IonContent, IonItem, IonInput, IonButton, IonText, IonIcon, FormField, IonList, IonLabel, IonInputPasswordToggle],
  templateUrl: './auth-screen.html',
  styleUrl: './auth-screen.css'
})
export class AuthScreen {
  private location = inject(Location);
  private router = inject(Router);
  private env = inject(Environment);
  
  protected internet = inject(InternetService);
  protected isLoginMode = signal(true);
  protected isLoading = signal(false);
  protected errorMessage = signal('');

  private loginModel = signal<LoginModel>({
    email: '',
    password: ''
  })
  private registerModel = signal<RegisterModel>({
    email: '',
    password: '',
    confirmPassword: '',
    displayName: '',
    country: null,
    selectedCountry: null
  })

  protected loginForm = form(this.loginModel, (schemaPath) => {
    email(schemaPath.email, {message: "Podaj poprawny adres e-mail"});
    required(schemaPath.email, {message: "Adres e-mail jest wymagany"});
    required(schemaPath.password, {message: "Hasło jest wymagane"});
  });
  protected registerForm = form(this.registerModel, (schemaPath) => {
    required(schemaPath.email, { message: 'Adres e-mail jest wymagany' });
    email(schemaPath.email, { message: 'Podaj poprawny adres e-mail' });

    required(schemaPath.password, { message: 'Hasło jest wymagane' });
    minLength(schemaPath.password, 8, { message: 'Hasło musi składać się z co najmniej 8 znaków' });
    pattern(schemaPath.password, /(?=.*\d)/, { message: 'Hasło musi zawierać co najmniej jedną cyfrę' });

    validate(schemaPath.confirmPassword, ({value, valueOf}) => {
      const confirmPassword = value();
      const password = valueOf(schemaPath.password);
      
      return password === confirmPassword ? null : {kind: 'mismatch', message: 'Hasła nie są identyczne'};
    });

    required(schemaPath.displayName, {message: "Nazwa użytkownika jest wymagana"});
    debounce(schemaPath.displayName, 1000);
    validateHttp(schemaPath.displayName, {
      request: ({value}) => {
        const displayName = value().trim();
        return `${this.env.apiUrl()}Account/check-username?displayName=${displayName}`;
      },
      onSuccess: (response: boolean) => {
        return response ? null : {kind: 'displayNameTaken', message: 'Nazwa użytkownika jest zajęta'};
      },
      onError: (_) => {
        return {kind: 'displayNameTakenError', message: 'Błąd serwera podczas sprawdzania dostępności nazwy'};
      }
    });

    // Checking for errors in getting countires
    validate(schemaPath.selectedCountry, ({value}) => {
      if (value() !== null) return null;
      if (this.countries.error()) return {kind: 'countriesApiError', message: 'Błąd serwera podczas pobierania listy krajów'};
      return null;
    });
  });

  protected canSubmitForm = computed<boolean>(() => {
    if(this.isLoginMode()){
      return this.loginForm().valid() && this.internet.hasInternetConnection();
    }
    else{
      return this.registerForm().valid() && this.internet.hasInternetConnection();
    }
  })


  protected countries = httpResource<CountryDto[]>(() => {
    if (!this.internet.hasInternetConnection()) return undefined;
    return { url: `${this.env.apiUrl()}Countries`}
  });
  protected detectedCountry = httpResource<CountryDto>(() => {
    if (!this.internet.hasInternetConnection()) return undefined;
    return { url: `${this.env.apiUrl()}Countries/detect`}
  });
  protected filteredCountries = computed(() => {
    if(this.countries.error()) return [];

    const query = this.registerForm.country().value()?.toLowerCase() || '';
    const countries = this.countries.value() || [];

    if (!query) return [];

    if (countries.some((c) => c.name.toLowerCase() === query)) return [];

    return countries.filter((c) => c.name.toLowerCase().includes(query)).slice(0, 4);
  });

  constructor() {
    addIcons({ closeOutline, ellipseOutline, checkmarkCircle, closeCircle });

    this.internet.manuallyRetryConnection();

    effect(() => {
      if(this.detectedCountry.error() || this.countries.error()) return;

      const detected = this.detectedCountry.value();
      const allCountries = this.countries.value();

      if (detected && allCountries && !this.isLoginMode()) {
        const matchedCountry = allCountries.find((c) => c.code === detected.code);

        if (matchedCountry) {
          this.registerForm.country().value.set(matchedCountry.name);
          this.registerForm.selectedCountry().value.set(matchedCountry);
        }
      }
    });
  }

  protected selectAutocompleteCountry(country: CountryDto): void {
    this.registerForm.country().value.set(country.name);
    this.registerForm.selectedCountry().value.set(country);
  }
  
  protected clearCountrySelection(){
    this.registerForm.country().value.set('');
    this.registerForm.selectedCountry().value.set(null);
  }

  protected toggleMode(): void {
    const isLogin = this.isLoginMode();

    if(isLogin){
      this.registerForm().reset();
      this.registerModel.set({
        email: '',
        password: '',
        confirmPassword: '',
        displayName: '',
        country: null,
        selectedCountry: null
      });
    }
    else{
      this.loginForm().reset();
      this.loginModel.set({
        email: '',
        password: ''
      })
    }

    this.isLoginMode.set(!isLogin);
  }

  protected submitForm(): void {
    // if (this.passwordMismatch()) return;

    // const formData = this.authModel();

    // if (this.isLoginMode()) {
    //   if (!formData.email || !formData.password) {
    //     this.errorMessage.set('Wypełnij e-mail i hasło, aby się zalogować.');
    //     return;
    //   }
    // } else {
    //   if (!formData.displayName || !formData.email || !formData.password) {
    //     this.errorMessage.set('Wypełnij wszystkie wymagane pola (nazwa, email, hasło).');
    //     return;
    //   }

    //   if (!this.isPasswordValid()) {
    //     this.errorMessage.set('Twoje hasło nie spełnia wymagań bezpieczeństwa.');
    //     return;
    //   }
    // }

    // if (this.isEmailInvalid()) {
    //   this.errorMessage.set('Popraw błędy w adresie e-mail przed wysłaniem.');
    //   return;
    // }

    // this.isLoading.set(true);
    // this.errorMessage.set('');

    // if (this.isLoginMode()) {
    //   const loginData: LoginDto = {
    //     email: formData.email,
    //     password: formData.password,
    //   };

    //   this.userService.login(loginData).subscribe({
    //     next: () => this.handleSuccess(),
    //     error: (err: HttpErrorResponse) => this.handleError(err),
    //   });
    // } else {
    //   let finalCountryCode = formData.country || null;
    //   if (finalCountryCode) {
    //     const matchedCountry = this.countries
    //       .value()
    //       ?.find((c) => c.name.toLowerCase() === finalCountryCode!.toLowerCase());
    //     if (matchedCountry) {
    //       finalCountryCode = matchedCountry.code;
    //     }
    //   }

    //   const registerData: RegisterDto = {
    //     displayName: formData.displayName,
    //     email: formData.email,
    //     password: formData.password,
    //     country: formData.country || null,
    //   };

    //   this.userService.register(registerData).subscribe({
    //     next: () => this.handleSuccess(),
    //     error: (err: HttpErrorResponse) => this.handleError(err),
    //   });
    // }
  }

  private handleSuccess(): void {
    this.isLoading.set(false);
    this.router.navigate(['/']);
  }

  private handleError(error: HttpErrorResponse): void {
    this.isLoading.set(false);

    let apiError = 'Wystąpił błąd. Sprawdź dane i spróbuj ponownie.';

    if (error.error) {
      if (typeof error.error === 'string') apiError = error.error;
      else if (error.error.errors)
        apiError = error.error.errors[Object.keys(error.error.errors)[0]][0];
      else if (error.error.title) apiError = error.error.title;
      else if (error.error.message) apiError = error.error.message;
    }

    this.errorMessage.set(apiError);
    console.error('Błąd HTTP:', error);
  }

  protected closeAuth(): void {
    this.location.back();
  }
}
