import { Component, inject, input, output, resource } from '@angular/core';
import { MemberBookRepository } from '../../../../database/repositories/member-book-repository';

@Component({
  selector: 'library-ui-add-shelf-books-sheet',
  imports: [],
  templateUrl: './add-shelf-books-sheet.html',
  styleUrl: './add-shelf-books-sheet.css',
})
export class AddShelfBooksSheet {
  public isOpen = input.required<boolean>();
  public toggle = output<boolean>();

  private memberBookRepo = inject(MemberBookRepository);

  protected booksToAdd = resource({
    loader: ({params}) => this.memberBookRepo.getAllWithoutShelfBooks()
  })
}
