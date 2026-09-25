import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { Booklist } from '../../features/book-view/book-list/book-list';
import { BooksService } from '../../core/services/books-service';

@Component({
  selector: 'app-books-page',
  imports: [IonContent, Booklist],
  templateUrl: './books-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './books-page.css',
})
export class BooksPage {
  private booksService = inject(BooksService);

  ionViewWillEnter() {
    this.booksService.allMemberBooks.reload();
  }
}
