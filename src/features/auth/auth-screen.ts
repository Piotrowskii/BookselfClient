import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonItem,
  IonInput,
  IonButton,
  IonText,
  IonIcon,
} from '@ionic/angular/standalone';
import { UserService, LoginDto, RegisterDto } from '../../core/services/user-service';

@Component({
  selector: 'app-auth-screen',
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonItem,
    IonInput,
    IonButton,
    IonText,
    FormsModule,
    IonIcon,
  ],
  templateUrl: './auth-screen.html',
})
export class AuthScreen {
  protected isLoginMode = signal(true);
  protected isLoading = signal(false);
  protected errorMessage = signal('');

  protected email = signal('');
  protected password = signal('');
  protected displayName = signal('');
  protected country = signal('');

  private userService = inject(UserService);
  private router = inject(Router);

  constructor() {
    addIcons({ closeOutline });
  }

  protected toggleMode(): void {
    this.isLoginMode.set(!this.isLoginMode());
    this.errorMessage.set('');
  }

  protected submitForm(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    if (this.isLoginMode()) {
      const loginData: LoginDto = {
        email: this.email(),
        password: this.password(),
      };

      this.userService.login(loginData).subscribe({
        next: () => this.handleSuccess(),
        error: (err: HttpErrorResponse) => this.handleError(err),
      });
    } else {
      const registerData: RegisterDto = {
        displayName: this.displayName(),
        email: this.email(),
        password: this.password(),
        country: this.country() || null,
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
    this.errorMessage.set('Wystąpił błąd podczas autoryzacji. Sprawdź dane i spróbuj ponownie.');
    console.error('Błąd HTTP:', error.message);
  }

  protected closeAuth(): void {
    this.router.navigate(['/home/book-list']);
  }
}
