import { Component, inject } from '@angular/core';
import { LibraryService } from '../../../../core/services/library-service';
import { IonButton, IonIcon } from '@ionic/angular/standalone';
import { BookCard } from '../book-card/book-card';
import { addIcons } from 'ionicons';
import { arrowUndo, pencil } from 'ionicons/icons';
import { LibraryMode } from '../../../../enums/library/library-mode';
import { LibraryEditService } from '../../../../core/services/library-edit-service';
import { LibraryEditMode } from '../../../../enums/library/library-edit-mode';

@Component({
  selector: 'library-ui-view-overlay',
  imports: [IonButton, IonIcon, BookCard],
  templateUrl: './ui-view-overlay.html',
  styleUrl: './ui-view-overlay.css',
})
export class UiViewOverlay {
  private libEditService = inject(LibraryEditService);
  protected libraryService = inject(LibraryService);
 

  constructor(){
    addIcons({arrowUndo, pencil});
  }

  enableEditMode(){
    this.libraryService.libraryMode.set(LibraryMode.Edit);
    this.libEditService.editMode.set(LibraryEditMode.Edit);
  }
}
