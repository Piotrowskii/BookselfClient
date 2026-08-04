import { computed, effect, inject, Injectable, resource, signal } from '@angular/core';
import { LibraryService } from './library-service';
import { Bookshelf } from '../../database/entities/bookshelf.entity';
import { LibraryEditMode } from '../../enums/library/library-edit-mode';
import { BookshelfRepository } from '../../database/repositories/bookshelf-repository';

@Injectable({
  providedIn: 'root',
})
export class LibraryEditService {
  public editMode = signal(LibraryEditMode.Edit);

  private libraryService = inject(LibraryService);
  private bookshelfRepository = inject(BookshelfRepository);

  private savedBookshelf = resource({
    params: () => {
      const selected = this.libraryService.selectedBookshelf();
      return selected ? {idAndName: selected} : undefined;
    },
    loader: ({params}) => this.bookshelfRepository.getOneWithBooks(params.idAndName.id)
  });

  private activeBookshelf = resource({
    params: () => {
      const selected = this.libraryService.selectedBookshelf();
      return selected ? {idAndName: selected} : undefined;
    },
    loader: ({params}) => this.bookshelfRepository.getOneWithBooks(params.idAndName.id)
  });
}
