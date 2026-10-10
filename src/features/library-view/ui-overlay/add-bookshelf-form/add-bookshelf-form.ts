import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, resource, signal } from '@angular/core';
import { form, max, min, required, validate, validateAsync, FormField, FormRoot } from '@angular/forms/signals';
import { BookshelfRepository } from '../../../../database/repositories/bookshelf-repository';
import { IonCard, IonCardTitle, IonInput, IonItem, IonRange, IonText, IonCardContent, IonButton, IonContent } from '@ionic/angular';
import { Shelf } from '../../../../database/entities/shelf.entity';
import { Bookshelf } from '../../../../database/entities/bookshelf.entity';
import { ShelfRepository } from '../../../../database/repositories/shelf-repository';
import { IonInputHelpers } from '../../../../helpers/ion-input-helpers';
import { MaskitoDirective } from '@maskito/angular';

export interface AddBookshelfModel {
  name: string;
  bookWidth: number;
  numberOfShelves: number;
}

@Component({
  selector: 'library-ui-add-bookshelf-form',
  imports: [IonCard, IonInput, FormField, IonButton, IonText, IonRange, IonCardTitle, IonCardContent, FormRoot, MaskitoDirective],
  templateUrl: './add-bookshelf-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './add-bookshelf-form.css',
})
export class AddBookshelfForm {
  public onBookshelfAdded = output<Bookshelf>();
  public onBookshelfEdited = output<void>();
  public onClose = output<void>();
  public bookshelfToEdit = input<Bookshelf | undefined>(undefined);

  private bookshelfRepo = inject(BookshelfRepository);
  private shelfRepo = inject(ShelfRepository);
  private addBookshelfModel = signal<AddBookshelfModel>({
    name: '',
    bookWidth: 5,
    numberOfShelves: 1,
  });

  protected isInEditMode = computed(() => {
    return this.bookshelfToEdit() !== undefined;
  });
  protected isNameTakenWarning = resource({
    params: () => {
      const name =  this.addForm.name().value();
      return name === '' ? undefined : {name: name.trim()};
    },
    loader: async ({ params }) => {
      const editBookshelf = this.bookshelfToEdit();
      if(editBookshelf){
        if(editBookshelf.name.trim() === params.name) return false;
      }
      return await this.bookshelfRepo.isNameTaken(params.name);
    }
  }) 

  protected InputHelpers = IonInputHelpers;
  protected addForm = form(this.addBookshelfModel, (schemaPath) => {
    required(schemaPath.name, {message: "Nazwa jest wymagana"});
    required(schemaPath.bookWidth);
    min(schemaPath.bookWidth, 5, {message: "Szerokośc musi być pomiędzy 5 a 25"});
    max(schemaPath.bookWidth, 25, {message: "Szerokośc musi być pomiędzy 5 a 25"});

    validate(schemaPath.numberOfShelves, ({value, valueOf}) => {
      const numberOfShelves = value();
      if(this.isInEditMode()) return null;
      if (numberOfShelves < 1 || numberOfShelves > 15) return {kind: 'min-max', message: 'Liczba półek musi być pomiędzy 1 a 15'};
      return null;
    });
  },{
    submission: {
      action: async (addForm) => {
        const form = addForm().value();
        const bookshelfToEdit = this.bookshelfToEdit();

        // Editing bookshelf
        if(this.isInEditMode() && bookshelfToEdit){
          bookshelfToEdit.name = form.name;
          bookshelfToEdit.bookWidth = form.bookWidth;
          await this.bookshelfRepo.save([bookshelfToEdit]);
          this.onBookshelfEdited.emit();
          return;
        }


        // Adding bookshelf
        const maxOrder = await this.bookshelfRepo.getMaxOrder() ?? 0;
        const newBookshelf = Bookshelf.create({
          name: form.name.trim(),
          order: maxOrder + 1,
          bookWidth: form.bookWidth
        })

        const savedBookshelf = (await this.bookshelfRepo.save([newBookshelf]))[0];

        const newShelves: Shelf[] = [];
        for(let i = 1; i < form.numberOfShelves + 1; i++){
          newShelves.push(Shelf.create({
            order: i,
            bookshelfId: savedBookshelf.id
          }))
        }

          await this.shelfRepo.save(newShelves);

        this.onBookshelfAdded.emit(savedBookshelf);
      }
    }
  });

  constructor() {
    // change current values for editing
    effect(() => {
      const bookshelfToEdit = this.bookshelfToEdit();
      if (bookshelfToEdit) {
        this.addForm.name().value.set(bookshelfToEdit.name);
        this.addForm.bookWidth().value.set(bookshelfToEdit.bookWidth);
      }
    });
  }

  rangePinFormatter(value: number) {
    return `${value}`;
  }
}
