import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core';
import { MemberBook } from '../../../../database/entities/member-book.entity';
import { IonCard, IonCardContent, IonIcon } from '@ionic/angular/standalone';
import { DatePipe } from '@angular/common';
import { addIcons } from 'ionicons';
import { calendar, calendarOutline, heart, heartOutline } from 'ionicons/icons';
import { book, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle, } from 'ionicons/icons';
import { IonBadge } from '@ionic/angular/standalone';
import { BookCover } from '../../../../shared/book-cover/book-cover';
import { FavouriteStatus } from '../../../../database/entities/enums/favourite-status';

@Component({
  selector: 'library-ui-book-card',
  imports: [IonCard, IonCardContent, IonIcon, DatePipe, IonBadge, BookCover],
  templateUrl: './book-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './book-card.css',
})
export class BookCard {
  public book = input.required<MemberBook>();
  public smallVersion = input(false);

  constructor(){
    addIcons({calendar, book, heart, heartOutline, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle, calendarOutline})
  }

  protected favouriteColor = computed(() => {
    switch(this.book().favouriteStatus){
      case FavouriteStatus.None: return 'light';
      case FavouriteStatus.Favourite: return 'danger';
      case FavouriteStatus.SuperFavourite: return 'tertiary';
    }
  });
  protected favouriteIcon = computed(() => {
    switch(this.book().favouriteStatus){
      case FavouriteStatus.None: return 'heart-outline';
      case FavouriteStatus.Favourite: return 'heart';
      case FavouriteStatus.SuperFavourite: return 'heart';
    }
  });
}
