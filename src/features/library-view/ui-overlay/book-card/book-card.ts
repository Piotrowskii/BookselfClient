import { Component, computed, input, ChangeDetectionStrategy, inject, output } from '@angular/core';
import { MemberBook } from '../../../../database/entities/member-book.entity';
import { IonCard, IonCardContent, IonIcon, IonButton, IonSelect, IonSelectOption, SelectCustomEvent } from '@ionic/angular';
import { DatePipe } from '@angular/common';
import { addIcons } from 'ionicons';
import { calendar, calendarOutline, chevronDownOutline, heart, heartOutline } from 'ionicons/icons';
import { book, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle, } from 'ionicons/icons';
import { IonBadge } from '@ionic/angular';
import { BookCover } from '../../../../shared/book-cover/book-cover';
import { FavouriteStatus } from '../../../../database/entities/enums/favourite-status';
import { MemberBookRepository } from '../../../../database/repositories/member-book-repository';
import { MemberBookStatus } from '../../../../database/entities/enums/member-book-status';
import { BookStatusBadge } from '../../../../shared/book-status-badge/book-status-badge';

@Component({
  selector: 'library-ui-book-card',
  imports: [IonCard, IonCardContent, IonIcon, DatePipe, BookCover, IonButton, BookStatusBadge],
  templateUrl: './book-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './book-card.css',
})
export class BookCard {
  public book = input.required<MemberBook>();
  public smallVersion = input(false);
  public onDbChange = output<void>();

  private memberBookRepo = inject(MemberBookRepository);

  constructor(){
    addIcons({calendar, book, heart, heartOutline, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle, calendarOutline})
  }

  protected favouriteColor = computed(() => {
    switch(this.book().favouriteStatus){
      case FavouriteStatus.None: return 'light';
      case FavouriteStatus.Favourite: return 'favourite';
      case FavouriteStatus.SuperFavourite: return 'super-favourite';
    }
  });
  protected favouriteIcon = computed(() => {
    switch(this.book().favouriteStatus){
      case FavouriteStatus.None: return 'heart-outline';
      case FavouriteStatus.Favourite: return 'heart';
      case FavouriteStatus.SuperFavourite: return 'heart';
    }
  });

  async changeBookFavouriteStatus(){
    const book = this.book();
    const newFavourite = (() => {
      switch(book.favouriteStatus){
        case FavouriteStatus.None: return FavouriteStatus.Favourite;
        case FavouriteStatus.Favourite: return FavouriteStatus.SuperFavourite;
        case FavouriteStatus.SuperFavourite: return FavouriteStatus.None;
      }
    })();

    book.favouriteStatus = newFavourite;
    await this.memberBookRepo.save(book);
    this.onDbChange.emit();
  }

  async onStatusChange(newStatus: MemberBookStatus) {
    const book = this.book();

    book.bookStatus = newStatus;
    await this.memberBookRepo.save(book);
    this.onDbChange.emit();
  }
}
