import { Component, computed, effect, inject, input, output, resource, signal } from '@angular/core';
import { disabled, form, FormField, FormRoot, max, min, pattern, required, validate, validateAsync } from '@angular/forms/signals';
import { IonButton, IonCard, IonCardContent, IonCardTitle, IonInput, IonText, IonIcon } from '@ionic/angular';
import { MemberBook } from '../../../database/entities/member-book.entity';
import { MemberBookRepository } from '../../../database/repositories/member-book-repository';
import { IonInputHelpers } from '../../../helpers/ion-input-helpers';
import { MaskitoDirective } from '@maskito/angular';
import { addIcons } from 'ionicons';
import { informationCircleOutline } from 'ionicons/icons';

export interface EditMemberBookModel {
  title: string;
  author: string;
  numberOfCopies: number;
}

@Component({
  imports: [IonInput, IonText, IonCard, IonCardContent, IonCardTitle, IonButton, FormRoot, FormField, MaskitoDirective, IonIcon],
  selector: 'app-edit-member-book-form',
  styleUrl: './edit-member-book-form.css',
  templateUrl: './edit-member-book-form.html',
})
export class EditMemberBookForm {
  public onClose = output<void>();
  public onMemberBookEdited = output<MemberBook>();
  public book = input.required<MemberBook>();

  private editMemberBookModel = signal<EditMemberBookModel>({
    title: '',
    author: '',
    numberOfCopies: 1,
  });
  private memberBookRepo = inject(MemberBookRepository);
  private numberOfShelfBooks = resource({
    params: () => ({bookId: this.book().id}),
    loader: ({ params }) => this.memberBookRepo.countPlacedShelfBooks(params.bookId),
  });

  protected hasIsbnNumber = computed(() => {
    return this.book().isbn !== null;
  })
  protected InputHelpers = IonInputHelpers;
  protected editForm = form(this.editMemberBookModel, (schemaPath) => {
    required(schemaPath.title, {message: "Tytuł jest wymagany"});
    required(schemaPath.author, {message: "Autor jest wymagany"});
    disabled(schemaPath.title, {when: () => this.hasIsbnNumber()});
    disabled(schemaPath.author, {when: () => this.hasIsbnNumber()});
    min(schemaPath.numberOfCopies, 0, { message: 'Nie może być ujemna' });
    max(schemaPath.numberOfCopies, 999, { message: 'Maksimum 999' });
    validate(schemaPath.numberOfCopies, ({ value, valueOf }) => {
      const placedCount = this.numberOfShelfBooks.hasValue() ? this.numberOfShelfBooks.value() : 0;
      if(value() < placedCount){
        return {kind: 'wrongCopiesCount', message: `Na półkach umieszczono już ${placedCount} egz.`};
      }
      
      return null;
    });
  },{
    submission: {
      action: async (editForm) => {
        const form = editForm().value();

        const book = this.book();

        if(!this.hasIsbnNumber()){
          book.title = form.title.trim();
          book.authors = form.author.split(',').map(author => author.trim()).filter(author => author.length > 0);
        }
        book.numberOfCopies = form.numberOfCopies;

        const newBook = await this.memberBookRepo.save(book);
        this.onMemberBookEdited.emit(newBook);
        this.onClose.emit();
      }
    }
  });

  constructor(){
    addIcons({informationCircleOutline});

    effect(() => {
      const memberBook = this.book();
      
      this.editForm.title().value.set(memberBook.title);
      this.editForm.author().value.set(memberBook.authors.join(', '));
      this.editForm.numberOfCopies().value.set(memberBook.numberOfCopies);

    });
  }

}
