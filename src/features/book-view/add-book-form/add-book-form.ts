import { Component, output, signal, inject, computed, input } from '@angular/core';
import { email, form, FormField, FormRoot, max, min, required, submit } from '@angular/forms/signals';
import { FormsModule } from '@angular/forms';
import { IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonItem, IonInput, IonSelect, IonSelectOption, IonList, IonIcon, IonTextarea, IonModal, IonText, IonSpinner, ToastController} from '@ionic/angular';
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
import { ToastService } from '../../../core/services/toast-service';
import { IonInputHelpers } from '../../../helpers/ion-input-helpers';
import { MaskitoDirective } from '@maskito/angular';

interface NewBookFormData {
  title: string,
  author: string,
  numberOfCopies: number,
  status: MemberBookStatus,
  isbn: string,
  isbnData: IsbnBook | null
} 

type isbnBookSearchMessage = {
  message: string,
  color: 'primary' | 'danger' | 'warning',
  showSpinner: boolean
}

@Component({
  selector: 'app-add-book-form',
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle, BookCover, IonButtons, IonButton, IonContent, IonItem, IonInput, IonSelect, IonSelectOption, IonText, IonList, IonIcon, FormsModule, IonTextarea, IonModal, FormField, IonText, MaskitoDirective,IonSpinner],
  templateUrl: './add-book-form.html',
})
export class AddBookForm {
  public closeForm = output<void>();
  public dbChange = output<void>();
  public isOpen = input.required<boolean>();

  private isbnApiService = inject(IsbnApiService);
  private toastService = inject(ToastService);
  private memberBookRepo = inject(MemberBookRepository);
  private isbnBookRepo = inject(IsbnBookRepository);
  private newBookModel = signal<NewBookFormData>({
    title: '',
    author: '',
    numberOfCopies: 1,
    status: MemberBookStatus.Unread,
    isbn: '',
    isbnData: null,
  });

  protected bookForm = form(this.newBookModel, (schemaPath) => {
    required(schemaPath.title, { message: 'Tytuł jest wymagany' });
    required(schemaPath.author, { message: 'Autor jest wymagany' });
    min(schemaPath.numberOfCopies, 0, { message: 'Nie może być ujemna' });
    max(schemaPath.numberOfCopies, 999, { message: 'Maksimum 999' });
  },{
    submission: {
      action: async (bookForm) => {
        const form = bookForm().value();
        const isbnData = this.bookForm.isbnData().value();

        if (isbnData !== null) {
          if(await this.memberBookRepo.alreadyExistsByIsbn(isbnData.isbn)){
            await this.toastService.showToast("Ta książka jest już na Twojej liście");
            return;
          }
          await this.isbnBookRepo.save(isbnData);
        }

        if(await this.memberBookRepo.alreadyExistsByTitle(this.bookForm.title().value().trim())){
          await this.toastService.showToast("Książka o tym tytule jest już w Twojej liście");
          return;
        }

        const newMemberBook = MemberBook.create({
          favouriteStatus: FavouriteStatus.None,
          title: isbnData?.title ?? this.bookForm.title().value().trim(),
          authors: isbnData?.authors ?? [this.bookForm.author().value().trim()],
          numberOfCopies: this.bookForm.numberOfCopies().value(),
          bookStatus: this.bookForm.status().value(),
          isbn: isbnData?.isbn ?? null,
        });

        await this.memberBookRepo.save(newMemberBook);
        this.dbChange.emit();
        this.closeForm.emit();
      }
    }
  });
  protected isIsbnLinked = computed(() => {
    return this.bookForm.isbnData().value() !== null;
  });
  protected isbnBookSearchMessage = signal<isbnBookSearchMessage | undefined>(undefined);

  protected InputHelpers = IonInputHelpers
  protected MemberBookStatus = MemberBookStatus;

  constructor(private toastCtrl: ToastController) {
    addIcons({ scanOutline, searchOutline, closeOutline, informationCircleOutline });
  }

  protected cancel() {
    this.closeForm.emit();
  }

  protected submitBookForm(){
    submit(this.bookForm)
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
    this.isbnBookSearchMessage.set({message: 'Szukanie ksiązki w lokalnej bazie...', color: 'primary', showSpinner: true});

    from(this.isbnApiService.getBookFromLocalDb(isbn)).pipe(
      switchMap(localBook => {
        if (localBook) {
          return of(localBook);
        }

        this.isbnBookSearchMessage.set({message: 'Szukanie ksiązki w bazie serwera...', color: 'primary', showSpinner: true});

        return this.isbnApiService.getBookFromServerDb(isbn).pipe(
          switchMap(serverBook => {
            if (serverBook) {
              return of(serverBook);
            }
            
            this.isbnBookSearchMessage.set({message: 'Szukanie ksiązki w zewnętrznych bazach danych...', color: 'primary', showSpinner: true});
            return this.isbnApiService.getBookFromExternalApis(isbn);
          }),
          catchError(() => {
            this.isbnBookSearchMessage.set({message: 'Szukanie ksiązki w zewnętrznych bazach danych...', color: 'primary', showSpinner: true});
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
          finalBook = IsbnBook.create(bookData);
        }

        this.bookForm.title().value.set(finalBook.title);
        
        if (finalBook.authors && finalBook.authors.length > 0) {
          this.bookForm.author().value.set(finalBook.authors.join(', '));
        }

        this.bookForm.isbnData().value.set(finalBook);
      },
      error: (err: HttpErrorResponse) => {
        console.error('Błąd podczas pobierania danych książki:', err);
        
        if (err.status === 404) {
          this.isbnBookSearchMessage.set({message: 'Nie znaleziono tej książki', color: 'warning', showSpinner: false});
        } 
        else if(err.status === 429){
          this.isbnBookSearchMessage.set({message: "Wysłano zbyt wiele zapytań. Odczekaj chwilę i spróbuj ponownie", color: 'warning', showSpinner: false});
        }
        else {
          this.isbnBookSearchMessage.set({message: 'Wystąpił błąd podczas pobierania danych książki', color: 'danger', showSpinner: false});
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
      numberOfCopies: 1,
      status: MemberBookStatus.Unread,
      isbn: '',
      isbnData: null,
    });

    this.bookForm().reset();
  }

  getMemberBookStatusLabel(status: MemberBookStatus): string {
    return getMemberBookStatusLabel(status);
  }
}
