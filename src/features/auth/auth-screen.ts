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
import { LoginDto } from '../../core/interfaces/api/login-dto';
import { RegisterDto } from '../../core/interfaces/api/register-dto';
import { UserService } from '../../core/services/user-service';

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
})
export class AuthScreen {
  private location = inject(Location);
  private router = inject(Router);
  private env = inject(Environment);
  private userService = inject(UserService);
  
  protected internet = inject(InternetService);
  protected isLoginMode = signal(true);
  protected isSubmitingForm = signal(false);
  protected errorMessage = signal<string | undefined>(undefined);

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

    // don't show when selected
    if (this.registerForm.selectedCountry().value() !== null) return [];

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
    this.errorMessage.set(undefined);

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

  protected async submitForm(): Promise<void> {
    if(!this.canSubmitForm()) return;
    if(this.isSubmitingForm()) return;

    this.errorMessage.set(undefined);
    this.isSubmitingForm.set(true);

    if(this.isLoginMode()) this.logIn();
    else this.register();
  }

  private async logIn(): Promise<void>{
    const loginData: LoginDto = {
      email: this.loginForm.email().value().trim(),
      password: this.loginForm.password().value().trim()
    } 

    this.userService.login(loginData).subscribe({
      next: () => this.handleSuccess(),
      error: (err: HttpErrorResponse) => this.handleError(err)
    })
  }

  private async register(): Promise<void>{
    const registerData: RegisterDto = {
      displayName: this.registerForm.displayName().value().trim(),
      email: this.registerForm.email().value().trim(),
      password: this.registerForm.password().value().trim(),
      country: this.registerForm.selectedCountry().value()?.code ?? null
    }

    this.userService.register(registerData).subscribe({
      next: () => this.handleSuccess(),
      error: (err: HttpErrorResponse) => this.handleError(err)
    });
  }

  private handleSuccess(): void {
    this.isSubmitingForm.set(false);
    this.closeAuth();
  }

  private handleError(error: HttpErrorResponse): void {
    this.isSubmitingForm.set(false);

    //Login error
    if(this.isLoginMode() && error.status === 401 ){
      this.errorMessage.set("Niepoprawne hasło albo email");
      return;
    }
    else if(this.isLoginMode()){
      this.errorMessage.set("Błąd komunikacji z serwerem");
      return;
    }

    //Register error
    if(error.status === 400 && error.error?.errors){
      const backendErrors = error.error?.errors;

      if(backendErrors.Country){
        this.errorMessage.set("Podano zły kraj");
        return;
      }
      else if(backendErrors.identity && Array.isArray(backendErrors.identity)){
        backendErrors.identity.forEach((errString: string) => {
          const msg = errString.toLowerCase();

          if(msg.includes('email') && msg.includes('taken')){
            this.errorMessage.set("Istnieje już konto z takim adresem email");
            return;
          }
          else if(msg.includes('display name') && msg.includes('taken')){
            this.errorMessage.set("Nazwa użytkownika jest zajęta");
            return;
          }

        });
      }
    }
    else{
      this.errorMessage.set("Błąd komunikacji z serwerem");
    }
  }

  protected closeAuth(): void {
    this.location.back();
  }
}
