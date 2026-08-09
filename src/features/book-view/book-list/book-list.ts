import { Component, inject, resource, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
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
} from '@ionic/angular/standalone';
import { IsbnBookRepository } from '../../../database/repositories/isbn-book-repository';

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
  ],
  templateUrl: './book-list.html',
  styleUrls: ['./book-list.css'],
})
export class Booklist {
  private readonly bookRepo = inject(MemberBookRepository);
  private readonly isbnBookRepo = inject(IsbnBookRepository);
  private searchQuery = signal('');
  isFormVisible = signal(false);

  protected booksResource = resource({
    loader: () => this.bookRepo.getAll(),
  });

  protected filteredBooks = computed(() => {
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
    });
  }

  onSearch(event: SearchbarCustomEvent) {
    this.searchQuery.set(event.detail.value ?? '');
  }

  goToBookDetails(bookId: string) {
    if (!bookId) return;
    console.log('Kliknięto książkę o ID:', bookId);
  }

  public async addNewBookToDatabase(bookData: any) {
    try {
      // Najpierw upewnij się, że wspólny wpis IsbnBook istnieje
      await this.isbnBookRepo.findOrCreate({
        isbn: bookData.isbn,
        title: bookData.title,
        authors: bookData.authors,
        description: bookData.description,
        publisher: bookData.publisher,
        yearPublished: bookData.yearPublished,
        language: bookData.language,
        coverUrl: bookData.coverUrl,
      });

      // Dopiero teraz zapisz MemberBook, który się do niego odwołuje
      await this.bookRepo.save(bookData);

      this.isFormVisible.set(false);
      this.booksResource.reload();
    } catch (error) {
      console.error('Wystąpił błąd podczas zapisywania do bazy danych:', error);
    }
  }
}
