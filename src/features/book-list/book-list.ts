import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { IonicModule } from '@ionic/angular';
import { MemberBookRepository } from '../../database/repositories/member-book-repository';
import { MemberBook } from '../../database/entities/member-book.entity';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, ScrollingModule, IonicModule],
  templateUrl: './book-list.component.html',
  styleUrls: ['./book-list.component.css'],
})
export class BookListComponent implements OnInit {
  private bookRepo = inject(MemberBookRepository);

  books = signal<MemberBook[]>([]);
  isLoading = signal<boolean>(true);

  async ngOnInit() {
    try {
      const data = await this.bookRepo.getAll();
      this.books.set(data);
    } catch (error) {
      console.error('Error while loading the book list:', error);
    } finally {
      this.isLoading.set(false);
    }
  }
}
