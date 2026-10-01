import { ChangeDetectionStrategy, Component, computed, inject, resource, signal, DestroyRef } from '@angular/core';
import { LibraryService } from '../../../../core/services/library-service';
import { ViewMode } from '../../../../enums/library/view-mode';
import { SelectionType } from '../../../../enums/library/selection-type';
import { IonButton, IonIcon, IonModal, IonContent, IonSpinner, IonAlert, IonCard, IonCardTitle, IonFab, IonFabButton, IonFabList, Platform} from '@ionic/angular';
import {addIcons} from 'ionicons';
import { addCircle, arrowDownOutline, arrowUndo, arrowUpOutline, bookOutline, caretDownOutline, caretUpOutline, checkmarkOutline, closeOutline, ellipsisVerticalOutline, removeCircle, removeCircleOutline, removeOutline, returnUpBackOutline, saveOutline, swapHorizontalOutline, trashBinOutline } from 'ionicons/icons';
import { BookCard } from "../book-card/book-card";
import { BookshelfService } from '../../../../core/services/bookshelf-service';
import { AddShelfBooksModal } from '../add-shelf-books-modal/add-shelf-books-modal';
import { AlertButton } from '@ionic/angular';
import { HelpNoteText } from '../../../../types/library/help-note-text';
import { HelpNoteTextType } from '../../../../enums/library/help-note-text-type';
import { HelpNote } from '../help-note/help-note';

@Component({
  selector: 'library-ui-edit-overlay',
  imports: [IonButton, IonIcon, BookCard, IonModal, IonContent, IonSpinner, AddShelfBooksModal, IonAlert, IonCard, IonCardTitle, IonFab, IonFabButton, HelpNote],
  templateUrl: './ui-edit-overlay.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-edit-overlay.css',
})
export class UiEditOverlay {
  protected bookshelfService = inject(BookshelfService);
  protected libraryService = inject(LibraryService);

  protected ViewMode = ViewMode;
  protected SelectionType = SelectionType;

  protected showQuitDiscardModal = signal(false);
  protected showDeleteShelfAlert = signal(false);
  protected shelfDeletionAlertMessage = signal('Czy jesteś pewień ?');
  protected shelfDeletionAlertButtons = signal<AlertButton[]>([]);

  protected isMoreOptionsPopoverOpen = signal(false);

  protected isSavingAllChanges = signal(false);
  protected isAddBooksOpen = signal(false);

