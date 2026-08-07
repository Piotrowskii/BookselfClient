import { Component, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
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
  IonIcon,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { scanOutline } from 'ionicons/icons';
import { BarcodeScanner, BarcodeFormat } from '@capacitor-mlkit/barcode-scanning';
import { MemberBookStatus } from '../../../database/entities/enums/member-book-status';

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
    IonIcon,
    FormsModule,
  ],
  templateUrl: './add-book-form.html',
})
export class AddBookForm {
  public closeForm = output<void>();

  protected title = signal('');
  protected author = signal('');
  protected isbn = signal('');
  protected status = signal<MemberBookStatus>(MemberBookStatus.Unread);

  protected readonly MemberBookStatus = MemberBookStatus;

  constructor() {
    addIcons({ scanOutline });
  }

  protected cancel() {
    this.closeForm.emit();
  }

  protected async scanBarcode() {
    try {
      const { camera } = await BarcodeScanner.requestPermissions();
      if (camera !== 'granted' && camera !== 'limited') {
        alert('Brak dostępu do aparatu!');
        return;
      }

      const { barcodes } = await BarcodeScanner.scan({
        formats: [BarcodeFormat.Ean13, BarcodeFormat.Ean8],
      });

      if (barcodes.length > 0) {
        const scannedIsbn = barcodes[0].rawValue;

        if (scannedIsbn) {
          console.log('Zeskanowano ISBN:', scannedIsbn);
          this.isbn.set(scannedIsbn);
          this.fetchBookDetailsByIsbn(scannedIsbn);
        } else {
          console.error('Skaner wykrył kod, ale nie potrafił odczytać jego wartości.');
        }
      }
    } catch (error) {
      console.error('Błąd podczas skanowania:', error);
    }
  }

  private fetchBookDetailsByIsbn(isbn: string) {
    console.log('Pobieram dane dla ISBN:', isbn);
  }

  protected saveBook() {
    const newBook = {
      title: this.title(),
      author: this.author(),
      isbn: this.isbn(),
      status: this.status(),
    };

    console.log('Zapisywanie nowej książki:', newBook);
    this.closeForm.emit();
  }
}
