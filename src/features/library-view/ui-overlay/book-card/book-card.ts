import { Component, input } from '@angular/core';
import { MemberBook } from '../../../../database/entities/member-book.entity';
import { IonCard, IonCardContent, IonChip, IonIcon, IonButton } from '@ionic/angular/standalone';
import { DatePipe, UpperCasePipe } from '@angular/common';
import { addIcons } from 'ionicons';
import { calendar, heart, heartOutline } from 'ionicons/icons';
import { book, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle, } from 'ionicons/icons';

@Component({
  selector: 'library-ui-book-card',
  imports: [IonCard, IonCardContent, IonChip, IonIcon, DatePipe, UpperCasePipe, IonButton],
  templateUrl: './book-card.html',
  styleUrl: './book-card.css',
})
export class BookCard {
  public book = input.required<MemberBook>();

  constructor(){
    addIcons({calendar, book, heart, heartOutline, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle})
  }
}