  protected helpNoteText = computed<HelpNoteText[] | undefined>(() => {
    // Editing book order text
    if (this.bookshelfService.viewMode() === ViewMode.EditBookOrder) {
      return [
        {text: 'Edytujesz położenie książki', types: [HelpNoteTextType.Primary, HelpNoteTextType.Bold]},
        {text: '', types: [HelpNoteTextType.Spacer]},

        {text: '- Aby zmienić położenie na półce przesuń palcem w lewo lub w prawo', types: [HelpNoteTextType.Normal]},
        {text: '', types: [HelpNoteTextType.SmallSpacer]},

        {text: '- Aby zmienić półkę na której znajduje się książka kliknij ', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]},
        {text: 'strzałkę ', types: [HelpNoteTextType.Primary, HelpNoteTextType.Inline]},
        {text: 'w górę lub dół', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]},
        {text: '', types: [HelpNoteTextType.Spacer]},

        {text: 'Na końcu ', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]},
        {text: 'zapisz ', types: [HelpNoteTextType.Success, HelpNoteTextType.Inline]},
        {text: 'albo ', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]},
        {text: 'odrzuć', types: [HelpNoteTextType.Danger, HelpNoteTextType.Inline]},
        {text: 'zmiany', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]}
      ]
    }

    // Main edit screen text
    if(this.bookshelfService.viewMode() === ViewMode.Edit && this.bookshelfService.selectedBook() === undefined){
      return [
        {text: 'Edytujesz książki i półki regału', types: [HelpNoteTextType.Primary, HelpNoteTextType.Bold]},
        {text: '', types: [HelpNoteTextType.Spacer]},

        {text: 'Po kliknięciu w książkę możesz:', types: [HelpNoteTextType.Normal]},
        {text: '- zmienić jej położenie', types: [HelpNoteTextType.Medium]},
        {text: '- usunąć ją', types: [HelpNoteTextType.Medium]},
        {text: '', types: [HelpNoteTextType.Spacer]},

        {text: 'Aby dodać więcej książek, kliknij ', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]},
        {text: 'przycisk ', types: [HelpNoteTextType.Success, HelpNoteTextType.Inline]},
        {text: 'w prawym dolnym rogu ekranu', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]},
        {text: '', types: [HelpNoteTextType.FakeSpacer]},

        {text: '- Znajdź książkę którą chcesz dodać i ', types: [HelpNoteTextType.Medium, HelpNoteTextType.Inline]},
        {text: 'przeciągnij ', types: [HelpNoteTextType.Tertiary, HelpNoteTextType.Inline, HelpNoteTextType.SemiTransparent]},
        {text: 'ją na półkę', types: [HelpNoteTextType.Medium, HelpNoteTextType.Inline]},
        {text: '', types: [HelpNoteTextType.Spacer]},

        {text: 'Aby', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]},
        {text: 'usunąć ', types: [HelpNoteTextType.Danger, HelpNoteTextType.Inline]},
        {text: 'lub ', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]},
        {text: 'dodać ', types: [HelpNoteTextType.Success, HelpNoteTextType.Inline]},
        {text: 'regał, kliknij przyciski po prawej stronie ekranu', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]}
      ];
    }

    return undefined;
  });

  constructor(private platform: Platform, private destroyRef: DestroyRef){
    addIcons({saveOutline, closeOutline, bookOutline, trashBinOutline, ellipsisVerticalOutline, swapHorizontalOutline, checkmarkOutline, arrowUndo, arrowUpOutline, arrowDownOutline, caretUpOutline, caretDownOutline, addCircle, removeCircle});
    const backButtonSub = this.platform.backButton.subscribeWithPriority(20, (processNextHandler) => {
      if(this.bookshelfService.viewMode() === ViewMode.EditBookOrder){
        this.bookshelfService.cancelBookOrderChange();
        return;
      }

      if(this.bookshelfService.selectedBookId()){
        this.cancelBookSelection();
        return;
      }

      if(this.bookshelfService.viewMode() === ViewMode.Edit){
        this.quitAndDiscardAllChanges();
        return;
      }
      
      processNextHandler();
    });

    destroyRef.onDestroy(() => {
      backButtonSub.unsubscribe();
    })
  }

  quitAndDiscardAllChanges() {
    if (this.bookshelfService.checkForUnsavedChanges()) this.showQuitDiscardModal.set(true);
    else this.bookshelfService.quitEditModeAndDiscardChanges();
  }

  discardChangesDialogReturn() {
    this.showQuitDiscardModal.set(false);
  }

  discardChangesDialogQuit() {
    this.bookshelfService.quitEditModeAndDiscardChanges();
  }

  async quitAndSaveAllChanges() {
    if (this.isSavingAllChanges()) return;
    this.isSavingAllChanges.set(true);

    try {
      await this.bookshelfService.quitEditModeAndSaveChanges();
    } finally {
      this.isSavingAllChanges.set(false);
    }
  }

  changeBookOrderUp() {
    this.bookshelfService.changeBookShelf(1);
  }

  changeBookOrderDown() {
    this.bookshelfService.changeBookShelf(-1);
  }

  cancelBookSelection() {
    this.bookshelfService.unselectObject();
    this.bookshelfService.selectedBookId.set(undefined);
  }

  enableBookOrderMovement() {
    const selectedBook = this.bookshelfService.selectedBook();
    if (selectedBook === undefined) return;
    this.bookshelfService.selectBookForOrderChange(selectedBook.id);
  }

  tryDeleteShelf() {
    const topShelf = this.bookshelfService.getTopShelf();
    if (!topShelf) return;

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

  showDeletionAlert(message: string, buttons: AlertButton[]) {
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
