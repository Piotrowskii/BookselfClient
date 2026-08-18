import { Component, input } from '@angular/core';
import { MemberBook } from '../../../../database/entities/member-book.entity';
import { IonCard, IonCardContent, IonIcon } from '@ionic/angular/standalone';
import { DatePipe } from '@angular/common';
import { addIcons } from 'ionicons';
import { calendar, calendarOutline, heart, heartOutline } from 'ionicons/icons';
import { book, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle, } from 'ionicons/icons';
import { IonBadge } from '@ionic/angular/standalone';

@Component({
  selector: 'library-ui-book-card',
  imports: [IonCard, IonCardContent, IonIcon, DatePipe, IonBadge],
  templateUrl: './book-card.html',
  styleUrl: './book-card.css',
})
export class BookCard {
  public book = input.required<MemberBook>();
  public smallVersion = input(false);

  constructor(){
    addIcons({calendar, book, heart, heartOutline, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle, calendarOutline})
  }
}
