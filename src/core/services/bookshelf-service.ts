import { effect, Injectable } from '@angular/core';
import { computed, inject, resource, signal } from '@angular/core';
import { BookshelfRepository } from '../../database/repositories/bookshelf-repository';
import { ShelfBook } from '../../database/entities/shelf-book.entity';
import { ViewMode } from '../../enums/library/view-mode';
import { Bookshelf } from '../../database/entities/bookshelf.entity';
import { produce } from 'immer';
import { LibraryService } from './library-service';
import { SelectionType } from '../../enums/library/selection-type';
import { Shelf } from '../../database/entities/shelf.entity';
import { ShelfRepository } from '../../database/repositories/shelf-repository';
import { ShelfBookRepository } from '../../database/repositories/shelf-book-repository';
import { MemberBookRepository } from '../../database/repositories/member-book-repository';
import { MemberBook } from '../../database/entities/member-book.entity';
import { MemberDto } from '../interfaces/api/member-dto';
import { BookshelfNameDto } from '../interfaces/api/library-dtos';

export interface VisitMemberContext {
  member: MemberDto;
  bookshelfNames: BookshelfNameDto[];
  activeBookshelf?: Bookshelf;
}

@Injectable({
  providedIn: 'root',
})
export class BookshelfService {
  private bookshelfRepository = inject(BookshelfRepository);
  private memberBookRepo = inject(MemberBookRepository);
  private shelfRepo = inject(ShelfRepository);
  private shelfBookRepo = inject(ShelfBookRepository)
  private libraryService = inject(LibraryService);

  public viewMode = signal(ViewMode.View);
  public availableBookshelves = resource({
    loader: ({params}) => this.bookshelfRepository.getAllWithoutBooks()
  });

  public selectedMemberBook = signal<MemberBook | undefined>(undefined);

  public selectedBookshelfId = signal<string | undefined>(undefined);
  public selectedBookId = signal<string | undefined>(undefined);
  public selectedBook = computed(() => {
    const bookshelf = this.activeBookshelf();
    const bookId = this.selectedBookId();

    if(!bookshelf || !bookId) return undefined;
    for(const shelf of bookshelf.shelves){
      const book = shelf.shelfBooks.find(book => book.id === this.selectedBookId());
      if(book) return book;
    }
    return undefined;
  });
  public disableBookSelection = signal(false);

  //Visiting
  public visitContext = signal<VisitMemberContext | undefined>(undefined);

  public enterVisitMode(member: MemberDto, bookshelfNames: BookshelfNameDto[]): void {
    this.visitContext.set({ member, bookshelfNames });
    this.viewMode.set(ViewMode.VisitMember);
  }

  public exitVisitMode(): void {
    if (this.visitContext() !== undefined) {
      this.visitContext.set(undefined);
    }
    if (this.viewMode() === ViewMode.VisitMember) {
      this.viewMode.set(ViewMode.View);
    }
  }

  //Bookshelves
  public activeBookshelf = computed(() => {
    const mode = this.viewMode();

    if (mode === ViewMode.VisitMember) {
      return this.visitContext()?.activeBookshelf;
    }

    if (mode === ViewMode.View || mode === ViewMode.ViewMemberBook) {
      return this.selectedBookshelf.hasValue() ? this.selectedBookshelf.value() : undefined;
    }

    return this.activeEditBookshelf();
  });
  public selectedBookshelf = resource({
    params: () => {
      const id = this.selectedBookshelfId();
      return id !== undefined ? {id: id} : undefined;
    },
    loader: ({params}) => this.bookshelfRepository.getOneWithBooks(params.id)
  });

  constructor(){
    //assign first bookshelf as selected
    effect(() => {
      const bookshelves = this.availableBookshelves.value();

      if(bookshelves === undefined || bookshelves.length === 0){
        return;
      }

      if(this.selectedBookshelfId() === undefined){
        this.selectedBookshelfId.set(bookshelves[0].id);
      }
    })
  }

  unselectObject(){
    const selected = this.libraryService.selectedObject();
    this.libraryService.unselectObject();

    if(selected === undefined) return;
    switch(selected.type){
      case SelectionType.Book:
        this.selectedBookId.set(undefined);
        break;
    }
  }

  async onIonViewWillEnter(){
    this.viewMode.set(ViewMode.View);
    this.unselectObject();
    await this.fixShelfBookOrdering();
    this.availableBookshelves.reload();
    this.selectedBookshelf.reload();
  }

