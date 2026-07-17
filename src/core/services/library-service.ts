import { effect, inject, Injectable, resource, signal } from '@angular/core';
import { BookshelfRepository } from '../../database/repositories/bookshelf-repository';
import { ShelfBook } from '../../database/entities/shelf-book.entity';

@Injectable({
  providedIn: 'root',
})
export class LibraryService {
  private bookshelfRepository = inject(BookshelfRepository);

  public aviableBookshelves = resource({
    loader: ({params}) => this.bookshelfRepository.getAllIdsAndNames()
  });
  public selectedBookshelf = signal<BookshelfIdAndName | undefined>(undefined);
  public selectedBook = signal<ShelfBook | undefined>(undefined);

  constructor(){
    effect(() => {
      const bookshelves = this.aviableBookshelves.value();

      if(bookshelves === undefined || bookshelves.length === 0){
        return;
      }

      if(this.selectedBookshelf() === undefined){
        this.selectedBookshelf.set(bookshelves[0]);
      }
    })
  }
}
