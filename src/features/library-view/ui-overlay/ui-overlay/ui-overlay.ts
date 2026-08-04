import { Component, inject } from '@angular/core';
import { LibraryService } from '../../../../core/services/library-service';
import { addIcons } from 'ionicons';
import { arrowUndo, arrowUndoOutline } from 'ionicons/icons';
import { LibraryMode } from '../../../../enums/library/library-mode';
import { UiViewOverlay } from "../ui-view-overlay/ui-view-overlay";
import { UiEditOverlay } from "../ui-edit-overlay/ui-edit-overlay";
import { IonButton, IonIcon } from '@ionic/angular/standalone';

@Component({
  selector: 'library-ui-overlay',
  imports: [UiViewOverlay, UiEditOverlay],
  templateUrl: './ui-overlay.html',
  styleUrl: './ui-overlay.css',
})
export class UiOverlay {
  protected libraryService = inject(LibraryService);
  protected readonly LibraryMode = LibraryMode;
}
