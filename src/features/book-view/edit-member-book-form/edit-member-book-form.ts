import { Component, effect, inject, input, output, signal } from '@angular/core';
import { form, FormField, FormRoot, pattern, required } from '@angular/forms/signals';
import { IonButton, IonCard, IonCardContent, IonCardTitle, IonInput, IonText } from '@ionic/angular';
import { MemberBook } from '../../../database/entities/member-book.entity';
import { MemberBookRepository } from '../../../database/repositories/member-book-repository';
import { IonInputHelpers } from '../../../helpers/ion-input-helpers';
import { MaskitoDirective } from '@maskito/angular';

export interface EditMemberBookModel {
  title: string;
  author: string;
}

@Component({
  imports: [IonInput, IonText, IonCard, IonCardContent, IonCardTitle, IonButton, FormRoot, FormField, MaskitoDirective],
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
  });
  private memberBookRepo = inject(MemberBookRepository);

  protected InputHelpers = IonInputHelpers;
  protected editForm = form(this.editMemberBookModel, (schemaPath) => {
    required(schemaPath.title, {message: "Tytuł jest wymagany"});
    required(schemaPath.author, {message: "Autor jest wymagany"});
  },{
    submission: {
      action: async (editForm) => {
        const form = editForm().value();

        const book = this.book();

        book.title = form.title.trim();
        book.authors = form.author.split(",").map(author => author.trim());

        const newBook = await this.memberBookRepo.save(book);
        this.onMemberBookEdited.emit(newBook);
        this.onClose.emit();
      }
    }
  });

  constructor(){
    effect(() => {
      const memberBook = this.book();
      
      this.editForm.title().value.set(memberBook.title);
      this.editForm.author().value.set(memberBook.authors.join(', '));
      
    });
  }

}
