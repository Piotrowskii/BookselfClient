import { ChangeDetectionStrategy, Component, computed, DestroyRef, effect, inject, input, model, output, resource, signal } from '@angular/core';
import { MemberBookRepository } from '../../../../database/repositories/member-book-repository';
import { IonIcon, IonModal, IonContent, IonSearchbar, SearchbarCustomEvent, IonText } from '@ionic/angular';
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
import { Subscription } from 'rxjs';

export type BookToAdd = {
  memberBook: MemberBook;
  availableCopies: number;
};

@Component({
  selector: 'library-ui-add-shelf-books-modal',
  imports: [IonIcon, CdkDrag, CdkDropList, CdkDragHandle, IonModal, IonText, IonSearchbar, IonContent, BookCover, CdkScrollable],
  templateUrl: './add-shelf-books-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './add-shelf-books-modal.css',
})
export class AddShelfBooksModal {
  public isOpen = model.required<boolean>();
  public bookshelfId = input.required<string | undefined>();

  private breakpointsSub: Subscription | undefined = undefined;
  private destroyRef = inject(DestroyRef);
  private memberBookRepo = inject(MemberBookRepository);

  protected bookshelfService = inject(BookshelfService);
  protected ViewMode = ViewMode;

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

      // Track every placed MemberBook entity and total placed copies across ALL bookshelves
      const placedBooksMap = new Map<string, {memberBook: MemberBook; placed: number}>();

      // Active
      for(const sh of bookshelf.shelves){
        for(const sb of sh.shelfBooks){
          const current = placedBooksMap.get(sb.memberBookId);
          placedBooksMap.set(sb.memberBookId, {
            memberBook: sb.memberBook,
            placed: (current?.placed ?? 0) + 1
          })
        }
      }

      // Other
      for(const mb of otherBooks){
        const current = placedBooksMap.get(mb.id);
        placedBooksMap.set(mb.id,{
          memberBook: mb,
          placed: (current?.placed ?? 0) + mb.shelfBooks.length
        })
      }

      const allPlacedIds = Array.from(placedBooksMap.keys());
      const partiallyPlacedToAdd: BookToAdd[] = [];

      for(const {memberBook, placed} of placedBooksMap.values()){
        const availableCopies = memberBook.numberOfCopies - placed;
        if(availableCopies > 0){
          partiallyPlacedToAdd.push({memberBook, availableCopies});
        }
      }
      
      return {allPlacedIds, partiallyPlacedToAdd};
    },
    loader: async ({ params }): Promise<BookToAdd[]> => {
      const unplacedBooks = await this.memberBookRepo.getAllNotIn(params.allPlacedIds);
      
      const unplacedToAdd: BookToAdd[] = unplacedBooks
        .filter((mb) => mb.numberOfCopies > 0)
        .map((mb) => ({
          memberBook: mb,
          availableCopies: mb.numberOfCopies,
      }))

      return [...params.partiallyPlacedToAdd, ...unplacedToAdd].sort(
        (a, b) => b.memberBook.updatedAt.getTime() - a.memberBook.updatedAt.getTime()
      );
    }
  })

  protected searchQuery = signal('');
  protected filteredBooks = computed<BookToAdd[] | undefined>(() => {
    const books = this.booksToAdd;
    if (!books.hasValue()) return undefined;

    const bookList = books.value();

    const query = this.searchQuery().toLowerCase().trim();
    if (!query) return bookList;

    return bookList.filter(({memberBook}) => {
      const safeTitle = memberBook.bookTitle ? memberBook.bookTitle.toLowerCase() : '';
      const safeAuthors = memberBook.bookAuthors ? memberBook.bookAuthors.join(' ').toLowerCase() : '';
      return safeTitle.includes(query) || safeAuthors.includes(query);
    });
  });

  constructor(private router: Router) {
    addIcons({ addOutline, moveOutline, checkmarkCircleOutline, bookOutline });

    this.destroyRef.onDestroy(() => {
      if (this.breakpointsSub !== undefined) {
        this.breakpointsSub.unsubscribe();
      }
    });
  }

  onBookDragStart(book: MemberBook, event: CdkDragStart) {
    this.bookshelfService.selectBookForAdding(book.id);
  }

  //possible race condition with the shelf
  async onBookDragEnd(event: CdkDragEnd) {
    this.bookshelfService.unselectBookForAdding();
  }

  async goToBookList(modal: IonModal) {
    await modal.dismiss();
    this.isOpen.set(false);
    this.router.navigate(['/home/book-list']);
  }

  onSearch(event: SearchbarCustomEvent) {
    this.searchQuery.set(event.detail.value ?? '');
  }

  onSearchbarFocus(modal: IonModal) {
    this.breakpoints.set([0, 0.5, 1]);

    modal.breakpoints = this.breakpoints();
    modal.setCurrentBreakpoint(1);

    // Fix for fast clicking and unclicking the focus field
    if (this.breakpointsSub === undefined) {
      this.breakpointsSub = modal.ionBreakpointDidChange.subscribe((event) => {
        const breakpoint = event.detail.breakpoint;
        if (breakpoint === 1 && !this.breakpoints().includes(1)) {
          modal.setCurrentBreakpoint(0.5);
        }
      });
    }
  }

  async onSearchbarBlur(modal: IonModal) {
    this.breakpoints.set([0, 0.5]);

    modal.ionBreakpointDidChange;

    modal.breakpoints = this.breakpoints();
    modal.setCurrentBreakpoint(0.5);
  }
}
