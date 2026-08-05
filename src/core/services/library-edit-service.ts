import { computed, effect, inject, Injectable, resource, signal } from '@angular/core';
import { LibraryService } from './library-service';
import { Bookshelf } from '../../database/entities/bookshelf.entity';
import { LibraryEditMode } from '../../enums/library/library-edit-mode';
import { BookshelfRepository } from '../../database/repositories/bookshelf-repository';
import { ShelfBook } from '../../database/entities/shelf-book.entity';

@Injectable({
  providedIn: 'root',
})
export class LibraryEditService {
  public editMode = signal(LibraryEditMode.Edit);
  public activeBookshelf = resource({
    params: () => {
      const selected = this.libraryService.selectedBookshelfId();
      return selected ? {idAndName: selected} : undefined;
    },
    loader: ({params}) => this.bookshelfRepository.getOneWithBooks(params.idAndName.id)
  });

  private libraryService = inject(LibraryService);
  private bookshelfRepository = inject(BookshelfRepository);

  private savedBookshelf = resource({
    params: () => {
      const selected = this.libraryService.selectedBookshelfId();
      return selected ? {idAndName: selected} : undefined;
    },
    loader: ({params}) => this.bookshelfRepository.getOneWithBooks(params.idAndName.id)
  });


  constructor(){
    setTimeout(() => {
      const bookshelf = this.activeBookshelf.value()!;

      const changedShelf = bookshelf.shelves[0];
      const changedBook = changedShelf.shelfBooks[0];

      const updatedBookshelf = this.updateBookInShelf(bookshelf, changedShelf.id, changedBook.id, {order: 5});

      this.activeBookshelf.set(updatedBookshelf);

    },5000)
  }


  //consider using https://www.npmjs.com/package/immer
  private updateBookInShelf(bookshelf: Bookshelf, 
    shelfId: string, 
    bookId: string, 
    changes: Partial<ShelfBook>
  ): Bookshelf{
    return {
      ...bookshelf,
      shelves: bookshelf.shelves.map((shelf) => {
        if (shelf.id !== shelfId) return shelf;
        return {
          ...shelf,
          shelfBooks: shelf.shelfBooks.map((book) => {
            if (book.id !== bookId) return book;
            return {...book, ...changes};
          })
        }
      })
    }
  }
}
