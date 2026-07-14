import { computed, effect, inject, Injectable, resource, signal } from '@angular/core';
import { Bookshelf } from '../../database/entities/bookshelf.entity';
import { BookshelfRepository } from '../../database/repositories/bookshelf-repository';

@Injectable({
  providedIn: 'root',
})
export class LibraryService {
  private bookshelfRepository = inject(BookshelfRepository);

  public aviableBookshelves = resource({
    loader: ({params}) => this.bookshelfRepository.getAllIdsAndNames()
  });
  public selectedBookshelf = signal<BookshelfIdAndName | undefined>(undefined)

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
