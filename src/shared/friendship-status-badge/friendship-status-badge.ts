import { Component, computed, input } from '@angular/core';
import { FriendConnectionStatus } from '../../core/enums/api/friend-connection-status';
import { addIcons } from 'ionicons';
import { checkmarkCircleOutline, timeOutline, personOutline } from 'ionicons/icons';
import { IonBadge, IonIcon } from '@ionic/angular';
import { DatePipe } from '@angular/common';

interface BadgeConfig {
  label: string;
  color: string;
  icon: string;
  showDate: boolean;
}

@Component({
  imports: [IonBadge, IonIcon, DatePipe],
  selector: 'shared-friendship-status-badge',
  styleUrl: './friendship-status-badge.css',
  templateUrl: './friendship-status-badge.html',
})
export class FriendshipStatusBadge {
  readonly status = input.required<FriendConnectionStatus>();
  readonly modifiedAt = input<string | null>(null);
  readonly showDate = input<boolean>(true);

  constructor() {
    addIcons({
      checkmarkCircleOutline,
      timeOutline,
      personOutline,
    });
  }

  protected readonly badgeConfig = computed<BadgeConfig | null>(() => {
    const showDate = this.showDate();

    switch (this.status()) {
      case FriendConnectionStatus.Friends:
        return {
          label: 'Znajomi',
          color: 'success',
          icon: 'checkmark-circle-outline',
          showDate,
        };

      case FriendConnectionStatus.PendingSentByMe:
        return {
          label: 'Wysłano zaproszenie',
          color: 'warning',
          icon: 'time-outline',
          showDate,
        };

      case FriendConnectionStatus.PendingReceived:
        return {
          label: 'Oczekuje na akceptację',
          color: 'tertiary',
          icon: 'time-outline',
          showDate,
        };

      case FriendConnectionStatus.Self:
        return {
          label: 'To Ty',
          color: 'medium',
          icon: 'person-outline',
          showDate: false,
        };

      case FriendConnectionStatus.None:
      default:
        return null;
    }
  });
}
