import { Component, computed, inject, signal } from '@angular/core';
import { LibraryService } from '../../../../core/services/library-service';
import { IonButton, IonIcon, IonCard, IonCardTitle, IonCardContent } from '@ionic/angular/standalone';
import { BookCard } from '../book-card/book-card';
import { addIcons } from 'ionicons';
import { addOutline, arrowBackOutline, arrowForwardOutline, arrowUndo, pencil } from 'ionicons/icons';
import { BookshelfService } from '../../../../core/services/bookshelf-service';
import { ViewMode } from '../../../../enums/library/view-mode';
import { SelectionType } from '../../../../enums/library/selection-type';
import { AddBookshelfForm } from '../add-bookshelf-form/add-bookshelf-form';
import { Bookshelf } from '../../../../database/entities/bookshelf.entity';

@Component({
  selector: 'library-ui-view-overlay',
  imports: [IonButton, IonIcon, BookCard, IonCard, IonCardTitle, IonCardContent, AddBookshelfForm],
  templateUrl: './ui-view-overlay.html',
  styleUrl: './ui-view-overlay.css',
})
export class UiViewOverlay {
  protected bookshelfService = inject(BookshelfService);
  protected libraryService = inject(LibraryService);
  protected ViewMode = ViewMode;

  protected showAddBookshelfForm = signal(false);

  protected disablePreviousButton = computed<boolean>(() => {
    const bookshelf = this.bookshelfService.activeBookshelf();
    if(!bookshelf) return false;
    return bookshelf.order === 1;
  });
  protected disalbeNextButton = computed<boolean>(() => {
    const bookshelf = this.bookshelfService.activeBookshelf();
    const allBookshelves = this.bookshelfService.availableBookshelves;
    if(!bookshelf || allBookshelves.error() || !allBookshelves.hasValue()) return false;
    return bookshelf.order === allBookshelves.value().length;
  });

  constructor(){
    addIcons({arrowUndo, pencil, arrowBackOutline, arrowForwardOutline, addOutline});
  }

  enableEditMode(){
    this.bookshelfService.enterEditMode();
  }

  unselectObject(){
    const selected = this.libraryService.selectedObject();
    this.libraryService.unselectObject();

    if(selected === undefined) return;
    switch(selected.type){
      case SelectionType.Book:
        this.bookshelfService.selectedBookId.set(undefined);
        break;
    }
  }

  changeBookshelf(offset: number){
    const bookshelves = this.bookshelfService.availableBookshelves;
    const currentBookshelfId = this.bookshelfService.selectedBookshelfId();
    if(bookshelves.error() || bookshelves.isLoading() || !bookshelves.hasValue() || !currentBookshelfId) return;
    const value = bookshelves.value();

    const currentBookshelfOrder = value.find(b => b.id === currentBookshelfId)?.order;
    if(!currentBookshelfOrder) return;

    const nextBookshelf = value.find(b => b.order === currentBookshelfOrder + offset);
    if(!nextBookshelf) return;

    this.bookshelfService.selectedBookshelfId.set(nextBookshelf.id);
  }

  onBookshelfAdded(bookshelf: Bookshelf){
    this.bookshelfService.availableBookshelves.reload();
    this.bookshelfService.selectedBookshelfId.set(bookshelf.id);
    this.showAddBookshelfForm.set(false);
  }
}
