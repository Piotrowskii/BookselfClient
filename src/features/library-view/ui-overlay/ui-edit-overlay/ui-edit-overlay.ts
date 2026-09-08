import { Component, inject, resource, signal } from '@angular/core';
import { LibraryService } from '../../../../core/services/library-service';
import { ViewMode } from '../../../../enums/library/view-mode';
import { SelectionType } from '../../../../enums/library/selection-type';
import { IonButton, IonIcon, IonModal, IonContent, IonSpinner, IonAlert } from '@ionic/angular/standalone';
import {addIcons} from 'ionicons';
import { addOutline, arrowDown, arrowDownOutline, arrowUndo, arrowUpOutline, caretDownOutline, caretUpOutline, closeOutline, returnUpBackOutline, saveOutline, swapHorizontalOutline, trashBinOutline } from 'ionicons/icons';
import { BookCard } from "../book-card/book-card";
import { BookshelfService } from '../../../../core/services/bookshelf-service';
import { MemberBookRepository } from '../../../../database/repositories/member-book-repository';
import { AddShelfBooksSheet } from "../add-shelf-books-sheet/add-shelf-books-sheet";
import { AlertButton } from '@ionic/angular/standalone';

@Component({
  selector: 'library-ui-edit-overlay',
  imports: [IonButton, IonIcon, BookCard, IonModal, IonContent, IonSpinner, AddShelfBooksSheet, IonAlert],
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
  protected showDeleteShelfAlert = signal(false);
  protected shelfDeletionAlertMessage = signal("Czy jesteś pewień ?"); 
  protected shelfDeletionAlertButtons = signal<AlertButton[]>([]);

  protected isSavingChanges = signal(false);
  protected isAddBooksOpen = signal(false);

  constructor(){
    addIcons({saveOutline, closeOutline, trashBinOutline, swapHorizontalOutline, arrowUndo, arrowUpOutline, arrowDownOutline, caretUpOutline, caretDownOutline, addOutline});
  }

  quitAndDiscardAllChanges(){
    if(this.bookshelfService.checkForUnsavedChanges()) this.showQuitDiscardModal.set(true);
    else this.bookshelfService.quitEditModeAndDiscardChanges();
  }

  discardChangesDialogReturn(){
    this.showQuitDiscardModal.set(false);
  }

  discardChangesDialogQuit(){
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

  tryDeleteShelf(){
    const topShelf = this.bookshelfService.getTopShelf();
    if(!topShelf) return;

    if(topShelf.order === 1){
      this.showShelfDeletionAlert("Nie możesz usunąć ostatniej półki", [
        {text: 'Ok',role: 'cancel',handler: () => {this.showDeleteShelfAlert.set(false)},}
      ]);
      return;
    }

    if(topShelf.shelfBooks.length > 0){
      this.showShelfDeletionAlert(`Na tej półce ${this.getCorrectBooksSpelling(topShelf.shelfBooks.length)}, czy na pewno chcesz ją usunąć`, [
        {text: 'Anuluj',role: 'cancel',handler: () => {this.showDeleteShelfAlert.set(false)},},
        {text: 'Tak',role: 'confirm',handler: () => {this.bookshelfService.deleteShelf()},}
      ]);
      return;
    }

    this.bookshelfService.deleteShelf();
  }

  showShelfDeletionAlert(message: string, buttons: AlertButton[]){
    this.showDeleteShelfAlert.set(true);
    this.shelfDeletionAlertMessage.set(message);
    this.shelfDeletionAlertButtons.set(buttons);
  }

  private getCorrectBooksSpelling(count: number): string {
    if (count === 1) {
      return `znajduje się 1 książka`;
    }

    const mod10 = count % 10;
    const mod100 = count % 100;

    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
      return `znajdują się ${count} książki`;
    } 
    
    return `znajduje się ${count} książek`;
  }
}
