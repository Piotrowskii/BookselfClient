import { Component, computed, DestroyRef, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { BookshelfService } from '../../../../core/services/bookshelf-service';
import { MemberService } from '../../../../core/services/member-service';
import { Platform, IonCard, IonCardTitle, IonCardContent, IonButton, IonIcon, IonSpinner, IonFab, IonFabButton } from '@ionic/angular';
import { LibraryService } from '../../../../core/services/library-service';
import { Bookshelf } from '../../../../database/entities/bookshelf.entity';
import { addIcons } from 'ionicons';
import { arrowBackOutline, arrowForwardOutline, arrowUndo, closeOutline, exitOutline, personOutline } from 'ionicons/icons';
import { finalize, of } from 'rxjs';
import { SelectionType } from '../../../../enums/library/selection-type';
import { SyncPayloadDto } from '../../../../core/interfaces/api/syncing-dtos';
import { IsbnBook } from '../../../../database/entities/isbn-book.entity';
import { MemberBook } from '../../../../database/entities/member-book.entity';
import { ShelfBook } from '../../../../database/entities/shelf-book.entity';
import { Shelf } from '../../../../database/entities/shelf.entity';
import { BookCard } from '../book-card/book-card';

@Component({
  imports: [IonCard, IonCardTitle, IonCardContent, IonButton, IonIcon, IonSpinner, BookCard, IonFab, IonFabButton],
  selector: 'library-ui-visit-member-overlay',
  styleUrl: './ui-visit-member-overlay.css',
  templateUrl: './ui-visit-member-overlay.html',
})
export class UiVisitMemberOverlay implements OnInit, OnDestroy{
  private memberService = inject(MemberService);
  private platform = inject(Platform);
  private destroyRef = inject(DestroyRef);

  private bookshelfCache = signal<Map<string,Bookshelf>>(new Map());

  protected bookshelfService = inject(BookshelfService);
  protected libraryService = inject(LibraryService);

  protected currentIndex = signal(0);
  protected isLoadingBookshelf = signal(false);
  protected loadError = signal(false);

  protected sortedBookshelfNames = computed(() => {
    const names = this.bookshelfService.visitContext()?.bookshelfNames ?? [];
    return [...names].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  })

  protected currentBookshelfName = computed(() => {
    const list = this.sortedBookshelfNames();
    return list[this.currentIndex()];
  })

  protected disablePreviousButton = computed(() => {
    return this.isLoadingBookshelf() || this.currentIndex() <= 0;
  });

  protected disableNextButton = computed(() => {
    const total = this.sortedBookshelfNames().length;
    return this.isLoadingBookshelf() || total === 0 || this.currentIndex() >= total - 1;
  });

  constructor(){
    addIcons({arrowBackOutline, arrowForwardOutline, arrowUndo, closeOutline, personOutline, exitOutline});

    const backButtonSub = this.platform.backButton.subscribeWithPriority(20, (processNextHandler) => {
      if (this.bookshelfService.selectedBookId()) {
        this.unselectObject();
        return;
      }

      this.exitVisit();
    });

    this.destroyRef.onDestroy(() => {
      backButtonSub.unsubscribe();
    });
  }

  ngOnInit(): void {
    if (this.sortedBookshelfNames().length > 0) {
      this.selectBookshelfAtIndex(0);
    }
  }

  protected changeBookshelf(offset: number): void{
    const nextIndex = this.currentIndex() + offset;
    const total = this.sortedBookshelfNames().length;

    if (nextIndex < 0 || nextIndex >= total || this.isLoadingBookshelf()) {
      return;
    }

    this.unselectObject();
    this.selectBookshelfAtIndex(nextIndex);
  }

  private selectBookshelfAtIndex(index: number): void{
    const context = this.bookshelfService.visitContext();
    const target = this.sortedBookshelfNames()[index]; 
    if(!context || !target) return;

    this.currentIndex.set(index);
    this.loadError.set(false);

    // Cache
    const cached = this.bookshelfCache().get(target.id);
    if(cached){
      this.setActiveVisitedBookshelf(cached);
      return;
    }

    // Fecthing from api
    this.isLoadingBookshelf.set(true);
    this.memberService.getMemberBookshelf(target.id, context.member.id)
      .pipe(finalize(() => this.isLoadingBookshelf.set(false)))
      .subscribe({
        next: (payload) => {
          const bookshelf = this.mapSyncPayloadToBookshelf(payload);
          if (!bookshelf) {
            this.loadError.set(true);
            return;
          }

          this.bookshelfCache.update((prev) => {
            const next = new Map(prev);
            next.set(target.id, bookshelf);
            return next;
          });

          if (this.currentIndex() === index) {
            this.setActiveVisitedBookshelf(bookshelf);
          }
        },
        error: () => {
          this.loadError.set(true);
        }
      });
  }

  private setActiveVisitedBookshelf(bookshelf: Bookshelf): void {
    this.bookshelfService.visitContext.update((ctx) => 
      ctx ? { ...ctx, activeBookshelf: bookshelf} : undefined
    );
  }

  protected retryLoad(): void{
    this.selectBookshelfAtIndex(this.currentIndex());
  }

  protected unselectObject(): void {
    const selected = this.libraryService.selectedObject();
    this.libraryService.unselectObject();

    if (selected === undefined) return;
    switch (selected.type) {
      case SelectionType.Book:
        this.bookshelfService.selectedBookId.set(undefined);
        break;
    }
  }

  protected exitVisit(): void {
    this.bookshelfService.exitVisitMode();
  }

  private mapSyncPayloadToBookshelf(payload: SyncPayloadDto): Bookshelf | undefined {
    const bookshelfDto = payload.bookshelves.find((b) => !b.deletedAt);
    if (!bookshelfDto) return undefined;

    const bookshelf = Bookshelf.createFromSyncDto(bookshelfDto);

    // IsbnBooks
    const isbnBooksMap = new Map<string, IsbnBook>();
    for (const mbDto of payload.memberBooks) {
      if (mbDto.isbnBook && !isbnBooksMap.has(mbDto.isbnBook.isbn)) {
        isbnBooksMap.set(mbDto.isbnBook.isbn, IsbnBook.createFromSyncDto(mbDto.isbnBook));
      }
    }

    // MemberBooks and IsbnBooks
    const memberBooksMap = new Map<string, MemberBook>();
    for (const mbDto of payload.memberBooks) {
      if (mbDto.deletedAt) continue;
      const memberBook = MemberBook.createFromSyncDto(mbDto);
      memberBook.isbnBook = mbDto.isbnBook ? (isbnBooksMap.get(mbDto.isbnBook.isbn) ?? null) : null;
      memberBooksMap.set(memberBook.id, memberBook);
    }

    // ShelfBooks
    const shelfBooksByShelfId = new Map<string, ShelfBook[]>();
    for (const sbDto of payload.shelfBooks) {
      if (sbDto.deletedAt) continue;
      const memberBook = memberBooksMap.get(sbDto.memberBookId);
      if (!memberBook) continue;

      const shelfBook = ShelfBook.createFromSyncDto(sbDto);
      shelfBook.memberBook = memberBook;

      const list = shelfBooksByShelfId.get(shelfBook.shelfId) ?? [];
      list.push(shelfBook);
      shelfBooksByShelfId.set(shelfBook.shelfId, list);
    }

    // Shelves
    bookshelf.shelves = payload.shelves
      .filter((s) => !s.deletedAt && s.bookshelfId === bookshelf.id)
      .map((sDto) => {
        const shelf = Shelf.createFromSyncDto(sDto);
        shelf.bookshelf = bookshelf;
        shelf.shelfBooks = (shelfBooksByShelfId.get(shelf.id) ?? [])
          .sort((a, b) => a.order - b.order)
          .map((sb) => {sb.shelf = shelf ; return sb;});
        return shelf;
      })
      .sort((a, b) => a.order - b.order);

    return bookshelf;
  }

  ngOnDestroy(): void {
    this.bookshelfCache.set(new Map());
    this.bookshelfService.exitVisitMode();
  }
}
