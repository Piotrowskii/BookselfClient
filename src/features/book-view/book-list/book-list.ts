import { Component, inject, resource, signal, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { MemberBookRepository } from '../../../database/repositories/member-book-repository';
import { addIcons } from 'ionicons';
import { AddBookForm } from '../add-book-form/add-book-form';
import {
  book,
  bookOutline,
  checkmarkCircle,
  removeCircle,
  trash,
  helpCircle,
  chevronForwardOutline,
  alertCircleOutline,
  add,
  optionsOutline,
  arrowUpOutline,
  arrowDownOutline,
  heart,
  heartOutline,
  closeOutline,
} from 'ionicons/icons';
import { BookPlaceholder } from '../../../shared/book-placeholder/book-placeholder';
import {
  IonSearchbar,
  IonItem,
  IonIcon,
  IonList,
  IonThumbnail,
  IonSpinner,
  IonLabel,
  IonButton,
  IonBadge,
  SearchbarCustomEvent,
  IonHeader,
  IonToolbar,
  IonContent,
  IonFab,
  IonFabButton,
  IonModal,
  IonTitle,
  IonButtons,
  IonSelect,
  IonSelectOption,
  IonPopover,
  IonListHeader,
  IonRadioGroup,
  IonRadio,
  IonItemDivider,
} from '@ionic/angular/standalone';
import { IsbnBookRepository } from '../../../database/repositories/isbn-book-repository';
import { MemberBook } from '../../../database/entities/member-book.entity';
import { MemberBookStatus } from '../../../database/entities/enums/member-book-status';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [
    CommonModule,
    ScrollingModule,
    BookPlaceholder,
    IonSearchbar,
    IonItem,
    IonIcon,
    IonList,
    IonThumbnail,
    IonSpinner,
    IonLabel,
    IonButton,
    IonBadge,
    IonFab,
    IonFabButton,
    AddBookForm,
    IonModal,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonContent,
    DatePipe,
    IonSelect,
    IonSelectOption,
    FormsModule,
    IonPopover,
    IonListHeader,
    IonRadioGroup,
    IonRadio,
    IonItemDivider,
  ],
  templateUrl: './book-list.html',
  styleUrls: ['./book-list.css'],
})
export class Booklist {
  private readonly bookRepo = inject(MemberBookRepository);
  private readonly isbnBookRepo = inject(IsbnBookRepository);

  private searchQuery = signal('');
  isFormVisible = signal(false);

  protected selectedBook = signal<MemberBook | null>(null);

  protected sortBy = signal<'addedAt' | 'updatedAt' | 'isFavourite'>('updatedAt');
  protected sortDirection = signal<'asc' | 'desc'>('desc');
  protected groupBy = signal<'none' | 'authors' | 'bookStatus' | 'publisher'>('none');

  protected booksResource = resource({
    loader: () => this.bookRepo.getAll(),
  });

  protected filteredBySearch = computed(() => {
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

  private sortedBooks = computed(() => {
    const books = [...this.filteredBySearch()];
    const field = this.sortBy();
    const dir = this.sortDirection() === 'asc' ? 1 : -1;

    books.sort((a, b) => {
      let cmp = 0;
      if (field === 'isFavourite') {
        cmp = Number(a.isFavourite) - Number(b.isFavourite);
      } else {
        cmp =
          new Date(a[field] as unknown as string).getTime() -
          new Date(b[field] as unknown as string).getTime();
      }
      return cmp * dir;
    });

    return books;
  });

  protected groupedItems = computed(() => {
    const books = this.sortedBooks();
    const group = this.groupBy();

    if (group === 'none') {
      return books.map((book) => ({ type: 'book' as const, book }));
    }

    const groups = new Map<string, MemberBook[]>();
    for (const book of books) {
      const label = this.getGroupLabel(book, group);
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label)!.push(book);
    }

    const result: Array<{ type: 'header'; label: string } | { type: 'book'; book: MemberBook }> =
      [];
    for (const [label, groupBooks] of groups) {
      result.push({ type: 'header', label });
      for (const book of groupBooks) {
        result.push({ type: 'book', book });
      }
    }
    return result;
  });

  constructor() {
    addIcons({
      book,
      bookOutline,
      checkmarkCircle,
      removeCircle,
      trash,
      helpCircle,
      chevronForwardOutline,
      alertCircleOutline,
      add,
      optionsOutline,
      arrowUpOutline,
      arrowDownOutline,
      heart,
      heartOutline,
      closeOutline,
    });
  }

  onSearch(event: SearchbarCustomEvent) {
    this.searchQuery.set(event.detail.value ?? '');
  }

  toggleSortDirection() {
    this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
  }

  goToBookDetails(book: MemberBook) {
    this.selectedBook.set(book);
  }

  closeBookDetails() {
    this.selectedBook.set(null);
  }

  async changeBookStatus(book: MemberBook, newStatus: MemberBookStatus | number) {
    await this.bookRepo.updateStatus(book.id, newStatus as MemberBookStatus);
    const updated = await this.bookRepo.findById(book.id);
    this.selectedBook.set(updated);
    this.booksResource.reload();
  }

  async toggleFavourite(book: MemberBook) {
    await this.bookRepo.toggleFavourite(book.id, !book.isFavourite);
    const updated = await this.bookRepo.findById(book.id);
    this.selectedBook.set(updated);
    this.booksResource.reload();
  }

  private getGroupLabel(book: MemberBook, group: 'authors' | 'bookStatus' | 'publisher'): string {
    switch (group) {
      case 'authors':
        return book.authors?.length ? book.authors.join(', ') : 'Nieznany autor';
      case 'bookStatus':
        return book.bookStatusLabel;
      case 'publisher':
        return book.isbnBook?.publisher || 'Nieznany wydawca';
    }
  }

  public async addNewBookToDatabase(bookData: {
    title: string;
    authors: string[];
    isbn: string | null;
    bookStatus?: MemberBookStatus;
  }) {
    try {
      if (bookData.isbn) {
        const existingIsbnBook = await this.isbnBookRepo.findByIsbn(bookData.isbn);

        if (!existingIsbnBook) {
          await this.isbnBookRepo.create({
            isbn: bookData.isbn,
            title: (bookData as any).title,
            // reszta pól z ISBN — do tego wrócimy w punkcie 12, gdy przerobimy add-book-form
          });
        }
      }

      await this.bookRepo.save(bookData);

      this.isFormVisible.set(false);
      this.booksResource.reload();
    } catch (error) {
      console.error('Wystąpił błąd podczas zapisywania do bazy danych:', error);
    }
  }
}
