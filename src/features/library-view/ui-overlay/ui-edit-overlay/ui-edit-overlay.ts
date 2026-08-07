import { Component, inject, signal } from '@angular/core';
import { LibraryService } from '../../../../core/services/library-service';
import { ViewMode } from '../../../../enums/library/view-mode';
import { SelectionType } from '../../../../enums/library/selection-type';
import { IonButton, IonIcon, IonModal, IonContent } from '@ionic/angular/standalone';
import {addIcons} from 'ionicons';
import { arrowDown, arrowDownOutline, arrowUndo, arrowUpOutline, closeOutline, saveOutline, swapHorizontalOutline, trashBinOutline } from 'ionicons/icons';
import { BookCard } from "../book-card/book-card";
import { BookshelfService } from '../../../../core/services/bookshelf-service';

@Component({
  selector: 'library-ui-edit-overlay',
  imports: [IonButton, IonIcon, BookCard, IonModal, IonContent],
  templateUrl: './ui-edit-overlay.html',
  styleUrl: './ui-edit-overlay.css',
})
export class UiEditOverlay {
  protected bookshelfService = inject(BookshelfService);
  protected libraryService = inject(LibraryService);
  protected ViewMode = ViewMode;
  protected SelectionType = SelectionType;
  protected showQuitDiscardModal = signal(false);


  constructor(){
    addIcons({saveOutline, closeOutline, trashBinOutline, swapHorizontalOutline, arrowUndo, arrowUpOutline, arrowDownOutline});
  }

  quitAndDiscardAllChanges(){
    if(this.bookshelfService.checkForUnsavedChanges()) this.showQuitDiscardModal.set(true);
    else this.bookshelfService.quitEditModeAndDicardChanges();
  }

  dialogReturn(){
    this.showQuitDiscardModal.set(false);
  }

  dialogQuit(){
    this.bookshelfService.quitEditModeAndDicardChanges();
  }

  changeBookOrderUp(){
    this.bookshelfService.changeBookShelf(1);
  }

  changeBookOrderDown(){
    this.bookshelfService.changeBookShelf(-1); 
  }

  cancelBookSelection(){
    const selected = this.libraryService.selectedObject();
    this.libraryService.unselectObject();

    if(selected === undefined) return;
    switch(selected.type){
      case SelectionType.Book:
        this.bookshelfService.selectedBookId.set(undefined);
        break;
    }
  }

  enableBookOrderMovement(){
    const selectedBook = this.bookshelfService.selectedBook();
    if(selectedBook === undefined) return;
    this.bookshelfService.selectBookForOrderChange(selectedBook.id);
  }
}
