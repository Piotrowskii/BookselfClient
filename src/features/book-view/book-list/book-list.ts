import { Component, inject, resource, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { IonicModule, SearchbarInputEventDetail } from '@ionic/angular';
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
  chevronForwardOutline,
} from 'ionicons/icons';
import { MemberBookStatus } from '../../../database/entities/enums/member-book-status';
import { BookPlaceholder } from '../../../shared/book-placeholder/book-placeholder';
import { IonSearchbarCustomEvent } from '@ionic/core';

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

  searchQuery = signal('');

  filteredBooks = computed(() => {
    const books = this.booksResource.value() || [];
    const query = this.searchQuery().toLowerCase().trim();

    if (!query) return books;

    return books.filter((b) => {
      const safeTitle = b.title ? b.title.toLowerCase() : '';
      const titleMatch = safeTitle.includes(query);

      const safeAuthors = b.authors ? b.authors.join(' ').toLowerCase() : '';
      const authorMatch = safeAuthors.includes(query);

      return titleMatch || authorMatch;
    });
  });

  onSearch(event: any) {
    const value = event.target.value ?? event.detail?.value ?? '';
    this.searchQuery.set(value);
  }

  goToBookDetails(bookId: string | number | undefined) {
    if (!bookId) return;
    console.log('Kliknięto książkę o ID:', bookId);
  }

  constructor() {
    addIcons({
      book,
      bookOutline,
      checkmarkCircle,
      removeCircle,
      trash,
      helpCircle,
      chevronForwardOutline,
    });
  }
}
