import { Component, input, output, inject, computed, ChangeDetectionStrategy, signal, effect, DestroyRef, viewChild } from '@angular/core';
import { IonContent, IonButton, IonIcon, IonList, IonItem, IonSelect, IonSelectOption, IonLabel, IonText, IonModal, IonBadge, IonPopover, IonSpinner } from '@ionic/angular';
import { MemberBook } from '../../../database/entities/member-book.entity';
import { MemberBookStatus, getMemberBookStatusColor, getMemberBookStatusIcon, getMemberBookStatusLabel } from '../../../database/entities/enums/member-book-status';
import { addIcons } from 'ionicons';
import { chevronDownOutline, closeOutline, cloudDoneOutline, cloudDownload, cloudDownloadOutline, ellipsisVertical, pencil, trashBinOutline, trashOutline } from 'ionicons/icons';
import { MemberBookRepository } from '../../../database/repositories/member-book-repository';
import { book, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle, } from 'ionicons/icons';
import { BookCover } from "../../../shared/book-cover/book-cover";
import { FavouriteStatus } from '../../../database/entities/enums/favourite-status';
import { BookStatusBadge } from '../../../shared/book-status-badge/book-status-badge';
import { IsbnApiService } from '../../../core/services/isbn-api-service';
import { ToastService } from '../../../core/services/toast-service';
import { HttpErrorResponse } from '@angular/common/http';
import { IsbnBookRepository } from '../../../database/repositories/isbn-book-repository';
import { IsbnBook } from '../../../database/entities/isbn-book.entity';

@Component({
  selector: 'app-selected-book-modal',
  standalone: true,
  imports: [IonContent, IonButton, IonIcon, IonItem, IonLabel, IonText, IonModal, BookCover, BookStatusBadge, IonPopover, IonSpinner],
  templateUrl: './selected-book-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./selected-book-modal.css'],
})
export class SelectedBookModal {
  public book = input.required<MemberBook>();
  public isOpen = input<boolean>(false);
  public onClose = output<void>();
  public onDbChange = output<void>();

  public optionsPopover = viewChild<IonPopover | undefined>('optionsPopover');

  private memberBookRepo = inject(MemberBookRepository);
  private isbnBookRepo = inject(IsbnBookRepository);
  private isbnApiService = inject(IsbnApiService);
  private toastService = inject(ToastService);

  protected modalBreakpoints = computed(() => {
    if(this.book().isbnBook) return {initial: 0.7, breakpoints: [0,0.7,1] } ;
    else return {initial: 0.5, breakpoints: [0,0.5] };
  });
  protected isUpdatingBookInfo = signal(false);
  protected isOptionsPopoverOpen = signal(false);
  protected optionsPopoverEvent = signal<Event | undefined>(undefined);

  constructor(private destroyRef: DestroyRef){
    addIcons({closeOutline, chevronDownOutline, book, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle, trashOutline, ellipsisVertical, pencil, cloudDownloadOutline});
  }

  onModalClose() {
    this.onClose.emit();
  }

  async onStatusChange(newStatus: MemberBookStatus) {
    const book = this.book();

    book.bookStatus = newStatus;
    await this.memberBookRepo.save(book);
    this.onDbChange.emit();
  }

  async onFavouriteToggle() {
    const book = this.book();
    const newFavourite = (() => {
      switch(book.favouriteStatus){
        case FavouriteStatus.None: return FavouriteStatus.Favourite;
        case FavouriteStatus.Favourite: return FavouriteStatus.SuperFavourite;
        case FavouriteStatus.SuperFavourite: return FavouriteStatus.None;
      }
    })();

    book.favouriteStatus = newFavourite;
    await this.memberBookRepo.save(book);
    this.onDbChange.emit();
  }

  async onDelete() {
    this.closeOptionsPopover(true);
    const book = this.book();
    await this.memberBookRepo.softRemoveWithShelfBooks(book.id);
    this.onDbChange.emit();
    this.onClose.emit();
  }

  openOptionsPopover(event: Event){
    this.optionsPopoverEvent.set(event);
    this.isOptionsPopoverOpen.set(true);
  }

  closeOptionsPopover(ensureClosed: boolean = false){
    if(ensureClosed){
      this.optionsPopover()?.dismiss();
    }
    this.isOptionsPopoverOpen.set(false);
    this.optionsPopoverEvent.set(undefined);
  }

  async updateBookInfo(){
    const bookIsbnInfo = this.book().isbnBook;
    if(this.isUpdatingBookInfo() || bookIsbnInfo == null) return;
    this.isUpdatingBookInfo.set(true);

    this.isbnApiService.checkForBookUpdates(bookIsbnInfo.isbn, bookIsbnInfo.updatedAt).subscribe({
      next: async (updatedBookInfo) => {
        if(updatedBookInfo == null){
          this.toastService.showToast("Nie znaleziono nowych informacji o książce", false, 2000);
        }
        else{
          const bookIsbn = this.book().isbn;
          if(bookIsbn === null) return;
          const currentIsbnBook = await this.isbnBookRepo.findByIsbn(bookIsbn);
          if(currentIsbnBook === null) return;

          console.log(currentIsbnBook);
          console.log(updatedBookInfo);

          currentIsbnBook.title = updatedBookInfo.title;
          currentIsbnBook.description = updatedBookInfo.description;
          currentIsbnBook.publisher = updatedBookInfo.publisher;
          currentIsbnBook.yearPublished = updatedBookInfo.yearPublished;
          currentIsbnBook.language = updatedBookInfo.language;
          currentIsbnBook.coverUrl = updatedBookInfo.coverUrl;
          currentIsbnBook.authors = updatedBookInfo.authors;
          currentIsbnBook.bookSources = updatedBookInfo.bookSources;
          currentIsbnBook.updatedAt = updatedBookInfo.updatedAt;

          await this.isbnBookRepo.save(currentIsbnBook);
          this.onDbChange.emit();
          this.toastService.showToast("Zaktualizowano informacje o książce", false, 2000);
        }

        this.isUpdatingBookInfo.set(false);
      },
      error: (error: HttpErrorResponse) => {
        if(error.status === 429) this.toastService.showToast("Wysłano zbyt wiele zapytań. Odczekaj chwilę i spróbuj ponownie", false, 2000);
        else this.toastService.showToast("Błąd podczas pobierania informacji z serwera", false, 2000);
        this.isUpdatingBookInfo.set(false);
      },
    })
  }
}
