import { Component, inject, resource } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { IonicModule } from '@ionic/angular';
import { MemberBookRepository } from '../../../database/repositories/member-book-repository';
import { MemberBook } from '../../../database/entities/member-book.entity';
import { addIcons } from 'ionicons';
import {
  book,
  bookOutline,
  checkmarkCircle,
  removeCircle,
  trash,
  helpCircle,
} from 'ionicons/icons';
import { MemberBookStatus } from '../../../database/entities/enums/member-book-status';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, ScrollingModule, IonicModule],
  templateUrl: './book-list.html',
  styleUrls: ['./book-list.css'],
})
export class BookListComponent {
  private bookRepo = inject(MemberBookRepository);

  booksResource = resource({
    loader: () => this.bookRepo.getAll(),
  });

  constructor() {
    addIcons({ book, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle });
  }

  getBookStatusIcon(status: MemberBookStatus): string {
    switch (status) {
      case MemberBookStatus.Unread:
        return 'book-outline';
      case MemberBookStatus.Reading:
        return 'book';
      case MemberBookStatus.Read:
        return 'checkmark-circle';
      case MemberBookStatus.Abandoned:
        return 'remove-circle';
      case MemberBookStatus.Removed:
        return 'trash';
      default:
        return 'help-circle';
    }
  }

  getBookStatusLabel(status: MemberBookStatus): string {
    switch (status) {
      case MemberBookStatus.Unread:
        return 'Nieprzeczytana';
      case MemberBookStatus.Read:
        return 'Przeczytana';
      case MemberBookStatus.Reading:
        return 'Czytana';
      case MemberBookStatus.Abandoned:
        return 'Porzucona';
      case MemberBookStatus.Removed:
        return 'Usunięta';
      default:
        return 'Nieznany';
    }
  }
}
