import { Component, computed, inject, signal, ChangeDetectionStrategy, DestroyRef } from '@angular/core';
import { LibraryService } from '../../../../core/services/library-service';
import { IonButton, IonIcon, IonCard, IonCardTitle, IonCardContent, IonFab, IonFabButton, IonFabList, IonActionSheet, ActionSheetButton, IonAlert, IonLoading, AlertButton, Platform } from '@ionic/angular';
import { BookCard } from '../book-card/book-card';
import { addIcons } from 'ionicons';
import { addCircle, addOutline, arrowBackOutline, arrowForwardOutline, arrowUndo, gitCommit, options, pencil, text, trashOutline } from 'ionicons/icons';
import { BookshelfService } from '../../../../core/services/bookshelf-service';
import { ViewMode } from '../../../../enums/library/view-mode';
import { SelectionType } from '../../../../enums/library/selection-type';
import { AddBookshelfForm } from '../add-bookshelf-form/add-bookshelf-form';
import { Bookshelf } from '../../../../database/entities/bookshelf.entity';
import type { OverlayEventDetail } from '@ionic/core';
import { HelpNote } from '../help-note/help-note';
import { HelpNoteText } from '../../../../types/library/help-note-text';
import { HelpNoteTextType } from '../../../../enums/library/help-note-text-type';

@Component({
  selector: 'library-ui-view-overlay',
  imports: [IonButton, IonIcon, BookCard, IonCard, IonCardTitle, IonCardContent, AddBookshelfForm, IonFab, IonFabButton, IonActionSheet, IonAlert, IonLoading, HelpNote],
  templateUrl: './ui-view-overlay.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-view-overlay.css',
})
export class UiViewOverlay {
  protected showBookshelfForm = signal(false);
  protected bookshelfToEdit = signal<Bookshelf | undefined>(undefined);

  protected bookshelfService = inject(BookshelfService);
  protected libraryService = inject(LibraryService);
  protected ViewMode = ViewMode;

  protected showEditOptionsSheet = signal(false);
  protected editOptionsSheetButtons: ActionSheetButton[] = [
    { text: 'Zmień nazwę i szerokość półek', icon: 'text', data: { action: 'change-name-and-book-width' }, 
      handler: () => {
        this.showEditBookshelfForm();
      }
    },
    { text: 'Edytuj książki i półki', icon: 'pencil', data: { action: 'edit-books'}, cssClass: ['buttonSuccess'],
      handler: () => {
        this.enableEditMode();
      }
    },
    { text: 'Usuń', role: 'destructive', icon: 'trash-outline', data: { action: 'delete'}, cssClass: ['buttonDanger'], 
      handler: () => {
        this.tryDeleteBookshelf();
      }
    }
  ];

  protected showBookshelfDeletingAlert = signal(false);
  protected bookshelfDeletingAlertButtons: AlertButton[] = [
    {text: 'Anuluj',role: 'cancel',handler: () => {this.showBookshelfDeletingAlert.set(false)},},
    {text: 'Usuń',role: 'confirm',handler: () => {this.deleteBookshelf()}, cssClass: ['buttonDanger']}
  ];
  protected bookshelfDeletingAlertMessage = signal('');
  protected isBusyDeletingBookshelf = signal(false);

  protected disablePreviousButton = computed<boolean>(() => {
    const bookshelf = this.bookshelfService.activeBookshelf();
    if (!bookshelf) return false;
    return bookshelf.order === 1;
  });
  protected disableNextButton = computed<boolean>(() => {
    const bookshelf = this.bookshelfService.activeBookshelf();
    const allBookshelves = this.bookshelfService.availableBookshelves;
    if(!bookshelf || allBookshelves.error() || !allBookshelves.hasValue()) return false;
    return bookshelf.order === allBookshelves.value().length;
  });

  protected helpNoteText = computed<HelpNoteText[] | undefined>(() => {
    // Edit bookshelf text
    if(this.showBookshelfForm() && this.bookshelfToEdit() !== undefined){
      return [
        {text: 'Edytujesz regał. Możesz zmienić:', types: [HelpNoteTextType.Primary, HelpNoteTextType.Bold]},
        
        {text: '- nazwę', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]},
        {text: ' (np. Regał salon 1)', types: [HelpNoteTextType.Medium, HelpNoteTextType.Inline]},

        {text: '- szerokość', types: [HelpNoteTextType.Normal]},
        {text: '', types: [HelpNoteTextType.Spacer]},
        {text: 'Pamiętaj, że szerokość podawana jest w liczbie książek.', types: [HelpNoteTextType.Medium]},
        {text: '(notatka pod suwakiem szerokości)', types: [HelpNoteTextType.Medium, HelpNoteTextType.Small]},
      ];
    }

    // Add bookshelf text
    if(this.showBookshelfForm() && this.bookshelfToEdit() === undefined){
      return [
        {text: 'Dodajesz nowy regał. Musisz podać:', types: [HelpNoteTextType.Primary, HelpNoteTextType.Bold]},

        {text: '- nazwę', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]},
        {text: ' (np. Regał salon 1, Fantastyka)', types: [HelpNoteTextType.Medium, HelpNoteTextType.Inline]},

        {text: '- liczbę półek', types: [HelpNoteTextType.Normal]},
        {text: '- szerokość', types: [HelpNoteTextType.Normal]},
        {text: '', types: [HelpNoteTextType.Spacer]},
        {text: 'Pamiętaj, że szerokość podawana jest w liczbie książek.', types: [HelpNoteTextType.Medium]},
        {text: '(notatka pod suwakiem szerokości)', types: [HelpNoteTextType.Medium, HelpNoteTextType.Small]},
      ];
    }

