import { Component, inject, resource, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MemberBookRepository } from '../../../database/repositories/member-book-repository';
import { addIcons } from 'ionicons';
import { AddBookForm } from '../add-book-form/add-book-form';
import { SelectedBookModal } from '../selected-book-modal/selected-book-modal';
import { book, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle, heart, heartOutline, add, alertCircleOutline, library, search} from 'ionicons/icons';
import { IonSearchbar, IonItem, IonText, IonIcon, IonList, IonThumbnail, IonLabel, IonBadge, SearchbarCustomEvent, IonContent, IonFab, IonFabButton, IonItemDivider, IonSpinner, IonButton } from '@ionic/angular';
import { MemberBook } from '../../../database/entities/member-book.entity';
import { SortDirection, SortField, GroupField } from '../../../enums/book-view/sorting';
import { BookFileringPopover } from '../book-filering-popover/book-filering-popover';
import { UserBar } from '../user-bar/user-bar';
import { BookCover } from '../../../shared/book-cover/book-cover';
import { BooksService } from '../../../core/services/books-service';
import { Router } from '@angular/router';

type GroupedBooks = {
  label: string | undefined;
  books: MemberBook[];
};

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [IonSearchbar, IonSpinner, IonItem, IonIcon, IonList, IonText, IonLabel, IonContent, FormsModule, IonItemDivider, SelectedBookModal, IonFab, IonFabButton, AddBookForm, IonBadge, BookFileringPopover, UserBar, BookCover, IonButton],
  templateUrl: './book-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./book-list.css'],
})
export class Booklist {
  private router = inject(Router);
  protected booksService = inject(BooksService);

  protected searchQuery = signal('');
  protected isFormVisible = signal(false);

  protected selectedBookId = signal<string | null>(null);
  protected selectedBook = computed<MemberBook | null>(() => {
    const bookId = this.selectedBookId();
    if (!bookId || !this.booksService.allMemberBooks.hasValue()) return null;

    const books = this.booksService.allMemberBooks.value() || [];
    return books.find(b => b.id === bookId) || null;
  })

  protected isSelectedBookModalOpen = computed(() => (this.selectedBook() !== null ? true : false));

  protected sortBy = signal<SortField>(SortField.UpdatedAt);
  protected sortDirection = signal<SortDirection>(SortDirection.Desc);
  protected groupBy = signal<GroupField>(GroupField.None);

  protected SortField = SortField;
  protected SortDirection = SortDirection;
  protected GroupField = GroupField;

  protected filteredBooks = computed(() => {
    const books = this.booksService.allMemberBooks.value() || [];
    const query = this.searchQuery().toLowerCase().trim();
    if (!query) return books;

    return books.filter((b) => {
      const safeTitle = b.bookTitle ? b.bookTitle.toLowerCase() : '';
      const safeAuthors = b.bookAuthors ? b.bookAuthors.join(' ').toLowerCase() : '';
      return safeTitle.includes(query) || safeAuthors.includes(query);
    });
  });

  private sortedBooks = computed(() => {
    const books = [...this.filteredBooks()];
    const field = this.sortBy();
    const direction = this.sortDirection() === SortDirection.Asc ? 1 : -1;

    books.sort((a, b) => {
      let cmp = 0;
      if (field === SortField.IsFavourite) {
        cmp = Number(a.favouriteStatus) - Number(b.favouriteStatus);
      } else if (field === SortField.AddedAt) {
        cmp = a.addedAt.getTime() - b.addedAt.getTime();
      } else if (field === SortField.UpdatedAt) {
        cmp = a.updatedAt.getTime() - b.updatedAt.getTime();
      }
      return cmp * direction;
    });

    return books;
  });

  protected groupedBooks = computed<GroupedBooks[]>(() => {
    const books = this.sortedBooks();
    const group = this.groupBy();

    if (books.length === 0) return [];
    if (group === GroupField.None) return [{ label: undefined, books: books }];

    const groupedBooks: Map<string, MemberBook[]> = new Map<string, MemberBook[]>();
    
    for(const book of books){
      const label = this.getGroupLabel(book, group);
      if (!groupedBooks.has(label)) {
        groupedBooks.set(label, [book]);
      } else {
        groupedBooks.get(label)!.push(book);
      }
    }

    return Array.from(groupedBooks.entries()).map(([label, books]) => ({ label, books }));
  });

  constructor(){
    addIcons({bookOutline,alertCircleOutline,heart,add, book, checkmarkCircle, removeCircle, trash, helpCircle, library, search});
  }

  onSearch(event: SearchbarCustomEvent) {
    this.searchQuery.set(event.detail.value ?? '');
  }

  goToBookDetails(book: MemberBook) {
    this.selectedBookId.set(book.id);
  }

  closeBookDetails() {
    this.selectedBookId.set(null);
  }

  onDbChange() {
    this.booksService.allMemberBooks.reload();
  }

  private getGroupLabel(book: MemberBook, group: GroupField): string {
    switch (group) {
      case GroupField.Authors:
        return book.bookAuthors[0] ?? 'Nieznany autor';
      case GroupField.BookStatus:
        return book.bookStatusLabel;
      case GroupField.Publisher:
        return book.isbnBook?.publisher || 'Nieznany wydawca';
      default:
        return 'Inne';
    }
  }

  seeBooksInLibrary(event: Event, book: MemberBook){
    event.stopPropagation();

    this.router.navigate(['home/library'], {
      state: {
        viewCopiesMemberBook: book
      }
    })
  }
}
