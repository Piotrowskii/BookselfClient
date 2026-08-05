import { Component, inject } from '@angular/core';
import { LibraryService } from '../../../../core/services/library-service';
import { IonButton, IonIcon } from '@ionic/angular/standalone';
import { BookCard } from '../book-card/book-card';
import { addIcons } from 'ionicons';
import { arrowUndo, pencil } from 'ionicons/icons';
import { BookshelfService } from '../../../../core/services/bookshelf-service';
import { ViewMode } from '../../../../enums/library/view-mode';
import { SelectionType } from '../../../../enums/library/selection-type';

@Component({
  selector: 'library-ui-view-overlay',
  imports: [IonButton, IonIcon, BookCard],
  templateUrl: './ui-view-overlay.html',
  styleUrl: './ui-view-overlay.css',
})
export class UiViewOverlay {
  protected bookshelfService = inject(BookshelfService);
  protected libraryService = inject(LibraryService);

  constructor(){
    addIcons({arrowUndo, pencil});
  }

  enableEditMode(){
    this.bookshelfService.viewMode.set(ViewMode.Edit);
  }

  unselectObject(){
    const selected = this.libraryService.selectedObject();
    this.libraryService.unselectObject();

    if(selected === undefined) return;
    switch(selected.type){
      case SelectionType.Book:
        this.bookshelfService.selectedBook.set(undefined);
        break;
    }
  }
}