    // Looking at bookshelf text
    if((this.bookshelfService.activeBookshelf() || this.bookshelfService.selectedBookshelf.isLoading()) && this.bookshelfService.viewMode() === ViewMode.View && this.bookshelfService.selectedBookId() === undefined){
      return [
        {text: 'Witaj w swojej bibliotece!', types: [HelpNoteTextType.Primary, HelpNoteTextType.Bold]},
        {text: '', types: [HelpNoteTextType.Spacer]},

        {text: '- Kliknij książkę, aby zobaczyć informacje o niej. Następnie przesuń palcem w lewo lub w prawo, aby wybrać kolejną', types: [HelpNoteTextType.Normal]},
        {text: '', types: [HelpNoteTextType.SmallSpacer]},

        {text: '- Aby edytować regał lub znajdujące się na nim książki kliknij ', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]},
        {text: 'przycisk ', types: [HelpNoteTextType.Success, HelpNoteTextType.Inline]},
        {text: 'znajdujący się na górze ekranu, obok nazwy regału', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]},
        {text: '', types: [HelpNoteTextType.SmallSpacer]},

        {text: '- Aby dodać nowy regał kliknij ', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]},
        {text: 'przycisk ', types: [HelpNoteTextType.Success, HelpNoteTextType.Inline]},
        {text: 'w prawym dolnym rogu', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]},
        {text: '', types: [HelpNoteTextType.SmallSpacer]},

        {text: '- Aby zmienić regał, użyj ', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]},
        {text: 'strzałek ', types: [HelpNoteTextType.Primary, HelpNoteTextType.Inline]},
        {text: 'znajdujących się na górze ekranu', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]},
      ];
    }

    // No bookshelves
    if(!this.bookshelfService.activeBookshelf() && !this.showBookshelfForm()){
      return [
        {text: 'Gratulacje, znalazłeś mnie!', types: [HelpNoteTextType.Primary, HelpNoteTextType.Bold]},
        {text: '', types: [HelpNoteTextType.Spacer]},

        {text: 'Aby dodać swój pierwszy regał, kliknij ', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]},
        {text: 'przycisk ', types: [HelpNoteTextType.Success, HelpNoteTextType.Inline]},
        {text: 'w prawym dolnym rogu', types: [HelpNoteTextType.Normal, HelpNoteTextType.Inline]},
      ];
    }

    return undefined;
  });

  constructor(private platform: Platform, private destroyRef: DestroyRef){
    addIcons({arrowUndo, pencil, arrowBackOutline, arrowForwardOutline, addOutline, trashOutline, text, gitCommit, options, addCircle});
    const backButtonSub = this.platform.backButton.subscribeWithPriority(20, (processNextHandler) => {
      if(this.showBookshelfForm()){
        this.showBookshelfForm.set(false);
        return;
      }

      if(this.bookshelfService.selectedBookId()){
        this.unselectObject();
        return;
      }
      processNextHandler();
    })

    destroyRef.onDestroy(() => {
      backButtonSub.unsubscribe();
    })
  }

  enableEditMode() {
    this.bookshelfService.enterEditMode();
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

  changeBookshelf(offset: number) {
    const bookshelves = this.bookshelfService.availableBookshelves;
    const currentBookshelfId = this.bookshelfService.selectedBookshelfId();
    if(bookshelves.error() || bookshelves.isLoading() || !bookshelves.hasValue() || !currentBookshelfId) return;
    const value = bookshelves.value();

    const currentBookshelfOrder = value.find((b) => b.id === currentBookshelfId)?.order;
    if (!currentBookshelfOrder) return;

    const nextBookshelf = value.find((b) => b.order === currentBookshelfOrder + offset);
    if (!nextBookshelf) return;

    this.bookshelfService.selectedBookshelfId.set(nextBookshelf.id);
  }

  tryDeleteBookshelf() {
    const bookshelf = this.bookshelfService.activeBookshelf();
    if (!bookshelf) return;

    const bookCount = bookshelf.shelves.reduce((sum, shelf) => sum + shelf.shelfBooks.length, 0);

    const alertMessage = `Czy na pewno chcesz usunąć regał '${bookshelf.name}' ${this.getCorrectBooksSpelling(bookCount, 'na nim ')}`;
    this.bookshelfDeletingAlertMessage.set(alertMessage);
    this.showBookshelfDeletingAlert.set(true);
  }

  async deleteBookshelf() {
    const bookshelf = this.bookshelfService.activeBookshelf();
    if (!bookshelf) return;

    this.isBusyDeletingBookshelf.set(true);
    try {
      await this.bookshelfService.deleteBookshelf(bookshelf);
    } finally {
      this.isBusyDeletingBookshelf.set(false);
    }
  }

  onEditingOptionsSheetSelected(event: CustomEvent<OverlayEventDetail>) {
    this.showEditOptionsSheet.set(false);
    // const selected = event.detail.data?.action as string | undefined;
  }

  showEditBookshelfForm() {
    const editBookshelf = this.bookshelfService.activeBookshelf();
    if (editBookshelf) {
      this.bookshelfToEdit.set(editBookshelf);
      this.showBookshelfForm.set(true);
    }
  }

  showAddBookshelfForm() {
    this.bookshelfToEdit.set(undefined);
    this.showBookshelfForm.set(true);
  }

  onBookshelfEdited() {
    this.bookshelfService.availableBookshelves.reload();
    this.bookshelfService.selectedBookshelf.reload();
    this.showBookshelfForm.set(false);
  }

  onBookshelfAdded(bookshelf: Bookshelf) {
    this.bookshelfService.availableBookshelves.reload();
    this.bookshelfService.selectedBookshelfId.set(bookshelf.id);
    this.showBookshelfForm.set(false);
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

  onDbChange(){
    this.bookshelfService.selectedBookshelf.reload();
  }
}
