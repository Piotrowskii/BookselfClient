import { Component, inject, resource, signal } from '@angular/core';
import { LibraryService } from '../../../../core/services/library-service';
import { ViewMode } from '../../../../enums/library/view-mode';
import { SelectionType } from '../../../../enums/library/selection-type';
import { IonButton, IonIcon, IonModal, IonContent, IonSpinner, IonAlert, IonCard, IonCardTitle} from '@ionic/angular/standalone';
import {addIcons} from 'ionicons';
import { addOutline, arrowDown, arrowDownOutline, arrowUndo, arrowUpOutline, caretDownOutline, caretUpOutline, checkmarkOutline, closeOutline, ellipsisVerticalOutline, returnUpBackOutline, saveOutline, swapHorizontalOutline, trashBinOutline } from 'ionicons/icons';
import { BookCard } from "../book-card/book-card";
import { BookshelfService } from '../../../../core/services/bookshelf-service';
import { AddShelfBooksSheet } from "../add-shelf-books-sheet/add-shelf-books-sheet";
import { AlertButton } from '@ionic/angular/standalone';

@Component({
  selector: 'library-ui-edit-overlay',
  imports: [IonButton, IonIcon, BookCard, IonModal, IonContent, IonSpinner, AddShelfBooksSheet, IonAlert, IonCard, IonCardTitle],
  templateUrl: './ui-edit-overlay.html',
  styleUrl: './ui-edit-overlay.css',
})
export class UiEditOverlay {
  protected bookshelfService = inject(BookshelfService);
  protected libraryService = inject(LibraryService);

  protected ViewMode = ViewMode;
  protected SelectionType = SelectionType;

  protected showQuitDiscardModal = signal(false);
  protected showDeleteShelfAlert = signal(false);
  protected shelfDeletionAlertMessage = signal("Czy jesteś pewień ?"); 
  protected shelfDeletionAlertButtons = signal<AlertButton[]>([]);

  protected isMoreOptionsPopoverOpen = signal(false);

  protected isSavingAllChanges = signal(false);
  protected isAddBooksOpen = signal(false);

  constructor(){
    addIcons({saveOutline, closeOutline, trashBinOutline, ellipsisVerticalOutline, swapHorizontalOutline, checkmarkOutline, arrowUndo, arrowUpOutline, arrowDownOutline, caretUpOutline, caretDownOutline, addOutline});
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
    if(this.isSavingAllChanges()) return;
    this.isSavingAllChanges.set(true);

    try{
      await this.bookshelfService.quitEditModeAndSaveChanges();
    }
    finally{
      this.isSavingAllChanges.set(false);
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
      this.showDeletionAlert("Nie możesz usunąć ostatniej półki", [
        {text: 'Ok',role: 'cancel',handler: () => {this.showDeleteShelfAlert.set(false)},}
      ]);
      return;
    }

    if(topShelf.shelfBooks.length > 0){
      this.showDeletionAlert(`Na tej półce ${this.getCorrectBooksSpelling(topShelf.shelfBooks.length)}, czy na pewno chcesz ją usunąć`, [
        {text: 'Anuluj',role: 'cancel',handler: () => {this.showDeleteShelfAlert.set(false)}},
        {text: 'Usuń',role: 'confirm',handler: () => {this.bookshelfService.deleteShelf()}, cssClass: ['buttonDanger']}
      ]);
      return;
    }

    this.bookshelfService.deleteShelf();
  }

  showDeletionAlert(message: string, buttons: AlertButton[]){
    this.showDeleteShelfAlert.set(true);
    this.shelfDeletionAlertMessage.set(message);
    this.shelfDeletionAlertButtons.set(buttons);
  }

  private getCorrectBooksSpelling(count: number, additionalText: string = ''): string {
    if (count === 1) {
      return `znajduje się ${additionalText}1 książka`;
    }

    const mod10 = count % 10;
    const mod100 = count % 100;

    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
      return `znajdują się ${additionalText}${count} książki`;
    } 
    
    return `znajduje się ${additionalText}${count} książek`;
  }
}
