import { Component, inject, output, ChangeDetectionStrategy } from '@angular/core';
import { MemberBookRepository } from '../../../database/repositories/member-book-repository';
import { IonButton } from '@ionic/angular/standalone';

@Component({
  selector: 'app-show-all-books-test',
  imports: [IonButton],
  templateUrl: './show-all-books-test.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './show-all-books-test.css',
})
export class ShowAllBooksTest {
  public resultEvent = output<Object>();

  private memberBookRepository = inject(MemberBookRepository);

  async showAllBooks() {
    let allBooks = await this.memberBookRepository.getAll();
    console.log(allBooks);
    this.resultEvent.emit(allBooks);
  }
}
