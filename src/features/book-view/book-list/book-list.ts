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
import { BookPlaceholder } from '../../../shared/book-placeholder/book-placeholder';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, ScrollingModule, IonicModule, BookPlaceholder],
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
}
