import { Component, inject, input, output, resource } from '@angular/core';
import { MemberBookRepository } from '../../../../database/repositories/member-book-repository';
import { IonImg, IonCard, IonButton, IonIcon } from '@ionic/angular/standalone';
import { BookPlaceholder } from '../../../../shared/book-placeholder/book-placeholder';
import { addIcons } from 'ionicons';
import { addOutline, moveOutline } from 'ionicons/icons';
import { CdkDrag, CdkDropList, CdkDragHandle } from '@angular/cdk/drag-drop';
import { MemberBook } from '../../../../database/entities/member-book.entity';
import { CdkDragStart, CdkDragEnd } from '@angular/cdk/drag-drop';
import { BookshelfService } from '../../../../core/services/bookshelf-service';
import { ViewMode } from '../../../../enums/library/view-mode';

@Component({
  selector: 'library-ui-add-shelf-books-sheet',
  imports: [BookPlaceholder, IonCard, IonButton, IonIcon, CdkDrag, CdkDropList, CdkDragHandle],
  templateUrl: './add-shelf-books-sheet.html',
  styleUrl: './add-shelf-books-sheet.css',
})
export class AddShelfBooksSheet {
  public isOpen = input.required<boolean>();
  public toggle = output<boolean>();

  private memberBookRepo = inject(MemberBookRepository);

  protected bookshelfService = inject(BookshelfService);
  protected ViewMode = ViewMode;

  protected booksToAdd = resource({
    loader: ({params}) => this.memberBookRepo.getAllWithoutShelfBooks()
  })

  constructor(){
    addIcons({addOutline, moveOutline});
  }
  
  onBookDragStart(book: MemberBook, event: CdkDragStart){
    this.bookshelfService.selectBookForAdding(book.id);
  }

  //possible race condition with the shelf
  async onBookDragEnd(event: CdkDragEnd){
    this.bookshelfService.unselectBookForAdding();
  }
}
