import { Component, effect, inject, output, resource, signal } from '@angular/core';
import { form, max, min, required, validate, validateAsync, FormField, FormRoot } from '@angular/forms/signals';
import { BookshelfRepository } from '../../../../database/repositories/bookshelf-repository';
import { IonCard, IonCardTitle, IonInput, IonItem, IonRange, IonText, IonCardContent, IonButton, IonContent } from '@ionic/angular/standalone';
import { Shelf } from '../../../../database/entities/shelf.entity';
import { Bookshelf } from '../../../../database/entities/bookshelf.entity';
import { ShelfRepository } from '../../../../database/repositories/shelf-repository';

export interface AddBookshelfModel {
  name: string;
  bookWidth: number;
  numberOfShelves: number;
}

@Component({
  selector: 'library-ui-add-bookshelf-form',
  imports: [IonCard, IonInput, FormField, IonButton, IonText, IonRange, IonCardTitle, IonCardContent, FormRoot],
  templateUrl: './add-bookshelf-form.html',
  styleUrl: './add-bookshelf-form.css',
})
export class AddBookshelfForm {
  public onBookshelfAdded = output<Bookshelf>();
  public onClose = output<void>();

  private bookshelfRepo = inject(BookshelfRepository);
  private shelfRepo = inject(ShelfRepository);
  private addBookshelfModel = signal<AddBookshelfModel>({
    name: '',
    bookWidth: 5,
    numberOfShelves: 1,
  })

  protected isNameTakenWarning = resource({
    params: () => {
      const name =  this.addForm.name().value();
      return name === '' ? undefined : {name: name.trim()};
    },
    loader: ({params}) => this.bookshelfRepo.isNameTaken(params.name)
  }) 

  protected addForm = form(this.addBookshelfModel, (schemaPath) => {
    required(schemaPath.name, {message: "Nazwa jest wymagana"});
    required(schemaPath.bookWidth);
    min(schemaPath.bookWidth, 5, {message: "Szerokośc musi być pomiędzy 5 a 30"});
    max(schemaPath.bookWidth, 30, {message: "Szerokośc musi być pomiędzy 5 a 30"});
    min(schemaPath.numberOfShelves, 1, {message: "Liczba półek musi być pomiędzy 1 a 15"});
    max(schemaPath.numberOfShelves, 15, {message: "Liczba półek musi być pomiędzy 1 a 15"});

  },{
    submission: {
      action: async (addForm) => {
        const form = addForm().value();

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

  rangePinFormatter(value: number){
    return `${value}`;
  }
}
