import { Component, computed, DestroyRef, effect, inject, resource, signal } from '@angular/core';
import { BookshelfService } from '../../../../core/services/bookshelf-service';
import { IonButton, IonCard, IonCardTitle, IonContent, IonIcon, IonItem, IonLabel, IonModal, Platform, IonList, IonBadge, IonSpinner } from '@ionic/angular';
import { LibraryService } from '../../../../core/services/library-service';
import { SelectionType } from '../../../../enums/library/selection-type';
import { MemberBook } from '../../../../database/entities/member-book.entity';
import { ViewMode } from '../../../../enums/library/view-mode';
import { ShelfBookRepository } from '../../../../database/repositories/shelf-book-repository';
import { addIcons } from 'ionicons';
import { alertCircleOutline, book, bookmark, exit } from 'ionicons/icons';
import { ShelfBook } from '../../../../database/entities/shelf-book.entity';

@Component({
  imports: [IonButton, IonCard, IonIcon, IonCardTitle, IonModal, IonContent, IonItem, IonLabel, IonList, IonSpinner],
  selector: 'library-ui-view-member-book-overlay',
  styleUrl: './ui-view-member-book-overlay.css',
  templateUrl: './ui-view-member-book-overlay.html',
})
export class UiViewMemberBookOverlay {
  protected bookshelfService = inject(BookshelfService);
  protected libraryService = inject(LibraryService);
  protected shelfBookRepo = inject(ShelfBookRepository);

  protected selectedMemberBook = computed(() => {
    return this.bookshelfService.selectedMemberBook();
  })
  protected shelfBooksWithShelves = resource({
    params: () => {
      const selectedBook = this.selectedMemberBook();
      if(selectedBook === undefined) return undefined;
      return {ids: selectedBook.shelfBooks.map(sb => sb.id)}
    },
    loader: ({params}) => this.shelfBookRepo.getAllWithShelves(params.ids)
  })
  protected sortedShelfBooks = computed(() => {
    const shelfBooks = this.shelfBooksWithShelves.hasValue() ? this.shelfBooksWithShelves.value() : [];
    if(shelfBooks.length === 0) return [];

    return [...shelfBooks].sort((a, b) =>
      a.shelf.bookshelf.order - b.shelf.bookshelf.order ||
      a.shelf.order - b.shelf.order ||
      a.order - b.order
    );
  });

  protected isModalOpen = signal(true);
  protected canDismissModal = signal(false);

  private isInitialized = false;

  constructor(private platform: Platform, private destroyRef: DestroyRef){
    addIcons({bookmark,book,alertCircleOutline,exit});
    // 101 - because it need to be higher than modal
    const backButtonSub = this.platform.backButton.subscribeWithPriority(101, (processNextHandler) => {
      if(this.bookshelfService.selectedBookId()){
        this.unselectObject();
        return;
      }

      if(this.bookshelfService.viewMode() === ViewMode.ViewMemberBook){
        this.exitViewShelfBooksMode();
        return;
      }
      processNextHandler();
    })

    // Select bookshelf on start
    effect(() => {
      const memberBook = this.selectedMemberBook();

      if (memberBook === undefined || !this.shelfBooksWithShelves.hasValue() || this.isInitialized) {
        return;
      }

      const shelfBooks = this.sortedShelfBooks();
      if (shelfBooks.length > 0) {
        this.bookshelfService.selectedBookshelfId.set(shelfBooks[0].shelf.bookshelfId);
      }

      this.isInitialized = true;
    })

    destroyRef.onDestroy(() => {
      backButtonSub.unsubscribe();
    })
  }

  highlightBook(shelfBook: ShelfBook){
    this.bookshelfService.selectedBookshelfId.set(shelfBook.shelf.bookshelf.id);
    this.bookshelfService.selectedBookId.set(shelfBook.id);
  }

  unselectObject() {
    const selected = this.libraryService.selectedObject();
    this.libraryService.unselectObject();

    if (selected === undefined) return;
    switch (selected.type) {
      case SelectionType.Book:
        this.bookshelfService.selectedBookId.set(undefined);
        break;
    }
  }
  
  async exitViewShelfBooksMode(){
    this.canDismissModal.set(true);
    this.isModalOpen.set(false);
  }
  
  onModalDismissal(){
    this.bookshelfService.viewMode.set(ViewMode.View);
  }
}
