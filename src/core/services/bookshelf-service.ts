import { effect, Injectable } from '@angular/core';
import { computed, inject, resource, signal } from '@angular/core';
import { BookshelfRepository } from '../../database/repositories/bookshelf-repository';
import { ShelfBook } from '../../database/entities/shelf-book.entity';
import { ViewMode } from '../../enums/library/view-mode';
import { Bookshelf } from '../../database/entities/bookshelf.entity';
import { produce } from 'immer';
import { LibraryService } from './library-service';
import { SelectionType } from '../../enums/library/selection-type';


@Injectable({
  providedIn: 'root',
})
export class BookshelfService {
  private bookshelfRepository = inject(BookshelfRepository);
  private libraryService = inject(LibraryService);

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
    const active = this.activeEditBookshelf();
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

  unselectObject(){
    const selected = this.libraryService.selectedObject();
    this.libraryService.unselectObject();

    if(selected === undefined) return;
    switch(selected.type){
      case SelectionType.Book:
        this.selectedBook.set(undefined);
        break;
    }
  }

  //EDITING LOGIC
  private activeEditBookshelf = signal<Bookshelf | undefined>(undefined);
  private savedEditBookshelf = signal<Bookshelf | undefined>(undefined);

  private currentlyMovedBookId = signal<string | undefined>(undefined);
  public currentlyMovedBook = computed(() => {
    const bookId = this.currentlyMovedBookId();
    const bookshelf = this.activeEditBookshelf();

    if (!bookId || !bookshelf) return undefined;

    for (const shelf of bookshelf.shelves){
      const book = shelf.shelfBooks.find(book => book.id === bookId);
      if (book) return book;
    }
    return undefined;
  })

  enterEditMode(){
    const bookshelf = this.selectedBookshelf.value();
    if (!bookshelf) return;

    this.activeEditBookshelf.set(bookshelf);
    this.savedEditBookshelf.set(bookshelf);
    this.viewMode.set(ViewMode.Edit);
  }

  selectBookForOrderChange(bookId: string){
    this.currentlyMovedBookId.set(bookId);
    this.disableBookSelection.set(true);
    this.viewMode.set(ViewMode.EditBookOrder);
  }

  cancelBookOrderChange(){
    this.currentlyMovedBookId.set(undefined);
    this.disableBookSelection.set(false);
    this.unselectObject();
    this.discardCurrentChanges();
    this.viewMode.set(ViewMode.Edit);
  }

  saveBookOrderChange(){
    this.currentlyMovedBookId.set(undefined);
    this.disableBookSelection.set(false);
    this.unselectObject();
    this.saveCurrentChanges();
    this.viewMode.set(ViewMode.Edit);
  }

  quitEditModeAndSaveChanges(){
    this.quitEditMode();
  }

  quitEditModeAndDicardChanges(){
    this.quitEditMode();
  }

  private quitEditMode(){
    this.selectedBookshelf.reload();
    this.viewMode.set(ViewMode.View);
  }

  private saveCurrentChanges(){
    this.savedEditBookshelf.set(this.activeEditBookshelf());;
  }

  private discardCurrentChanges(){
    this.activeEditBookshelf.set(this.savedEditBookshelf());
  }

  changeBookOrder(offset: number){
    const bookshelf = this.activeEditBookshelf();
    const activeBook = this.currentlyMovedBook();
    if (activeBook === undefined || this.viewMode() !== ViewMode.EditBookOrder || bookshelf === undefined) return;

    const currentShelf = bookshelf.shelves.find(shelf => shelf.id === activeBook.shelfId);
    if(currentShelf === undefined) return;

    const currentBook = currentShelf.shelfBooks.find(book => book.id === activeBook.id);
    if(currentBook === undefined) return;

    const swappedBook = currentShelf.shelfBooks.find(book => book.order === currentBook.order + offset);
    if(swappedBook === undefined) return;

    const selectedNewOrder = swappedBook.order;
    const swappedNewOder = currentBook.order;

    const updatedBookshelf1 = this.updateBookInShelf(bookshelf, currentShelf.id, currentBook.id, {order: selectedNewOrder});
    const updatedBookshelf2 = this.updateBookInShelf(updatedBookshelf1, currentShelf.id, swappedBook.id, {order: swappedNewOder});

    this.activeEditBookshelf.set(updatedBookshelf2);
  }

  changeBookShelf(offset: number){
    const bookshelf = this.activeEditBookshelf();
    const activeBook = this.currentlyMovedBook();
    if (activeBook === undefined || this.viewMode() !== ViewMode.EditBookOrder || bookshelf === undefined) return;

    const currentShelf = bookshelf.shelves.find(shelf => shelf.id === activeBook.shelfId);
    if(currentShelf === undefined) return;

    const newShelf = bookshelf.shelves.find(shelf => shelf.order === currentShelf.order + offset);
    if(newShelf === undefined) return;

    const updatedBookshelf = this.updateBookShelf(bookshelf, currentShelf.id, newShelf.id, activeBook.id);

    this.activeEditBookshelf.set(updatedBookshelf);
  }

  private checkBooks(bookshelf: Bookshelf){
    bookshelf.shelves.forEach(shelf => shelf.shelfBooks.forEach(book => console.log(book instanceof ShelfBook)));
  }

  private updateBookShelf(bookshelf: Bookshelf, oldShelfId: string, newShelfId: string, movedBookId: string): Bookshelf{
    return produce(bookshelf, draft =>{
      const oldShelf = draft.shelves.find(shelf => shelf.id === oldShelfId);
      const newShelf = draft.shelves.find(shelf => shelf.id === newShelfId);
      if(oldShelf === undefined || newShelf === undefined) return;

      const bookIndex = oldShelf.shelfBooks.findIndex(book => book.id === movedBookId);
      if (bookIndex === -1) return;

      const movedBook = oldShelf.shelfBooks[bookIndex];

      //changing affected books order
      const affected = oldShelf.shelfBooks.filter(book => book.order > movedBook.order);
      affected.forEach(book => book.order = book.order - 1);

      //updating book
      oldShelf.shelfBooks.splice(bookIndex, 1);
      movedBook.shelfId = newShelfId;
      movedBook.shelf = newShelf;
      movedBook.order = Math.max(...newShelf.shelfBooks.map(book => book.order)) + 1;

      newShelf.shelfBooks.push(movedBook);
    });
  }

  private updateBookInShelf(bookshelf: Bookshelf,  shelfId: string, bookId: string, changes: Partial<ShelfBook>): Bookshelf{
    return produce(bookshelf, draft => {
      const shelf = draft.shelves.find(shelf => shelf.id === shelfId)
      if (shelf === undefined) return;

      const book = shelf.shelfBooks.find(book => book.id === bookId)
      if (book === undefined) return;

      Object.assign(book, changes);
    })
  }
}
