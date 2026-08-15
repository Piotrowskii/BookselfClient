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
  IonTextarea,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { scanOutline, searchOutline, closeOutline } from 'ionicons/icons';
import { BarcodeScanner, BarcodeFormat } from '@capacitor-mlkit/barcode-scanning';
import { MemberBookStatus } from '../../../database/entities/enums/member-book-status';
import { IsbnApiService } from '../../../core/services/isbn-api-service';
import type { PluginListenerHandle } from '@capacitor/core';
import { CreateMemberBookDto } from '../../../database/repositories/member-book-repository';
import { BookPlaceholder } from '../../../shared/book-placeholder/book-placeholder';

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
    IonTextarea,
    BookPlaceholder,
  ],
  templateUrl: './add-book-form.html',
})
export class AddBookForm {
  public closeForm = output<void>();
  public bookSaved = output<any>();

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
  protected isIsbnLinked = signal(false);
  private scanListener?: PluginListenerHandle;

  protected readonly MemberBookStatus = MemberBookStatus;
  private isbnApiService = inject(IsbnApiService);

  constructor() {
    addIcons({ scanOutline, searchOutline, closeOutline });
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
          this.isbn.set(scannedIsbn);
          this.fetchBookDetailsByIsbn(scannedIsbn);
        }
      }
    } catch (error) {
      alert('Błąd: ' + (error as Error)?.message);
    }
  }

  protected fetchBookDetailsByIsbn(isbn: string) {
    this.isbnApiService.getBookByIsbn(isbn).subscribe({
      next: (bookData) => {
        if (bookData.title) this.title.set(bookData.title);
        if (bookData.authors && bookData.authors.length > 0)
          this.author.set(bookData.authors.join(', '));
        if (bookData.coverUrl) this.coverUrl.set(bookData.coverUrl);
        if (bookData.description) this.description.set(bookData.description);
        if (bookData.publisher) this.publisher.set(bookData.publisher);
        if (bookData.yearPublished) this.yearPublished.set(bookData.yearPublished);
        if (bookData.language) this.language.set(bookData.language);

        this.isIsbnLinked.set(true);
      },
      error: (err) => {
        console.error('Błąd podczas pobierania danych książki:', err);
        alert('Nie udało się znaleźć książki o podanym ISBN.');
      },
    });
  }

  protected checkIsbnManually() {
    const currentIsbn = this.isbn();
    if (currentIsbn && currentIsbn.trim().length > 0) {
      this.fetchBookDetailsByIsbn(currentIsbn.trim());
    }
  }

  protected removeIsbnLink() {
    this.isIsbnLinked.set(false);
    this.isbn.set('');
    this.coverUrl.set(undefined);
    this.description.set(undefined);
    this.publisher.set(undefined);
    this.yearPublished.set(undefined);
    this.language.set(undefined);
  }

  protected saveBook() {
    const newBook = {
      title: this.title(),
      authors: this.author()
        ? this.author()
            .split(',')
            .map((a) => a.trim())
        : [],
      isbn: this.isbn() || null,
      bookStatus: this.status(),
      coverUrl: this.coverUrl() || null,
      description: this.description() || null,
      publisher: this.publisher() || null,
      yearPublished: this.yearPublished() || null,
      language: this.language() || null,
    };

    this.bookSaved.emit(newBook);
    this.closeForm.emit();
  }
}
