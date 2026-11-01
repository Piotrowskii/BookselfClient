
import { Component, computed, input, signal } from '@angular/core';
import { NgClass } from '@angular/common';
import { IonContent, IonIcon, IonPopover } from '@ionic/angular';
import { AchievementType, getAchievementName } from '../../../../core/enums/api/achievement-type';
import { addIcons } from 'ionicons';
import { bookOutline, calendarOutline, heartOutline, peopleOutline, personCircleOutline, pencilOutline, fingerPrintOutline, checkmarkDoneCircleOutline, libraryOutline, removeCircleOutline} from 'ionicons/icons';
import { DatePipe } from '@angular/common';

interface AchievementStyle {
  background: string;
  color: string;
  border: string;
  shape: string;
  icon: string;
  glow: string;
}

@Component({
  imports: [IonIcon, NgClass, DatePipe, IonPopover, IonContent],
  selector: 'app-achievement-badge',
  styleUrl: './achievement-badge.css',
  templateUrl: './achievement-badge.html',
})
export class AchievementBadge {
  public achievement = input.required<AchievementType>();
  public achievedAt = input.required<Date | string>();

  public isPopoverOpen = signal(false);

  presentPopover(popover: IonPopover, e: Event) {
    popover.event = e;
    this.isPopoverOpen.set(true);
  }

  protected achievementName = computed(() =>
    getAchievementName(this.achievement())
  );

  protected readonly levels: AchievementStyle[] = [
    this.level('from-white to-slate-200', 'text-slate-600', 'border-slate-300', 'shadow-slate-300/30'),
    this.level('from-slate-200 to-slate-400', 'text-slate-800', 'border-white/70', 'shadow-slate-400/30'),
    this.level('from-stone-300 to-stone-500', 'text-white', 'border-stone-200', 'shadow-stone-400/30'),
    this.level('from-orange-200 to-amber-700', 'text-amber-950', 'border-orange-100', 'shadow-amber-700/30'),
    this.level('from-amber-500 to-orange-800', 'text-white', 'border-amber-300', 'shadow-orange-600/35'),
    this.level('from-teal-300 to-emerald-600', 'text-white', 'border-teal-100', 'shadow-emerald-500/40'),
    this.level('from-emerald-400 to-green-800', 'text-white', 'border-emerald-200', 'shadow-emerald-500/45'),
    this.level('from-sky-400 to-blue-600', 'text-white', 'border-sky-200', 'shadow-blue-500/45'),
    this.level('from-blue-500 to-indigo-800', 'text-white', 'border-blue-300', 'shadow-indigo-500/50'),
    this.level('from-violet-400 to-purple-800', 'text-white', 'border-violet-200', 'shadow-purple-500/50'),
    this.level('from-fuchsia-400 to-purple-900', 'text-white', 'border-fuchsia-200', 'shadow-fuchsia-500/55'),
    this.level('from-rose-400 to-red-700', 'text-white', 'border-rose-200', 'shadow-rose-500/55'),
    this.level('from-red-500 via-rose-600 to-red-950', 'text-white', 'border-red-300', 'shadow-red-600/60'),
    this.level('from-yellow-200 via-amber-400 to-amber-600', 'text-amber-950', 'border-yellow-100', 'shadow-amber-400/65'),
    this.level('from-cyan-300 via-indigo-500 to-fuchsia-600', 'text-white', 'border-cyan-100', 'shadow-fuchsia-500/70'),
  ];

  private readonly categories: Record<number, {icon: string;shape: string;}> = {
    // Books read
    0: { icon: 'book-outline', shape: 'rounded-full' },
    // Account age
    100: { icon: 'calendar-outline', shape: 'rounded-2xl' },
    // Favourites
    200: { icon: 'heart-outline', shape: 'rounded-[30%]' },
    // Abandoned books
    300: { icon: 'remove-circle-outline', shape: 'rounded-xl' },
    // Collection
    400: { icon: 'library-outline', shape: 'rounded-[25%]' },
    // Friends
    500: { icon: 'people-outline', shape: 'rounded-full' },
    // Profile
    600: { icon: 'person-circle-outline', shape: 'rounded-2xl' },
    // Different authors
    700: { icon: 'pencil-outline', shape: 'rounded-[30%]' },
    // Same author
    800: { icon: 'finger-print-outline', shape: 'rounded-full' },
    // No unread books
    900: { icon: 'checkmark-done-circle-outline', shape: 'rounded-xl' },
  };

  public style = computed(() => {
    const achievement = this.achievement();
    const category = Math.floor(achievement / 100) * 100;

    const categoryStyle = this.categories[category] ?? {
      icon: 'book-outline',
      shape: 'rounded-xl',
    };

    const levelIndex = this.getLevel(achievement);

    return {
      ...this.levels[levelIndex],
      ...categoryStyle,
    };
  });

  private getLevel(achievement: AchievementType): number {
    const category = Math.floor(achievement / 100) * 100;

    const categoryAchievements: Record<number, AchievementType[]> = {
      0: [
        AchievementType.Read1,
        AchievementType.Read10,
        AchievementType.Read50,
        AchievementType.Read100,
        AchievementType.Read200,
        AchievementType.Read300,
        AchievementType.Read500,
        AchievementType.Read1000,
      ],
      100: [
        AchievementType.Account1Year,
        AchievementType.Account2Years,
        AchievementType.Account3Years,
        AchievementType.Account4Years,
        AchievementType.Account5Years,
      ],
      200: [
        AchievementType.Favourites1,
        AchievementType.Favourites10,
        AchievementType.Favourites25,
        AchievementType.Favourites50,
      ],
      300: [
        AchievementType.Abandoned1,
        AchievementType.Abandoned5,
        AchievementType.Abandoned10,
        AchievementType.Abandoned25,
      ],
      400: [
        AchievementType.Collection10,
        AchievementType.Collection50,
        AchievementType.Collection100,
        AchievementType.Collection250,
        AchievementType.Collection500,
        AchievementType.Collection1000,
      ],
      500: [
        AchievementType.Friends1,
        AchievementType.Friends5,
        AchievementType.Friends10,
        AchievementType.Friends25,
      ],
      600: [AchievementType.ProfileCompleted],
      700: [
        AchievementType.Authors10,
        AchievementType.Authors25,
        AchievementType.Authors50,
        AchievementType.Authors100,
      ],
      800: [
        AchievementType.SameAuthor3,
        AchievementType.SameAuthor5,
        AchievementType.SameAuthor10,
        AchievementType.SameAuthor20,
      ],
      900: [AchievementType.NoUnreadBooks],
    };

    const achievements = categoryAchievements[category];

    if (!achievements) return 0;

    const position = achievements.indexOf(achievement);

    if (position === -1) return 0;

    // return position;
    return Math.round((position / Math.max(achievements.length - 1, 1)) *  (this.levels.length - 1));
  }

  private level(background: string, color: string, border: string, glow: string): AchievementStyle {
    return { background, color, border, glow, shape: '', icon: ''};
  }

  constructor() {
    addIcons({bookOutline, calendarOutline, heartOutline, removeCircleOutline, libraryOutline, peopleOutline, personCircleOutline, pencilOutline, fingerPrintOutline, checkmarkDoneCircleOutline});
  }
}
