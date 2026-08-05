import { Component, inject } from '@angular/core';
import { LibraryService } from '../../../../core/services/library-service';
import { LibraryMode } from '../../../../enums/library/library-mode';
import { SelectionType } from '../../../../enums/library/selection-type';
import { IonButton, IonIcon } from '@ionic/angular/standalone';
import {addIcons} from 'ionicons';
import { arrowUndo, closeOutline, saveOutline, swapHorizontalOutline, trashBinOutline } from 'ionicons/icons';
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
    addIcons({saveOutline, closeOutline, trashBinOutline, swapHorizontalOutline, arrowUndo});
  }

  cancelBookSelection(){
    this.libraryService.unselectObject();
  }

  cancelBookOrderMovement(){

  }

  enableBookOrderMovement(){

  }

  removeBook(){

  }

  saveBookOrder(){

  }

  saveChanges(){

  }

  discardChanges(){
    this.libraryService.libraryMode.set(LibraryMode.View);
    this.libEditService.editMode.set(LibraryEditMode.Disabled);
  }
}
