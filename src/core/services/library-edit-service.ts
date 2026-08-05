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

  private currentlyMovedBook = signal<ShelfBook | undefined>(undefined);
  private libraryService = inject(LibraryService);
  private bookshelfRepository = inject(BookshelfRepository);
  private savedBookshelf = resource({
    params: () => {
      const selected = this.libraryService.selectedBookshelfId();
      return selected ? {idAndName: selected} : undefined;
    },
    loader: ({params}) => this.bookshelfRepository.getOneWithBooks(params.idAndName.id)
  });

  changeBookOrder(offset: number){
    const bookshelf = this.activeBookshelf.value();
    const currentBook = this.currentlyMovedBook();
    if (currentBook === undefined || this.editMode() !== LibraryEditMode.EditBookOrder || bookshelf === null || bookshelf === undefined) return;

    const currentShelfId = currentBook.shelfId;
    const currentShelf = bookshelf.shelves.find(shelf => shelf.id === currentShelfId);
    if(currentShelf === undefined) return;

    const realCurrentBook = currentShelf.shelfBooks.find(book => book.id === currentBook.id);
    if(realCurrentBook === undefined) return;

    const swappedBook = currentShelf.shelfBooks.find(book => book.order === realCurrentBook.order + offset);
    if(swappedBook === undefined) return;

    const selectedNewOrder = swappedBook.order;
    const swappedNewOder = realCurrentBook.order;

    const updatedBookshelf1 = this.updateBookInShelf(bookshelf, currentShelf.id, realCurrentBook.id, {order: selectedNewOrder});
    const updatedBookshelf2 = this.updateBookInShelf(updatedBookshelf1, currentShelf.id, swappedBook.id, {order: swappedNewOder});

    this.activeBookshelf.set(updatedBookshelf2);
  }

  selectBookForOrderChange(book: ShelfBook){
    this.currentlyMovedBook.set(book);
    this.editMode.set(LibraryEditMode.EditBookOrder);
  }

  cancelBookOrderChange(){
    this.currentlyMovedBook.set(undefined);
    this.editMode.set(LibraryEditMode.Edit);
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
