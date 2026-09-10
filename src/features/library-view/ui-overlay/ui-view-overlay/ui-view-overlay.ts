import { Component, inject } from '@angular/core';
import { LibraryService } from '../../../../core/services/library-service';
import { IonButton, IonIcon, IonCard, IonCardTitle } from '@ionic/angular/standalone';
import { BookCard } from '../book-card/book-card';
import { addIcons } from 'ionicons';
import { arrowBackOutline, arrowForwardOutline, arrowUndo, pencil } from 'ionicons/icons';
import { BookshelfService } from '../../../../core/services/bookshelf-service';
import { ViewMode } from '../../../../enums/library/view-mode';
import { SelectionType } from '../../../../enums/library/selection-type';

@Component({
  selector: 'library-ui-view-overlay',
  imports: [IonButton, IonIcon, BookCard, IonCard, IonCardTitle],
  templateUrl: './ui-view-overlay.html',
  styleUrl: './ui-view-overlay.css',
})
export class UiViewOverlay {
  protected bookshelfService = inject(BookshelfService);
  protected libraryService = inject(LibraryService);

  constructor(){
    addIcons({arrowUndo, pencil, arrowBackOutline, arrowForwardOutline});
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
}
