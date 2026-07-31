import { Component, inject } from '@angular/core';
import { LibraryService } from '../../../../core/services/library-service';
import { BookCard } from '../book-card/book-card';
import { IonButton, IonIcon } from "@ionic/angular/standalone";
import { addIcons } from 'ionicons';
import { arrowUndo, arrowUndoOutline } from 'ionicons/icons';

@Component({
  selector: 'library-ui-overlay',
  imports: [BookCard, IonButton, IonIcon],
  templateUrl: './ui-overlay.html',
  styleUrl: './ui-overlay.css',
})
export class UiOverlay {
  protected libraryService = inject(LibraryService);
  
  constructor(){
    addIcons({arrowUndo});
  }
}
