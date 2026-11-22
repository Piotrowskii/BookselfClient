import { Component, inject, computed, input, ChangeDetectionStrategy, effect, signal, linkedSignal } from '@angular/core';
import { Router } from '@angular/router';
import { httpResource } from '@angular/common/http';
import { IonContent, IonIcon, IonButton, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { personCircleOutline, logInOutline, wifiOutline, heart, settingsOutline, settings, lockClosedOutline } from 'ionicons/icons';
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
import { ProfileVisibility } from '../../core/enums/api/profile-visibility';
import { FriendConnectionStatus } from '../../core/enums/api/friend-connection-status';

@Component({
  selector: 'app-profile-screen',
  standalone: true,
  imports: [IonContent, IonIcon, IonButton, IonSpinner, ProfileHeader, BookCover, SyncIcon, AchievementBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './profile-screen.html',
})
export class ProfileScreen {
  // Odbieramy ID z ProfilePage
  public userId = input<string | null | undefined>(null);
  public navigationFriendshipStatus = input<FriendConnectionStatus | null>(null);

  private router = inject(Router);
  private userService = inject(UserService);
  private memberService = inject(MemberService);

  protected friendshipStatusOverride = linkedSignal<FriendConnectionStatus | null>(() => {
    this.userId();
    return this.navigationFriendshipStatus();
  });

  protected internetService = inject(InternetService);
  protected isOffline = computed(() => !this.internetService.hasInternetConnection());
  protected isLoggedIn = computed(() => this.userService.currentUser() !== null);
  protected currentUserId = computed(() => this.userService.currentUser()?.id);

  // Docelowe ID profilu: przekazane z URL lub zalogowanego użytkownika
  protected targetUserId = computed(() => this.userId() || this.currentUserId());

  // Czy to nasz własny profil?
  protected isOwnProfile = computed(() => {
    const target = this.targetUserId();
    const current = this.currentUserId();
    return !target || target === current;
  });

  protected memberInfo = httpResource<MemberDto>(() => {
    const id = this.targetUserId();
    if (!id || this.isOffline() || !this.isLoggedIn()) return undefined;
    return this.memberService.getMemberUrl(id);
  });

  protected shouldLoadMemberProfile = computed(() => {
    if (this.isOwnProfile()) return true;
    if (!this.memberInfo.hasValue()) return false;

    const visibility = this.memberInfo.value()?.preferences?.profileVisibility;
    return visibility !== ProfileVisibility.CantViewLibraryAndProfileInfo;
  });

  protected memberDetails = httpResource<MemberProfileDto>(() => {
    const id = this.targetUserId();
    if (!id || this.isOffline() || !this.isLoggedIn() || !this.shouldLoadMemberProfile()) return undefined;
    return this.memberService.getMemberProfileUrl(id);
  });

  protected effectiveFriendshipStatus = computed<FriendConnectionStatus | undefined>(() => {
    return this.navigationFriendshipStatus() ?? this.memberDetails.value()?.friendshipStatus; 
  })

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
    addIcons({ personCircleOutline, logInOutline, wifiOutline, heart, settingsOutline, settings, lockClosedOutline });
  }

  protected onFriendshipStatusChanged(newStatus: FriendConnectionStatus): void {
    this.friendshipStatusOverride.set(newStatus);
    
    if (this.shouldLoadMemberProfile()) {
      this.memberDetails.reload();
    }
  }

  protected navigateToAuth(): void {
    this.router.navigate(['/auth']);
  }

  protected navigateToSettings(): void{
    this.router.navigate(['/home/profile/settings']);
  }
}
