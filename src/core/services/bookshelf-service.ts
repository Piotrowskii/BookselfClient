import { effect, Injectable } from '@angular/core';
import { computed, inject, resource, Signal, signal } from '@angular/core';
import { BookshelfRepository } from '../../database/repositories/bookshelf-repository';
import { ShelfBook } from '../../database/entities/shelf-book.entity';
import * as THREE from 'three';
import { SelectedObject } from '../../types/library/selected-object';
import { SelectionType } from '../../enums/library/selection-type';
import { ViewMode } from '../../enums/library/view-mode';
import { Bookshelf } from '../../database/entities/bookshelf.entity';
import { Shelf } from '../../database/entities/shelf.entity';

@Injectable({
  providedIn: 'root',
})
export class BookshelfService {
  private bookshelfRepository = inject(BookshelfRepository);

  public viewMode = signal(ViewMode.View);
  public aviableBookshelves = resource({
    loader: ({params}) => this.bookshelfRepository.getAllIdsAndNames()
  });

  public selectedBookshelfId = signal<BookshelfIdAndName | undefined>(undefined);
  public selectedBook = signal<ShelfBook | undefined>(undefined);
  public disableBookSelection = signal(false);

  //Bookshelves
  public activeBookshelf = computed(() => {
    const selected = this.selectedBookshelf.value();
    const active = this.activeEditBookshelf.value();
    const mode = this.viewMode();

    return mode === ViewMode.View ? selected : active;
  });
  private selectedBookshelf = resource({
    params: () => {
      const id = this.selectedBookshelfId()?.id;
      return id !== undefined ? {id: id} : undefined;
    },
    loader: ({params}) => this.bookshelfRepository.getOneWithBooks(params.id)
  });
  public activeEditBookshelf = resource({
    params: () => {
      const id = this.selectedBookshelfId()?.id;
      return id !== undefined ? {id: id} : undefined;
    },
    loader: ({params}) => this.bookshelfRepository.getOneWithBooks(params.id)
  });
  private savedEditBookshelf = resource({
    params: () => {
      const id = this.selectedBookshelfId()?.id;
      return id !== undefined ? {id: id} : undefined;
    },
    loader: ({params}) => this.bookshelfRepository.getOneWithBooks(params.id)
  });

  private currentlyMovedBook = signal<ShelfBook | undefined>(undefined);


  constructor(){
    //assign first bookshelf as selected
    effect(() => {
      const bookshelves = this.aviableBookshelves.value();

      if(bookshelves === undefined || bookshelves.length === 0){
        return;
      }

      if(this.selectedBookshelfId() === undefined){
        this.selectedBookshelfId.set(bookshelves[0]);
      }
    })
  }

  //editing logic
  changeBookOrder(offset: number){
    const bookshelf = this.activeEditBookshelf.value();
    const currentBook = this.currentlyMovedBook();
    if (currentBook === undefined || this.viewMode() !== ViewMode.EditBookOrder || bookshelf === null || bookshelf === undefined) return;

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

    this.activeEditBookshelf.set(updatedBookshelf2);
  }

  selectBookForOrderChange(book: ShelfBook){
    this.currentlyMovedBook.set(book);
    this.disableBookSelection.set(true);
    this.viewMode.set(ViewMode.EditBookOrder);
  }

  cancelBookOrderChange(){
    this.currentlyMovedBook.set(undefined);
    this.viewMode.set(ViewMode.Edit);
    this.disableBookSelection.set(false);
  }

  //consider using https://www.npmjs.com/package/immer
  private updateBookInShelf(bookshelf: Bookshelf,  shelfId: string, bookId: string, changes: Partial<ShelfBook>): Bookshelf{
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
