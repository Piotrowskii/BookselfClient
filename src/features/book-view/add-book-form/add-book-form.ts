import { Component, output, signal, inject, computed, input } from '@angular/core';
import { email, form, FormField, required } from '@angular/forms/signals';
import { FormsModule } from '@angular/forms';
import { IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonItem, IonInput, IonSelect, IonSelectOption, IonList, IonIcon, IonTextarea, IonModal, IonText, IonSpinner} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { getMemberBookStatusLabel } from '../../../database/entities/enums/member-book-status';
import { scanOutline, searchOutline, closeOutline, informationCircleOutline } from 'ionicons/icons';
import { BarcodeScanner, BarcodeFormat } from '@capacitor-mlkit/barcode-scanning';
import { MemberBookStatus } from '../../../database/entities/enums/member-book-status';
import { IsbnApiService } from '../../../core/services/isbn-api-service';
import { BookPlaceholder } from '../../../shared/book-placeholder/book-placeholder';
import { MemberBook } from '../../../database/entities/member-book.entity';
import { IsbnBook } from '../../../database/entities/isbn-book.entity';
import { MemberBookRepository } from '../../../database/repositories/member-book-repository';
import { IsbnBookRepository } from '../../../database/repositories/isbn-book-repository';
import { FavouriteStatus } from '../../../database/entities/enums/favourite-status';
import { BookCover } from '../../../shared/book-cover/book-cover';
import { IsbnBookDetailsDto } from '../../../core/interfaces/api/isbn-book-details-dto';
import { catchError, from, of, switchMap } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

interface NewBookFormData {
  title: string,
  author: string,
  status: MemberBookStatus,
  isbn: string,
  isbnData: IsbnBook | null
} 

type isbnBookSearchMessage = [string, 'primary' | 'warning' | 'danger'];

@Component({
  selector: 'app-add-book-form',
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle, BookCover, IonButtons, IonButton, IonContent, IonItem, IonInput, IonSelect, IonSelectOption, IonText, IonList, IonIcon, FormsModule, IonTextarea, IonModal, FormField, IonText, IonSpinner],
  templateUrl: './add-book-form.html',
})
export class AddBookForm {
  public closeForm = output<void>();
  public dbChange = output<void>();
  public isOpen = input.required<boolean>();

  private isbnApiService = inject(IsbnApiService);
  private memberBookRepo = inject(MemberBookRepository);
  private isbnBookRepo = inject(IsbnBookRepository);
  private newBookModel = signal<NewBookFormData>({
    title: '',
    author: '',
    status: MemberBookStatus.Unread,
    isbn: '',
    isbnData: null,
  });

  protected bookForm = form(this.newBookModel, (schemaPath) => {
    required(schemaPath.title, { message: 'Tytuł jest wymagany' });
    required(schemaPath.author, { message: 'Autor jest wymagany' });
  });
  protected isIsbnLinked = computed(() => {
    return this.bookForm.isbnData().value() !== null;
  });
  protected isbnBookSearchMessage = signal<isbnBookSearchMessage | undefined>(['uuuuu cos wyjebalo', 'primary']);

  protected MemberBookStatus = MemberBookStatus;

  constructor() {
    addIcons({ scanOutline, searchOutline, closeOutline, informationCircleOutline });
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
          this.bookForm.isbn().value.set(scannedIsbn);
          this.fetchBookDetailsByIsbn(scannedIsbn);
        }
      }
    } catch (error) {
      alert('Błąd: ' + (error as Error)?.message);
    }
  }

  protected fetchBookDetailsByIsbn(isbn: string) {
    this.isbnBookSearchMessage.set(['Szukanie ksiązki w lokalnej bazie...', 'primary']);

    from(this.isbnApiService.getBookFromLocalDb(isbn)).pipe(
      switchMap(localBook => {
        if (localBook) {
          return of(localBook);
        }

        this.isbnBookSearchMessage.set(['Szukanie ksiązki w bazie serwera...', 'primary']);

        return this.isbnApiService.getBookFromServerDb(isbn).pipe(
          switchMap(serverBook => {
            if (serverBook) {
              return of(serverBook);
            }
            
            this.isbnBookSearchMessage.set(['Szukanie ksiązki w zewnętrznych bazach danych...', 'primary']);
            return this.isbnApiService.getBookFromExternalApis(isbn);
          }),
          catchError(() => {
            this.isbnBookSearchMessage.set(['Szukanie ksiązki w zewnętrznych bazach danych...', 'primary']);
            return this.isbnApiService.getBookFromExternalApis(isbn);
          })
        );
      })
    ).subscribe({
      next: (bookData: IsbnBook | IsbnBookDetailsDto) => { 
        this.isbnBookSearchMessage.set(undefined);

        let finalBook: IsbnBook;

        if(bookData instanceof IsbnBook) finalBook = bookData;
        else{
          finalBook = IsbnBook.create({
            isbn: bookData.isbn,
            title: bookData.title,
            description: bookData.description,
            publisher: bookData.publisher,
            yearPublished: bookData.yearPublished,
            language: bookData.language,
            coverUrl: bookData.coverUrl,
            authors: bookData.authors,
            bookSources: bookData.bookSources
          })
        }

        this.bookForm.title().value.set(finalBook.title);
        
        if (finalBook.authors && finalBook.authors.length > 0) {
          this.bookForm.author().value.set(finalBook.authors.join(', '));
        }

        this.bookForm.isbnData().value.set(finalBook);
      },
      error: (err: HttpErrorResponse | any) => {
        console.error('Błąd podczas pobierania danych książki:', err);
        
        if (err instanceof HttpErrorResponse && err.status === 404) {
          this.isbnBookSearchMessage.set(['Nie znaleziono tej książki', 'warning']);
        } else {
          this.isbnBookSearchMessage.set(['Wystąpił błąd podczas pobierania danych książki', 'danger']);
        }
      },
    });
  }

  protected checkIsbnManually() {
    const currentIsbn = this.bookForm.isbn().value();
    if (currentIsbn && currentIsbn.trim().length > 0) {
      this.fetchBookDetailsByIsbn(currentIsbn.trim());
    }
  }

  protected removeIsbnLink() {
    this.newBookModel.set({
      title: '',
      author: '',
      status: MemberBookStatus.Unread,
      isbn: '',
      isbnData: null,
    });

    this.bookForm().reset();
  }

  protected async saveBook() {
    if (this.bookForm().invalid()) return;

    const isbnData = this.bookForm.isbnData().value();

    if (isbnData !== null) {
      await this.isbnBookRepo.save(isbnData);
    }

    const newMemberBook = MemberBook.create({
      favouriteStatus: FavouriteStatus.None,
      title: isbnData?.title ?? this.bookForm.title().value().trim(),
      authors: isbnData?.authors ?? [this.bookForm.author().value().trim()],
      bookStatus: this.bookForm.status().value(),
      isbn: isbnData?.isbn ?? null,
    });

    await this.memberBookRepo.save(newMemberBook);
    this.dbChange.emit();
    this.closeForm.emit();
  }

  getMemberBookStatusLabel(status: MemberBookStatus): string {
    return getMemberBookStatusLabel(status);
  }
}
