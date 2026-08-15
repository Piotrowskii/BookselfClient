import { Component, inject, resource, signal, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { MemberBookRepository } from '../../../database/repositories/member-book-repository';
import { addIcons } from 'ionicons';
import { AddBookForm } from '../add-book-form/add-book-form';
import { SelectedBookModal } from './selected-book-modal/selected-book-modal';
import { BookPlaceholder } from '../../../shared/book-placeholder/book-placeholder';
import {
  book,
  bookOutline,
  checkmarkCircle,
  removeCircle,
  trash,
  helpCircle,
  heart,
  heartOutline,
  add,
  optionsOutline,
  arrowUpOutline,
  arrowDownOutline,
} from 'ionicons/icons';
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
import { SyncStatus } from '../../../database/entities/enums/sync-status';

export enum SortField {
  AddedAt = 'addedAt',
  UpdatedAt = 'updatedAt',
  IsFavourite = 'isFavourite',
}
export enum SortDirection {
  Asc = 'asc',
  Desc = 'desc',
}
export enum GroupField {
  None = 'none',
  Authors = 'authors',
  BookStatus = 'bookStatus',
  Publisher = 'publisher',
}

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [
    CommonModule,
    ScrollingModule,
    IonSearchbar,
    IonItem,
    IonIcon,
    IonList,
    IonLabel,
    IonButton,
    IonModal,
    IonContent,
    FormsModule,
    IonPopover,
    IonListHeader,
    IonRadioGroup,
    IonRadio,
    IonItemDivider,
    SelectedBookModal,
    IonFab,
    IonFabButton,
    AddBookForm,
    IonThumbnail,
    BookPlaceholder,
    IonBadge,
  ],
  templateUrl: './book-list.html',
  styleUrls: ['./book-list.css'],
})
export class Booklist {
  private readonly bookRepo = inject(MemberBookRepository);
  private readonly isbnBookRepo = inject(IsbnBookRepository);

  protected searchQuery = signal('');
  protected isFormVisible = signal(false);
  protected selectedBook = signal<MemberBook | null>(null);

  protected sortBy = signal<SortField>(SortField.UpdatedAt);
  protected sortDirection = signal<SortDirection>(SortDirection.Desc);
  protected groupBy = signal<GroupField>(GroupField.None);

  protected SortField = SortField;
  protected SortDirection = SortDirection;
  protected GroupField = GroupField;

  // --- 3. COMPUTED & RESOURCES ---
  protected booksResource = resource({
    loader: () => this.bookRepo.getAll(),
  });

  protected filteredBySearch = computed(() => {
    const books = this.booksResource.value() || [];
    const query = this.searchQuery().toLowerCase().trim();
    if (!query) return books;

    return books.filter((b) => {
      const safeTitle = b.title ? b.title.toLowerCase() : '';
      const safeAuthors = b.authors ? b.authors.join(' ').toLowerCase() : '';
      return safeTitle.includes(query) || safeAuthors.includes(query);
    });
  });

  private sortedBooks = computed(() => {
    const books = [...this.filteredBySearch()];
    const field = this.sortBy();
    const dir = this.sortDirection() === SortDirection.Asc ? 1 : -1;

    books.sort((a, b) => {
      let cmp = 0;
      if (field === SortField.IsFavourite) {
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

    if (group === GroupField.None) {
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

  // --- 4. CONSTRUCTOR ---
  constructor() {
    addIcons({
      book,
      bookOutline,
      checkmarkCircle,
      removeCircle,
      trash,
      helpCircle,
      heart,
      heartOutline,
      add,
      optionsOutline,
      arrowUpOutline,
      arrowDownOutline,
    });
  }

  // --- 5. FUNCTIONS ---
  onSearch(event: SearchbarCustomEvent) {
    this.searchQuery.set(event.detail.value ?? '');
  }

  changeSort(field: SortField) {
    if (this.sortBy() === field) {
      this.sortDirection.set(
        this.sortDirection() === SortDirection.Asc ? SortDirection.Desc : SortDirection.Asc,
      );
    } else {
      this.sortBy.set(field);
      this.sortDirection.set(SortDirection.Asc);
    }
  }

  goToBookDetails(book: MemberBook) {
    this.selectedBook.set(book);
  }

  closeBookDetails() {
    this.selectedBook.set(null);
  }

  public async changeBookStatus(newStatus: MemberBookStatus) {
    const book = this.selectedBook();
    if (book) {
      book.bookStatus = newStatus;
      book.updatedAt = new Date();
      book.syncStatus = SyncStatus.Updated;
      await this.bookRepo.save(book);
      this.booksResource.reload();
    }
  }

  public async toggleSelectedBookFavourite() {
    const book = this.selectedBook();
    if (book) {
      book.isFavourite = !book.isFavourite;
      book.updatedAt = new Date();
      book.syncStatus = SyncStatus.Updated;
      await this.bookRepo.save(book);
      this.booksResource.reload();
    }
  }

  private getGroupLabel(book: MemberBook, group: Exclude<GroupField, GroupField.None>): string {
    switch (group) {
      case GroupField.Authors:
        return book.authors?.length ? book.authors.join(', ') : 'Nieznany autor';
      case GroupField.BookStatus:
        return book.bookStatusLabel;
      case GroupField.Publisher:
        return book.isbnBook?.publisher || 'Nieznany wydawca';
      default:
        return 'Inne';
    }
  }

  public async addNewBookToDatabase(bookData: any) {
    try {
      if (bookData.isbn) {
        const existingIsbnBook = await this.isbnBookRepo.findByIsbn(bookData.isbn);

        if (!existingIsbnBook) {
          await this.isbnBookRepo.create({
            isbn: bookData.isbn,
            title: bookData.title,
            authors: bookData.authors,
            description: bookData.description,
            publisher: bookData.publisher,
            yearPublished: bookData.yearPublished,
            language: bookData.language,
            coverUrl: bookData.coverUrl,
          });
        }
      }

      const newEntity = this.bookRepo.create(bookData);
      await this.bookRepo.save(newEntity);

      this.isFormVisible.set(false);
      this.booksResource.reload();
    } catch (error) {
      console.error(error);
    }
  }
}
