import { Component, inject, resource, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { MemberBookRepository } from '../../../database/repositories/member-book-repository';
import { UserService } from '../../../core/services/user-service';
import { addIcons } from 'ionicons';
import {
  book,
  bookOutline,
  checkmarkCircle,
  removeCircle,
  trash,
  helpCircle,
  chevronForwardOutline,
  alertCircleOutline,
  logInOutline,
  logOutOutline,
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
} from '@ionic/angular/standalone';
import { UserPlaceholder } from '../../../shared/user-placeholder/user-placeholder';

@Component({
  selector: 'app-book-list',
  imports: [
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
    UserPlaceholder,
  ],
  templateUrl: './book-list.html',
  styleUrls: ['./book-list.css'],
})
export class BookListComponent {
  private bookRepo = inject(MemberBookRepository);
  private router = inject(Router);
  private userService = inject(UserService);

  private searchQuery = signal('');

  protected currentUser = this.userService.currentUser;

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
      logInOutline,
      logOutOutline,
    });
  }

  protected onSearch(event: SearchbarCustomEvent) {
    this.searchQuery.set(event.detail.value ?? '');
  }

  protected goToBookDetails(bookId: string) {
    if (!bookId) return;
    console.log('Kliknięto książkę o ID:', bookId);
  }

  protected goToAuth() {
    this.router.navigate(['/auth']);
  }

  protected logout() {
    this.userService.logout();
  }
}
