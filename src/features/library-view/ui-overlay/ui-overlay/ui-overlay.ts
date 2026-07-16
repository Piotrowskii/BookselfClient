import { Component, inject } from '@angular/core';
import { LibraryService } from '../../../../core/services/library-service';
import { BookCard } from '../book-card/book-card';

@Component({
  selector: 'library-ui-overlay',
  imports: [BookCard],
  templateUrl: './ui-overlay.html',
  styleUrl: './ui-overlay.css',
})
export class UiOverlay {
  protected libraryService = inject(LibraryService);
}
