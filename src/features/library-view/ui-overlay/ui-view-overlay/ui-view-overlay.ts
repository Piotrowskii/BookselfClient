import { Component, computed, inject, signal } from '@angular/core';
import { LibraryService } from '../../../../core/services/library-service';
import { IonButton, IonIcon, IonCard, IonCardTitle, IonCardContent, IonFab, IonFabButton, IonFabList, IonActionSheet, ActionSheetButton, IonAlert, IonLoading, AlertButton } from '@ionic/angular/standalone';
import { BookCard } from '../book-card/book-card';
import { addIcons } from 'ionicons';
import { addOutline, arrowBackOutline, arrowForwardOutline, arrowUndo, gitCommit, options, pencil, text, trashOutline } from 'ionicons/icons';
import { BookshelfService } from '../../../../core/services/bookshelf-service';
import { ViewMode } from '../../../../enums/library/view-mode';
import { SelectionType } from '../../../../enums/library/selection-type';
import { AddBookshelfForm } from '../add-bookshelf-form/add-bookshelf-form';
import { Bookshelf } from '../../../../database/entities/bookshelf.entity';
import type { OverlayEventDetail } from '@ionic/core';


@Component({
  selector: 'library-ui-view-overlay',
  imports: [IonButton, IonIcon, BookCard, IonCard, IonCardTitle, IonCardContent, AddBookshelfForm, IonFab, IonFabButton, IonActionSheet, IonAlert, IonLoading],
  templateUrl: './ui-view-overlay.html',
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
  ]

  protected showBookshelfDeletingAlert = signal(false);
  protected bookshelfDeletingAlertButtons: AlertButton[] = [
    {text: 'Anuluj',role: 'cancel',handler: () => {this.showBookshelfDeletingAlert.set(false)},},
    {text: 'Usuń',role: 'confirm',handler: () => {this.deleteBookshelf()}, cssClass: ['buttonDanger']}
  ];
  protected bookshelfDeletingAlertMessage = signal('');
  protected isBusyDeletingBookshelf = signal(false);

  protected disablePreviousButton = computed<boolean>(() => {
    const bookshelf = this.bookshelfService.activeBookshelf();
    if(!bookshelf) return false;
    return bookshelf.order === 1;
  });
  protected disableNextButton = computed<boolean>(() => {
    const bookshelf = this.bookshelfService.activeBookshelf();
    const allBookshelves = this.bookshelfService.availableBookshelves;
    if(!bookshelf || allBookshelves.error() || !allBookshelves.hasValue()) return false;
    return bookshelf.order === allBookshelves.value().length;
  });

  constructor(){
    addIcons({arrowUndo, pencil, arrowBackOutline, arrowForwardOutline, addOutline, trashOutline, text, gitCommit, options});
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

  tryDeleteBookshelf(){
    const bookshelf = this.bookshelfService.activeBookshelf();
    if(!bookshelf) return;

    const bookCount = bookshelf.shelves.reduce(
      (sum, shelf) => sum + shelf.shelfBooks.length,
      0
    );

    const alertMessage = `Czy na pewno chcesz usunąć regał '${bookshelf.name}' ${this.getCorrectBooksSpelling(bookCount, 'na nim ')}`;
    this.bookshelfDeletingAlertMessage.set(alertMessage);
    this.showBookshelfDeletingAlert.set(true);
  }
  
  async deleteBookshelf(){
    const bookshelf = this.bookshelfService.activeBookshelf();
    if(!bookshelf) return;

    this.isBusyDeletingBookshelf.set(true);
    try{
      await this.bookshelfService.deleteBookshelf(bookshelf);
    }
    finally{
      this.isBusyDeletingBookshelf.set(false);
    }
  }

  onEditingOptionsSheetSelected(event: CustomEvent<OverlayEventDetail>){
    this.showEditOptionsSheet.set(false);
    // const selected = event.detail.data?.action as string | undefined;
  }

  showEditBookshelfForm(){
    const editBookshelf = this.bookshelfService.activeBookshelf();
    if(editBookshelf){
      this.bookshelfToEdit.set(editBookshelf);
      this.showBookshelfForm.set(true);
    }
  }

  showAddBookshelfForm(){
    this.bookshelfToEdit.set(undefined);
    this.showBookshelfForm.set(true);
  }

  onBookshelfEdited(){
    this.bookshelfService.availableBookshelves.reload();
    this.bookshelfService.selectedBookshelf.reload();
    this.showBookshelfForm.set(false);
  }

  onBookshelfAdded(bookshelf: Bookshelf){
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
}
