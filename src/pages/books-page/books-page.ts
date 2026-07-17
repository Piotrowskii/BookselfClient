import { Component } from '@angular/core';
import { IonContent } from '@ionic/angular/standalone';
import { BookListComponent } from '../../features/book-view/book-list/book-list';

@Component({
  selector: 'app-books-page',
  imports: [IonContent, BookListComponent],
  templateUrl: './books-page.html',
  styleUrl: './books-page.css',
})
export class BooksPage {}
