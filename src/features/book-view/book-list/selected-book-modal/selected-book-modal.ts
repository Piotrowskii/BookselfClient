import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonButton,
  IonIcon,
  IonBadge,
  IonList,
  IonItem,
  IonSelect,
  IonSelectOption,
  IonLabel,
  IonText,
} from '@ionic/angular/standalone';
import { MemberBook } from '../../../../database/entities/member-book.entity';
import { MemberBookStatus } from '../../../../database/entities/enums/member-book-status';
import { BookPlaceholder } from '../../../../shared/book-placeholder/book-placeholder';

@Component({
  selector: 'app-selected-book-modal',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonButton,
    IonIcon,
    IonList,
    IonItem,
    IonSelect,
    IonSelectOption,
    IonLabel,
    IonText,
    BookPlaceholder,
  ],
  templateUrl: './selected-book-modal.html',
  styleUrls: ['./selected-book-modal.css'],
})
export class SelectedBookModal {
  @Input({ required: true }) book!: MemberBook;
  @Output() closeModal = new EventEmitter<void>();
  @Output() statusChange = new EventEmitter<MemberBookStatus>();
  @Output() favouriteToggle = new EventEmitter<void>();

  protected MemberBookStatus = MemberBookStatus;

  onClose() {
    this.closeModal.emit();
  }

  onStatusChange(event: any) {
    this.statusChange.emit(event.detail.value);
  }

  onFavouriteToggle() {
    this.favouriteToggle.emit();
  }
}
