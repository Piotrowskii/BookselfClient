import { Component, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { httpResource } from '@angular/common/http';
import { IonContent, IonIcon, IonButton, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { personCircleOutline, logInOutline, wifiOutline, heart, settingsOutline, settings } from 'ionicons/icons';
import { UserService } from '../../core/services/user-service';
import { InternetService } from '../../core/services/internet-service';
import { MemberService } from '../../core/services/member-service';
import { MemberDto } from '../../core/interfaces/api/member-dto';
import { MemberProfileDto } from '../../core/interfaces/api/member-profile-dto';
import { ProfileHeader } from './components/profile-header/profile-header';
import { BookCover } from '../../shared/book-cover/book-cover';
import { SyncIcon } from '../sync/sync-icon/sync-icon';
import { AchievementBadge } from './components/achievement-badge/achievement-badge';
import { AchievementDto } from '../../core/interfaces/api/achievement-dto';

@Component({
  selector: 'app-profile-screen',
  standalone: true,
  imports: [IonContent, IonIcon, IonButton, IonSpinner, ProfileHeader, BookCover, SyncIcon, AchievementBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './profile-screen.html',
})
export class ProfileScreen {
  private router = inject(Router);
  private userService = inject(UserService);
  private memberService = inject(MemberService);

  protected internetService = inject(InternetService);
  protected isOffline = computed(() => !this.internetService.hasInternetConnection());
  protected isLoggedIn = computed(() => this.userService.currentUser() !== null);
  protected currentUserId = computed(() => this.userService.currentUser()?.id);

  protected memberInfo = httpResource<MemberDto>(() => {
    const id = this.currentUserId();
    if (!id || this.isOffline() || !this.isLoggedIn()) return undefined;
    return this.memberService.getMemberUrl(id);
  });

  protected memberDetails = httpResource<MemberProfileDto>(() => {
    const id = this.currentUserId();
    if (!id || this.isOffline() || !this.isLoggedIn()) return undefined;
    return this.memberService.getMemberProfileUrl(id);
  });

  protected sortedAndFilteredAchievements = computed(() => {
    let achievements: AchievementDto[] = [];
    if(this.memberDetails.hasValue()){
      achievements = this.memberDetails.value()?.achievements ?? [];
    }

    const highestByCategory = new Map<number, AchievementDto>();

    for (const achievement of achievements) {
      const category = Math.floor(achievement.type / 100) * 100;

      const current = highestByCategory.get(category);

      if (current === undefined || achievement.type > current.type) {
        highestByCategory.set(category, achievement);
      }
    }

    return [...highestByCategory.values()].sort((a, b) => a.type - b.type);
  });

  constructor() {
    addIcons({ personCircleOutline, logInOutline, wifiOutline, heart, settingsOutline, settings });
  }

  protected navigateToAuth(): void {
    this.router.navigate(['/auth']);
  }

  protected navigateToSettings(): void{
    this.router.navigate(['/home/profile/settings']);
  }
}
