import { Component, effect, inject, input, output, resource } from '@angular/core';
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
import { Router } from '@angular/router';

@Component({
  selector: 'library-ui-add-shelf-books-sheet',
  imports: [BookPlaceholder, IonCard, IonButton, IonIcon, CdkDrag, CdkDropList, CdkDragHandle],
  templateUrl: './add-shelf-books-sheet.html',
  styleUrl: './add-shelf-books-sheet.css',
})
export class AddShelfBooksSheet {
  public isOpen = input.required<boolean>();
  public bookshelfId = input.required<string | undefined>();
  public toggle = output<boolean>();

  private memberBookRepo = inject(MemberBookRepository);

  protected bookshelfService = inject(BookshelfService);
  protected ViewMode = ViewMode;
  
  protected booksOnOtherBookshelves = resource({
    params: () => {
      const bookshelfId = this.bookshelfId();
      if(!bookshelfId) return undefined;
      return {bookshelfId: bookshelfId}
    },
    loader: ({params}) => this.memberBookRepo.getAllWithShelfBooksOnOtherBookshelves(params.bookshelfId)
  })

  protected booksToAdd = resource({
    params: () => {
      const bookshelf = this.bookshelfService.activeBookshelf();
      const otherBooks = this.booksOnOtherBookshelves.hasValue() ? this.booksOnOtherBookshelves.value() : undefined;
      if(!bookshelf || !otherBooks) return undefined;

      const ids = bookshelf.shelves
        .flatMap(sh => sh.shelfBooks)
        .map(sb => sb.memberBookId);

      return {possibleIds: ids, booksOnOtherBookshelvesIds: otherBooks.map(mb => mb.id)}
    },
    loader: async ({params}) => {
      const possibleMemberBooks = await this.memberBookRepo.getAllNotIn(params.possibleIds);
      return possibleMemberBooks.filter(mb => !params.booksOnOtherBookshelvesIds.includes(mb.id));
    }
  })

  constructor(private router: Router){
    addIcons({addOutline, moveOutline});
  }
  
  onBookDragStart(book: MemberBook, event: CdkDragStart){
    this.bookshelfService.selectBookForAdding(book.id);
  }

  //possible race condition with the shelf
  async onBookDragEnd(event: CdkDragEnd){
    this.bookshelfService.unselectBookForAdding();
  }

  goToBookList(){
    this.router.navigate(['home/book-list']);
  }
}
