import { Component } from '@angular/core';
import { IonContent } from '@ionic/angular/standalone';
import { Booklist } from '../../features/book-view/book-list/book-list';

@Component({
  selector: 'app-books-page',
  imports: [IonContent, Booklist],
  templateUrl: './books-page.html',
  styleUrl: './books-page.css',
})
export class BooksPage {}
