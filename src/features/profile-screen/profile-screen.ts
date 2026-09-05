import { Component, inject, computed } from '@angular/core'; 
import { Router } from '@angular/router'; 
import { httpResource } from '@angular/common/http'; 
import { IonContent, IonIcon, IonButton, IonSpinner } from '@ionic/angular/standalone'; 
import { addIcons } from 'ionicons'; 
import { personCircleOutline, logInOutline, wifiOutline } from 'ionicons/icons'; 
import { UserService } from '../../core/services/user-service'; 
import { InternetService } from '../../core/services/internet-service'; 
import { Environment } from '../../environments/environment.development'; 
import { MemberDto } from '../../core/interfaces/api/member-dto'; 
import { MemberProfileDto } from '../../core/interfaces/api/member-profile-dto'; 
import { ProfileHeader } from './components/profile-header/profile-header';
import { BookCover } from '../../shared/book-cover/book-cover';

@Component({
  selector: 'app-profile-screen',
  standalone: true,
  imports: [IonContent, IonIcon, IonButton, IonSpinner, ProfileHeader, BookCover],
  templateUrl: './profile-screen.html',
})
export class ProfileScreen {
  private router = inject(Router);
  private userService = inject(UserService);
  private internetService = inject(InternetService);
  private environment = inject(Environment);

  constructor() {
    addIcons({ personCircleOutline, logInOutline, wifiOutline });
  }

  protected isOffline = computed(() => !this.internetService.hasInternetConnection());
  protected isLoggedIn = computed(() => !!this.userService.currentUser());
  protected currentUserId = computed(() => this.userService.currentUser()?.id);

  protected memberInfo = httpResource<MemberDto>(() => {
    const id = this.currentUserId();
    if (!id || this.isOffline() || !this.isLoggedIn()) return undefined;
    return `${this.environment.apiUrl()}Members/${id}`;
  });

  protected memberDetails = httpResource<MemberProfileDto>(() => {
    const id = this.currentUserId();
    if (!id || this.isOffline() || !this.isLoggedIn()) return undefined;
    return `${this.environment.apiUrl()}Members/${id}/profile`;
  });

  protected getReadPercentage(): number {
    const details = this.memberDetails.value();
    if (!details || details.totalBooksCount === 0) return 0;
    return Math.round((details.readBooksCount / details.totalBooksCount) * 100);
  }

  protected navigateToAuth(): void {
    this.router.navigate(['/auth']);
  }
}