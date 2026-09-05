import { Component, inject, resource, signal } from '@angular/core';
import { LibraryService } from '../../../../core/services/library-service';
import { ViewMode } from '../../../../enums/library/view-mode';
import { SelectionType } from '../../../../enums/library/selection-type';
import { IonButton, IonIcon, IonModal, IonContent, IonSpinner } from '@ionic/angular/standalone';
import {addIcons} from 'ionicons';
import { arrowDown, arrowDownOutline, arrowUndo, arrowUpOutline, closeOutline, saveOutline, swapHorizontalOutline, trashBinOutline } from 'ionicons/icons';
import { BookCard } from "../book-card/book-card";
import { BookshelfService } from '../../../../core/services/bookshelf-service';
import { MemberBookRepository } from '../../../../database/repositories/member-book-repository';
import { AddShelfBooksSheet } from "../add-shelf-books-sheet/add-shelf-books-sheet";

@Component({
  selector: 'library-ui-edit-overlay',
  imports: [IonButton, IonIcon, BookCard, IonModal, IonContent, IonSpinner, AddShelfBooksSheet],
  templateUrl: './ui-edit-overlay.html',
  styleUrl: './ui-edit-overlay.css',
})
export class UiEditOverlay {
  private memberBookRepo = inject(MemberBookRepository);

  protected bookshelfService = inject(BookshelfService);
  protected libraryService = inject(LibraryService);
  protected ViewMode = ViewMode;
  protected SelectionType = SelectionType;
  protected showQuitDiscardModal = signal(false);
  protected isSavingChanges = signal(false);
  protected isAddBooksOpen = signal(false);

  constructor(){
    addIcons({saveOutline, closeOutline, trashBinOutline, swapHorizontalOutline, arrowUndo, arrowUpOutline, arrowDownOutline});
  }

  quitAndDiscardAllChanges(){
    if(this.bookshelfService.checkForUnsavedChanges()) this.showQuitDiscardModal.set(true);
    else this.bookshelfService.quitEditModeAndDiscardChanges();
  }

  dialogReturn(){
    this.showQuitDiscardModal.set(false);
  }

  dialogQuit(){
    this.bookshelfService.quitEditModeAndDiscardChanges();
  }

  async quitAndSaveAllChanges(){
    if(this.isSavingChanges()) return;
    this.isSavingChanges.set(true);

    try{
      await this.bookshelfService.quitEditModeAndSaveChanges();
    }
    finally{
      this.isSavingChanges.set(false);
    }
  }

  changeBookOrderUp(){
    this.bookshelfService.changeBookShelf(1);
  }

  changeBookOrderDown(){
    this.bookshelfService.changeBookShelf(-1); 
  }

  cancelBookSelection(){
    this.bookshelfService.unselectObject();
    this.bookshelfService.selectedBookId.set(undefined);
  }

  enableBookOrderMovement(){
    const selectedBook = this.bookshelfService.selectedBook();
    if(selectedBook === undefined) return;
    this.bookshelfService.selectBookForOrderChange(selectedBook.id);
  }

  onAddBooksToggle(toggle: boolean){
    this.isAddBooksOpen.set(toggle);
  }
}
