import { Component, input, output, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { IonContent, IonButton, IonIcon, IonList, IonItem, IonSelect, IonSelectOption, IonLabel, IonText, IonModal, IonBadge} from '@ionic/angular/standalone';
import { MemberBook } from '../../../database/entities/member-book.entity';
import { MemberBookStatus, getMemberBookStatusColor, getMemberBookStatusIcon, getMemberBookStatusLabel } from '../../../database/entities/enums/member-book-status';
import { addIcons } from 'ionicons';
import { chevronDownOutline, closeOutline, trashBinOutline } from 'ionicons/icons';
import { MemberBookRepository } from '../../../database/repositories/member-book-repository';
import { SelectCustomEvent } from '@ionic/angular/standalone'
import { book, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle, } from 'ionicons/icons';
import { BookCover } from "../../../shared/book-cover/book-cover";
import { FavouriteStatus } from '../../../database/entities/enums/favourite-status';

@Component({
  selector: 'app-selected-book-modal',
  standalone: true,
  imports: [IonContent, IonButton, IonIcon, IonList, IonItem, IonSelect, IonSelectOption, IonLabel, IonText, IonModal, IonBadge, BookCover],
  templateUrl: './selected-book-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./selected-book-modal.css'],
})
export class SelectedBookModal {
  public book = input.required<MemberBook>();
  public isOpen = input<boolean>(false);
  public onClose = output<void>();
  public onDbChange = output<void>();

  private memberBookRepo = inject(MemberBookRepository);

  protected modalBreakpoints = computed(() => {
    if(this.book().isbnBook) return {initial: 0.7, breakpoints: [0,0.7,1] } ;
    else return {initial: 0.3, breakpoints: [0,0.3] };
  })
  protected MemberBookStatus = MemberBookStatus;

  constructor(){
    addIcons({closeOutline, chevronDownOutline, book, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle, trashBinOutline});
  }

  onModalClose() {
    this.onClose.emit();
  }

  async onStatusChange(event: SelectCustomEvent<MemberBookStatus>) {
    const book = this.book();
    const newStatus = event.detail.value;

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
    const book = this.book();
    await this.memberBookRepo.softRemoveWithShelfBooks(book.id);
    this.onDbChange.emit();
    this.onClose.emit();
  }

  getMemberBookStatusLabel(status: MemberBookStatus): string {
    return getMemberBookStatusLabel(status);
  }
}
