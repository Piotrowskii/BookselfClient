import { Component, input, output } from '@angular/core';
import { IonBadge, IonSelect, IonSelectOption, IonButton, IonIcon, SelectCustomEvent } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { book, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle, chevronDownOutline, } from 'ionicons/icons';
import { MemberBook } from '../../database/entities/member-book.entity';
import { MemberBookStatus, getMemberBookStatusColor, getMemberBookStatusIcon, getMemberBookStatusLabel } from '../../database/entities/enums/member-book-status';



@Component({
  imports: [IonBadge, IonSelect, IonSelectOption, IonButton, IonIcon],
  selector: 'shared-book-status-badge',
  styleUrl: './book-status-badge.css',
  templateUrl: './book-status-badge.html',
})
export class BookStatusBadge {
  public book = input.required<MemberBook>();
  public onStatusChange = output<MemberBookStatus>();

  protected MemberBookStatus = MemberBookStatus;
  protected getMemberBookStatusLabel = getMemberBookStatusLabel;

  constructor(){
    addIcons({ book, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle, chevronDownOutline});
  }

  onStatusSelect(event: SelectCustomEvent<MemberBookStatus>){
    const book = this.book();
    const newStatus = event.detail.value;

    this.onStatusChange.emit(newStatus);
  }
}
