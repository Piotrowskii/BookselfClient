import { Component, inject, resource } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { IonicModule } from '@ionic/angular';
import { MemberBookRepository } from '../../../database/repositories/member-book-repository';
import { MemberBook } from '../../../database/entities/member-book.entity';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, ScrollingModule, IonicModule],
  templateUrl: './book-list.html',
  styleUrls: ['./book-list.css'],
})
export class BookListComponent {
  private bookRepo = inject(MemberBookRepository);

  booksResource = resource({
    loader: () => this.bookRepo.getAll(),
  });
}
