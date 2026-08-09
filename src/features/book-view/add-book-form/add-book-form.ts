import { Component, output, signal, inject } from '@angular/core';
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
import { scanOutline, searchOutline } from 'ionicons/icons';
import { BarcodeScanner, BarcodeFormat } from '@capacitor-mlkit/barcode-scanning';
import { MemberBookStatus } from '../../../database/entities/enums/member-book-status';
import { IsbnApiService } from '../../../core/services/isbn-api.service';
import type { PluginListenerHandle } from '@capacitor/core';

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

  public bookSaved = output<{
    title: string;
    author: string;
    isbn: string;
    status: MemberBookStatus;
  }>();

  protected title = signal('');
  protected author = signal('');
  protected isbn = signal('');
  protected status = signal<MemberBookStatus>(MemberBookStatus.Unread);
  protected coverUrl = signal<string | undefined>(undefined);
  protected description = signal<string | undefined>(undefined);
  protected publisher = signal<string | undefined>(undefined);
  protected yearPublished = signal<number | undefined>(undefined);
  protected language = signal<string | undefined>(undefined);

  protected isScanning = signal(false);
  private scanListener?: PluginListenerHandle;

  protected readonly MemberBookStatus = MemberBookStatus;

  private isbnApiService = inject(IsbnApiService);

  constructor() {
    addIcons({ scanOutline, searchOutline });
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
        }
      }
    } catch (error) {
      alert('Błąd: ' + (error as Error)?.message);
      console.error('Błąd podczas skanowania:', error);
    }
  }

  protected fetchBookDetailsByIsbn(isbn: string) {
    console.log('Wysyłam zapytanie do API dla ISBN:', isbn);

    this.isbnApiService.getBookByIsbn(isbn).subscribe({
      next: (bookData) => {
        if (bookData.title) {
          this.title.set(bookData.title);
        }
        if (bookData.authors && bookData.authors.length > 0) {
          this.author.set(bookData.authors.join(', '));
        }
        if (bookData.coverUrl) {
          this.coverUrl.set(bookData.coverUrl);
        }
        if (bookData.description) {
          this.description.set(bookData.description);
        }
        if (bookData.publisher) {
          this.publisher.set(bookData.publisher);
        }
        if (bookData.yearPublished) {
          this.yearPublished.set(bookData.yearPublished);
        }
        if (bookData.language) {
          this.language.set(bookData.language);
        }

        console.log('Udało się pobrać i wypełnić dane!');
      },
      error: (err) => {
        console.error('Błąd podczas pobierania danych książki:', err);
      },
    });
  }

  protected checkIsbnManually() {
    const currentIsbn = this.isbn();

    if (currentIsbn && currentIsbn.trim().length > 0) {
      this.fetchBookDetailsByIsbn(currentIsbn.trim());
    } else {
      console.warn('Pole ISBN jest puste!');
    }
  }

  protected saveBook() {
    const newBook = {
      title: this.title(),
      author: this.author(),
      authors: this.author() ? this.author().split(', ') : [],
      isbn: this.isbn(),
      status: this.status(),
      coverUrl: this.coverUrl(),
      description: this.description(),
      publisher: this.publisher(),
      yearPublished: this.yearPublished(),
      language: this.language(),
    };

    this.bookSaved.emit(newBook);

    this.closeForm.emit();
  }
}