  public async fixShelfBookOrdering(){
    const badShelves = await this.shelfRepo.getAllWithWrongBookOrder();
    const booksToUpdate: ShelfBook[] = [];

    for(const shelf of badShelves){
      if (!shelf.shelfBooks || shelf.shelfBooks.length === 0) {
        continue; 
      }

      const orderdBooks = shelf.shelfBooks.sort((a,b) => a.order - b.order);
      orderdBooks.forEach((book, index) =>{
        book.order = index + 1;
        booksToUpdate.push(book);
      })

      if(booksToUpdate.length > 0){
        await this.shelfBookRepo.save(orderdBooks);
      }
    }
  }

  async deleteBookshelf(bookshelf: Bookshelf){
    await this.bookshelfRepository.decrementOrderAbove(bookshelf.order);
    await this.bookshelfRepository.softRemoveWithShelvesAndShelfbooks(bookshelf.id);

    const allBookshelves = this.availableBookshelves;
    if(allBookshelves.hasValue()){
      const value = allBookshelves.value();
      const currentOrder = bookshelf.order;

      const nextBookshelf = value?.find(b => b.order === currentOrder + 1);
      const previousBookshelf = value?.find(b => b.order === currentOrder - 1);

      this.selectedBookshelfId.set(previousBookshelf?.id ?? nextBookshelf?.id ?? undefined);
    }

    this.availableBookshelves.reload();
    this.quitEditMode();
  }

  //EDITING LOGIC
  private activeEditBookshelf = signal<Bookshelf | undefined>(undefined);
  private savedEditBookshelf = signal<Bookshelf | undefined>(undefined);
  private bookToAddId = signal<string | undefined>(undefined);
  private bookToAddShelfId = signal<string | undefined>(undefined);
  public highlightedShelfId = computed(() => this.bookToAddShelfId())
  

  enterEditMode(){
    const bookshelf = this.selectedBookshelf.value();
    if (!bookshelf) return;

    this.activeEditBookshelf.set(bookshelf);
    this.savedEditBookshelf.set(bookshelf);
    this.viewMode.set(ViewMode.Edit);
  }

  selectBookForOrderChange(bookId: string){
    this.selectedBookId.set(bookId);
    this.disableBookSelection.set(true);
    this.viewMode.set(ViewMode.EditBookOrder);
  }

  cancelBookOrderChange(){
    this.quitBookOrderChange();
    this.discardCurrentChanges();
  }

  saveBookOrderChange(){
    this.quitBookOrderChange();
    this.saveCurrentChanges();
  }

  selectBookForAdding(memberBookId: string){
    this.viewMode.set(ViewMode.EditBookAdd);
    this.bookToAddId.set(memberBookId);
  }

  unselectBookForAdding(){
    this.bookToAddId.set(undefined);
    this.viewMode.set(ViewMode.Edit);
  }

  selectShelfForAddingBook(shelfId: string){
    if (this.bookToAddShelfId() !== undefined) return;
    this.bookToAddShelfId.set(shelfId);
  }

  unselectShelfForAddingBook(){
    this.bookToAddShelfId.set(undefined);
  }

  async addBookToShelf(){
    const memberBookId = this.bookToAddId();
    const shelfId = this.bookToAddShelfId();
    const bookshelf = this.activeEditBookshelf();

    if(!memberBookId || !shelfId || !bookshelf || this.viewMode() !== ViewMode.EditBookAdd) return;

    const memberBook = await this.memberBookRepo.get(memberBookId);

    if(!memberBook) return;

    const updatedBookshelf = this.updateBookAdd(bookshelf, memberBook, shelfId)

    this.activeEditBookshelf.set(updatedBookshelf);
    this.saveCurrentChanges();
  }

  private quitBookOrderChange(){
    this.selectedBookId.set(undefined);
    this.disableBookSelection.set(false);
    this.unselectObject();
    this.viewMode.set(ViewMode.Edit);
  }

  async quitEditModeAndSaveChanges(){
    await this.saveAllChanges();
    this.quitEditMode();
  }

  quitEditModeAndDiscardChanges(){
    this.quitEditMode();
  }

  checkForUnsavedChanges(): boolean{
    const changes = this.getChangedShelfsAndBooks();
    return (changes.changedBooks.length + changes.changedShelves.length) > 0;
  }

  private quitEditMode(){
    this.unselectObject();
    this.selectedBookshelf.reload();
    this.viewMode.set(ViewMode.View);
  }

