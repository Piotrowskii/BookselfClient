import { Component, EventEmitter, Output, signal } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonContent,
  IonItem,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonList,
} from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-add-book-form',
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    IonItem,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonList,
    FormsModule,
  ],
  templateUrl: './add-book-form.html',
  styleUrls: ['./add-book-form.css'],
})
export class AddBookForm {
  @Output() public closeForm = new EventEmitter<void>();

  protected title = signal('');
  protected author = signal('');
  protected status = signal('Nieprzeczytana');

  protected cancel() {
    this.closeForm.emit();
  }

  protected saveBook() {
    const newBook = {
      title: this.title(),
      author: this.author(),
      status: this.status(),
    };

    console.log('Zapisywanie nowej książki:', newBook);

    this.closeForm.emit();
  }
}
