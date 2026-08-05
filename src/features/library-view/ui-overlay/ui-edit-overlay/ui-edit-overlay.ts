import { Component, inject } from '@angular/core';
import { LibraryService } from '../../../../core/services/library-service';
import { LibraryMode } from '../../../../enums/library/library-mode';
import { SelectionType } from '../../../../enums/library/selection-type';
import { IonButton, IonIcon } from '@ionic/angular/standalone';
import {addIcons} from 'ionicons';
import { arrowDown, arrowDownOutline, arrowUndo, arrowUpOutline, closeOutline, saveOutline, swapHorizontalOutline, trashBinOutline } from 'ionicons/icons';
import { LibraryEditService } from '../../../../core/services/library-edit-service';
import { LibraryEditMode } from '../../../../enums/library/library-edit-mode';
import { BookCard } from "../book-card/book-card";

@Component({
  selector: 'library-ui-edit-overlay',
  imports: [IonButton, IonIcon, BookCard],
  templateUrl: './ui-edit-overlay.html',
  styleUrl: './ui-edit-overlay.css',
})
export class UiEditOverlay {
  protected libraryService = inject(LibraryService);
  protected libEditService = inject(LibraryEditService);
  protected LibraryMode = LibraryMode;
  protected SelectionType = SelectionType;
  protected LibraryEditMode = LibraryEditMode;

  constructor(){
    addIcons({saveOutline, closeOutline, trashBinOutline, swapHorizontalOutline, arrowUndo, arrowUpOutline, arrowDownOutline});
  }

  changeBookOrderUp(){

  }

  changeBookOrderDown(){

  }

  saveBookOrder(){

  }

  cancelBookOrder(){
    this.libEditService.cancelBookOrderChange();
  }

  cancelBookSelection(){
    this.libraryService.unselectObject();
  }

  enableBookOrderMovement(){
    const selectedBook = this.libraryService.selectedBook();
    if(selectedBook === undefined) return;
    this.libEditService.selectBookForOrderChange(selectedBook);
  }

  removeBook(){

  }

  saveChanges(){

  }

  discardChanges(){
    this.libraryService.libraryMode.set(LibraryMode.View);
    this.libEditService.editMode.set(LibraryEditMode.Disabled);
  }
}