  private async saveAllChanges(){
    const changes = this.getChangedShelfsAndBooks();

    const deletedShelves = changes.changedShelves.filter(s => s.deletedAt !== null);
    const upsertedShelves = changes.changedShelves.filter(s => s.deletedAt === null);

    const deletedBooks = changes.changedBooks.filter(b => b.deletedAt !== null);
    const upsertedBooks = changes.changedBooks.filter(b => b.deletedAt === null);

    if (deletedBooks.length > 0) {
      await this.shelfBookRepo.save(deletedBooks);
    }

    if (deletedShelves.length > 0) {
      await this.shelfRepo.save(deletedShelves);
    }

    if (upsertedShelves.length > 0) {
      await this.shelfRepo.save(upsertedShelves);
    }

    if (upsertedBooks.length > 0) {
      await this.shelfBookRepo.save(upsertedBooks);
    }
  }

  private saveCurrentChanges(){
    this.savedEditBookshelf.set(this.activeEditBookshelf());
  }

  private discardCurrentChanges(){
    this.activeEditBookshelf.set(this.savedEditBookshelf());
  }

  deleteBook(){
    const bookshelf = this.activeEditBookshelf();
    const activeBook = this.selectedBook();
    if(!activeBook || !bookshelf || this.viewMode() !== ViewMode.Edit) return;

    const updatedBookshelf = this.updateBookDeletion(bookshelf, activeBook.id, activeBook.shelfId);

    this.unselectObject();
    this.activeEditBookshelf.set(updatedBookshelf);
    this.saveCurrentChanges();
  }

  changeBookOrder(offset: number){
    const bookshelf = this.activeEditBookshelf();
    const activeBook = this.selectedBook();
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
    const activeBook = this.selectedBook();
    if (activeBook === undefined || this.viewMode() !== ViewMode.EditBookOrder || bookshelf === undefined) return;

    const currentShelf = bookshelf.shelves.find(shelf => shelf.id === activeBook.shelfId);
    if(currentShelf === undefined) return;

    const newShelf = bookshelf.shelves.find(shelf => shelf.order === currentShelf.order + offset);
    if(newShelf === undefined) return;

    const updatedBookshelf = this.updateBookShelf(bookshelf, currentShelf.id, newShelf.id, activeBook.id);

    this.activeEditBookshelf.set(updatedBookshelf);
  }

  addShelf(){
    const bookshelf = this.activeEditBookshelf();
    if(!bookshelf || (this.viewMode() !== ViewMode.Edit && this.viewMode() !== ViewMode.EditBookAdd)) return;

    const updatedBookshelf = this.updateShelfAdd(bookshelf);

    this.activeEditBookshelf.set(updatedBookshelf);
    this.saveCurrentChanges();
  }

  deleteShelf(){
    const bookshelf = this.activeEditBookshelf();
    if(!bookshelf || bookshelf.shelves.length === 0 || (this.viewMode() !== ViewMode.Edit && this.viewMode() !== ViewMode.EditBookAdd)) return;

    const maxOrder = Math.max(...bookshelf.shelves.map(s => s.order));
    const topShelfId = bookshelf.shelves.find(s => s.order === maxOrder)?.id;
    if(!topShelfId) return;

    const updatedBookshelf = this.updateShelfDeletion(bookshelf, topShelfId);

    this.activeEditBookshelf.set(updatedBookshelf);
    this.saveCurrentChanges();
  }

  getTopShelf(): Shelf | undefined{
    const bookshelf = this.activeEditBookshelf();
    if(!bookshelf) return undefined;

    const maxOrder = Math.max(...bookshelf.shelves.map(s => s.order));
    const topShelf = bookshelf.shelves.find(s => s.order === maxOrder);
    return topShelf;
  }

  private updateShelfAdd(bookshelf: Bookshelf): Bookshelf{
    return produce(bookshelf, draft => {
      const newShelfOrder = draft.shelves.length > 0 ? Math.max(...draft.shelves.map(s => s.order)) + 1 : 1;

      const newShelf: Shelf = Shelf.create({
        order: newShelfOrder,
        bookshelfId: draft.id
      });

      draft.shelves.push(newShelf);
    })
  }

  private updateShelfDeletion(bookshelf: Bookshelf, shelfId: string): Bookshelf{
    return produce(bookshelf, draft => {
      const shelfIndex = draft.shelves.findIndex(s => s.id === shelfId);
      if(!shelfIndex) return;

      const deletedShelf = draft.shelves[shelfIndex];
      const affectedShelves = draft.shelves.filter(s => s.order > deletedShelf.order);
      affectedShelves.forEach(s => s.order = s.order - 1);

      draft.shelves.splice(shelfIndex, 1);
    })
  }

