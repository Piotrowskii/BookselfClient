import { Component, computed, inject, signal, effect, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';
import { form, FormField } from '@angular/forms/signals';
import { HttpErrorResponse } from '@angular/common/http';
import {
  IonContent,
  IonItem,
  IonInput,
  IonButton,
  IonText,
  IonIcon,
  IonList,
  IonLabel,
} from '@ionic/angular/standalone';
import { UserService, LoginDto, RegisterDto } from '../../core/services/user-service';
import { LocationService } from '../../core/services/location-service';

export interface AuthData {
  email: string;
  password: string;
  confirmPassword: string;
  displayName: string;
  country: string;
}

@Component({
  selector: 'app-auth-screen',
  imports: [
    IonContent,
    IonItem,
    IonInput,
    IonButton,
    IonText,
    IonIcon,
    FormField,
    IonList,
    IonLabel,
  ],
  templateUrl: './auth-screen.html',
})
export class AuthScreen {
  protected isLoginMode = signal(true);
  protected isLoading = signal(false);
  protected errorMessage = signal('');

  protected authModel = signal<AuthData>({
    email: '',
    password: '',
    confirmPassword: '',
    displayName: '',
    country: '',
  });

  protected authForm = form(this.authModel);

  protected locationService = inject(LocationService);
  private userService = inject(UserService);
  private router = inject(Router);

  protected searchQuery = signal('');

  protected passwordMismatch = computed(() => {
    if (this.isLoginMode()) return false;
    return this.authModel().password !== this.authModel().confirmPassword;
  });

  protected passwordRules = computed(() => {
    const pass = this.authModel().password;
    return {
      minLength: pass.length >= 6,
      hasUpper: /[A-Z]/.test(pass),
      hasLower: /[a-z]/.test(pass),
      hasNumber: /[0-9]/.test(pass),
      hasSpecial: /[^A-Za-z0-9]/.test(pass),
    };
  });

  protected isPasswordValid = computed(() => {
    if (this.isLoginMode()) return true;
    const rules = this.passwordRules();
    return (
      rules.minLength && rules.hasUpper && rules.hasLower && rules.hasNumber && rules.hasSpecial
    );
  });

  protected isEmailInvalid = computed(() => {
    const email = this.authModel().email;
    if (!email) return false;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return !emailRegex.test(email);
  });

  protected filteredCountries = computed(() => {
    const query = this.authModel().country?.toLowerCase() || '';
    const countries = this.locationService.countries.value() || [];

    if (!query) return [];

    if (countries.some((c) => c.name.toLowerCase() === query)) return [];

    return countries.filter((c) => c.name.toLowerCase().includes(query)).slice(0, 4);
  });

  protected selectAutocompleteCountry(name: string): void {
    this.authModel.update((model) => ({ ...model, country: name }));
  }

  constructor() {
    addIcons({ closeOutline });

    // Efekt do automatycznego wykrywania kraju na starcie
    effect(() => {
      const detected = this.locationService.detectedCountry.value();
      const countriesList = this.locationService.countries.value();
      const isLogin = this.isLoginMode();

      const currentCountry = untracked(() => this.authModel().country);

      if (detected && countriesList && !isLogin && !currentCountry) {
        const fullCountry = countriesList.find(
          (c) => c.code.toUpperCase() === detected.code.toUpperCase(),
        );

        if (fullCountry) {
          this.authModel.update((model) => ({ ...model, country: fullCountry.name }));
        }
      }
    });
  }

  protected toggleMode(): void {
    this.isLoginMode.set(!this.isLoginMode());
    this.errorMessage.set('');

    this.authModel.set({
      email: '',
      password: '',
      confirmPassword: '',
      displayName: '',
      country: '',
    });
  }

  protected submitForm(): void {
    if (this.passwordMismatch()) return;

    const formData = this.authModel();

    if (this.isLoginMode()) {
      if (!formData.email || !formData.password) {
        this.errorMessage.set('Wypełnij e-mail i hasło, aby się zalogować.');
        return;
      }
    } else {
      if (!formData.displayName || !formData.email || !formData.password) {
        this.errorMessage.set('Wypełnij wszystkie wymagane pola (nazwa, email, hasło).');
        return;
      }

      if (!this.isPasswordValid()) {
        this.errorMessage.set('Twoje hasło nie spełnia wymagań bezpieczeństwa.');
        return;
      }
    }

    if (this.isEmailInvalid()) {
      this.errorMessage.set('Popraw błędy w adresie e-mail przed wysłaniem.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    if (this.isLoginMode()) {
      const loginData: LoginDto = {
        email: formData.email,
        password: formData.password,
      };

      this.userService.login(loginData).subscribe({
        next: () => this.handleSuccess(),
        error: (err: HttpErrorResponse) => this.handleError(err),
      });
    } else {
      let finalCountryCode = formData.country || null;
      if (finalCountryCode) {
        const matchedCountry = this.locationService.countries
          .value()
          ?.find((c) => c.name.toLowerCase() === finalCountryCode!.toLowerCase());
        if (matchedCountry) {
          finalCountryCode = matchedCountry.code;
        }
      }

      const registerData: RegisterDto = {
        displayName: formData.displayName,
        email: formData.email,
        password: formData.password,
        country: formData.country || null,
      };

      this.userService.register(registerData).subscribe({
        next: () => this.handleSuccess(),
        error: (err: HttpErrorResponse) => this.handleError(err),
      });
    }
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
    this.isLoginMode.set(true);
    this.errorMessage.set('');

    this.authModel.set({
      email: '',
      password: '',
      confirmPassword: '',
      displayName: '',
      country: '',
    });

    this.router.navigate(['/home/book-list']);
  }
}
