import { Component, computed, effect, inject, input, model, output, resource, signal } from '@angular/core';
import { MemberBookRepository } from '../../../../database/repositories/member-book-repository';
import { IonIcon, IonModal, IonContent, IonSearchbar, SearchbarCustomEvent, IonText } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, bookOutline, checkmarkCircleOutline, moveOutline } from 'ionicons/icons';
import { CdkDrag, CdkDropList, CdkDragHandle } from '@angular/cdk/drag-drop';
import { MemberBook } from '../../../../database/entities/member-book.entity';
import { CdkDragStart, CdkDragEnd } from '@angular/cdk/drag-drop';
import { BookshelfService } from '../../../../core/services/bookshelf-service';
import { ViewMode } from '../../../../enums/library/view-mode';
import { Router } from '@angular/router';
import { BookCover } from '../../../../shared/book-cover/book-cover';
import { CdkScrollable } from '@angular/cdk/scrolling';

@Component({
  selector: 'library-ui-add-shelf-books-sheet',
  imports: [IonIcon, CdkDrag, CdkDropList, CdkDragHandle, IonModal, IonText, IonSearchbar, IonContent, BookCover, CdkScrollable],
  templateUrl: './add-shelf-books-sheet.html',
  styleUrl: './add-shelf-books-sheet.css',
})
export class AddShelfBooksSheet {
  public isOpen = model.required<boolean>();
  public bookshelfId = input.required<string | undefined>();

  private memberBookRepo = inject(MemberBookRepository);

  protected bookshelfService = inject(BookshelfService);
  protected ViewMode = ViewMode;

  // TODO: make it add 1 when ion searchbar is in focus and remove it
  protected breakpoints = signal([0, 0.5]);
  
  protected booksOnOtherBookshelves = resource({
    params: () => {
      const bookshelfId = this.bookshelfId();
      if(!bookshelfId) return undefined;
      return {bookshelfId: bookshelfId}
    },
    loader: ({params}) => this.memberBookRepo.getAllWithShelfBooksOnOtherBookshelves(params.bookshelfId)
  })

  protected booksToAdd = resource({
    params: () => {
      const bookshelf = this.bookshelfService.activeBookshelf();
      const otherBooks = this.booksOnOtherBookshelves.hasValue() ? this.booksOnOtherBookshelves.value() : undefined;
      if(!bookshelf || !otherBooks) return undefined;

      const ids = bookshelf.shelves
        .flatMap(sh => sh.shelfBooks)
        .map(sb => sb.memberBookId);

      return {possibleIds: ids, booksOnOtherBookshelvesIds: otherBooks.map(mb => mb.id)}
    },
    loader: async ({params}) => {
      const possibleMemberBooks = await this.memberBookRepo.getAllNotIn(params.possibleIds);
      return possibleMemberBooks.filter(mb => !params.booksOnOtherBookshelvesIds.includes(mb.id));
    }
  })

  protected searchQuery = signal('');
  protected filteredBooks = computed<MemberBook[] | undefined>(() => {
    const books = this.booksToAdd;
    if(!books.hasValue()) return undefined;

    const bookList = books.value();

    console.log(bookList);

    const query = this.searchQuery().toLowerCase().trim();
    if (!query) return bookList;

    return bookList.filter((b) => {
      const safeTitle = b.bookTitle ? b.bookTitle.toLowerCase() : '';
      const safeAuthors = b.bookAuthors ? b.bookAuthors.join(' ').toLowerCase() : '';
      return safeTitle.includes(query) || safeAuthors.includes(query);
    });

  });

  constructor(private router: Router){
    addIcons({addOutline, moveOutline, checkmarkCircleOutline, bookOutline});
  }
  
  onBookDragStart(book: MemberBook, event: CdkDragStart){
    this.bookshelfService.selectBookForAdding(book.id);
  }

  //possible race condition with the shelf
  async onBookDragEnd(event: CdkDragEnd){
    this.bookshelfService.unselectBookForAdding();
  }

  goToBookList(){
    this.router.navigate(['home/book-list']);
  }

  onSearch(event: SearchbarCustomEvent) {
    this.searchQuery.set(event.detail.value ?? '');
  }
}