  private updateBookDeletion(bookshelf: Bookshelf, bookId: string, shelfId: string): Bookshelf{
    return produce(bookshelf, draft => {
      const shelf = draft.shelves.find(s => s.id === shelfId);
      if(!shelf) return;

      const bookIndex = shelf.shelfBooks.findIndex(b => b.id === bookId);
      if(bookIndex === -1) return;

      const deletedBook = shelf.shelfBooks[bookIndex];
      const affected = shelf.shelfBooks.filter(b => b.order > deletedBook.order);
      affected.forEach(b => b.order = b.order - 1);

      shelf.shelfBooks.splice(bookIndex, 1);
    });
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
      movedBook.order = newShelf.shelfBooks.length > 0 ? (Math.max(...newShelf.shelfBooks.map(book => book.order)) + 1) : 1;

      newShelf.shelfBooks.push(movedBook);
    });
  }

  private updateBookInShelf(bookshelf: Bookshelf, shelfId: string, bookId: string, changes: Partial<ShelfBook>): Bookshelf{
    return produce(bookshelf, draft => {
      const shelf = draft.shelves.find(shelf => shelf.id === shelfId)
      if (shelf === undefined) return;

      const book = shelf.shelfBooks.find(book => book.id === bookId)
      if (book === undefined) return;

      Object.assign(book, changes);
    })
  }

  private updateBookAdd(bookshelf: Bookshelf, memberBook: MemberBook, shelfId: string){
    return produce(bookshelf, draft => {
      const shelf = draft.shelves.find(shelf => shelf.id === shelfId)
      if (shelf === undefined) return;

      const order = shelf.shelfBooks.length > 0 ? Math.max(...shelf.shelfBooks.map(sb => sb.order)) + 1 : 1;

      const shelfBook = ShelfBook.create({order: order, shelfId: shelfId, memberBookId: memberBook.id });

      shelfBook.memberBook = memberBook;

      shelf.shelfBooks.push(shelfBook);
    })
  }

  private getChangedShelfsAndBooks(): {changedShelves: Shelf[], changedBooks: ShelfBook[]}{
    const original = this.selectedBookshelf.value();
    const edited = this.savedEditBookshelf();
    if(!original || !edited) return {changedShelves: [], changedBooks: []};

    
    const originalShelves = new Map(original.shelves.map(s => [s.id,s]));
    const editedShelves = new Map(edited.shelves.map(s => [s.id,s]));

    const originalBooks = new Map(original.shelves.flatMap(s => s.shelfBooks).map(b => [b.id,b]));
    const editedBooks = new Map(edited.shelves.flatMap(s => s.shelfBooks).map(b => [b.id,b]));

    const changedShelves: Shelf[] = [];
    const changedBooks: ShelfBook[] = [];

    //Shelfs (only check for order change)
    for(const [id, newShelf] of editedShelves){
      const oldShelf = originalShelves.get(id);

      //created
      if(!oldShelf){
        changedShelves.push(this.getChangedShelf(newShelf));
      }
      else if(oldShelf !== newShelf){
        let areDifferent = false;

        if (oldShelf.order !== newShelf.order) areDifferent = true;

        //edited
        if(areDifferent){
          changedShelves.push(this.getChangedShelf(newShelf));
        }
      }
    }

    //deleted
    for(const [id, oldShelf] of originalShelves){
      if(!editedShelves.has(id)){
        changedShelves.push(this.getChangedShelf(oldShelf, new Date())); 
      }
    }

    //Books
    for(const [id, newBook] of editedBooks){
      const oldBook = originalBooks.get(id);
      if(!oldBook){
        changedBooks.push(this.getChangedShelfBook(newBook));
      }
      else if(oldBook !== newBook){
        let areDifferent = false;

        if(oldBook.shelfId !== newBook.shelfId) areDifferent = true;
        else if(oldBook.order !== newBook.order) areDifferent = true; 

        if(areDifferent){
          changedBooks.push(this.getChangedShelfBook(newBook));
        }
      }

    }

    for(const [id, oldBook] of originalBooks){
      if(!editedBooks.has(id)){
        changedBooks.push(this.getChangedShelfBook(oldBook, new Date()));
      }
    }

    return {changedShelves, changedBooks};
  }

  private getChangedShelf(shelf: Shelf, deletedAt: Date | null = null): Shelf{
    const changedShelf = Object.assign(new Shelf(), shelf);
    changedShelf.deletedAt = deletedAt;
    return changedShelf;
  }

  private getChangedShelfBook(shelfBook: ShelfBook, deletedAt: Date | null = null): ShelfBook{
    const changedShelfBook = Object.assign(new ShelfBook(), shelfBook);
    changedShelfBook.deletedAt = deletedAt;
    return changedShelfBook;
  }
}
