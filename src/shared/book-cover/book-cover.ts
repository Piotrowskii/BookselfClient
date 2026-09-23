import { Component, computed, input, output, ChangeDetectionStrategy } from '@angular/core';
import { FavouriteStatus } from '../../database/entities/enums/favourite-status';
import { BookPlaceholder } from '../book-placeholder/book-placeholder';
import { IonButton, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { heart, heartOutline } from 'ionicons/icons';

@Component({
  selector: 'shared-book-cover',
  imports: [BookPlaceholder, IonButton, IonIcon],
  templateUrl: './book-cover.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './book-cover.css',
})
export class BookCover {
  public url = input.required<string | undefined | null>();
  public favouriteStatus = input<FavouriteStatus>(FavouriteStatus.None);
  public showTopLeftFavouriteStatus = input(false);
  public showChangeFavouriteButton = input(false);
  public width = input(32);

  public onFavouritePress = output<void>();

  protected favouriteStatusEnum = FavouriteStatus;
  protected favouriteColor = computed(() => {
    switch(this.favouriteStatus()){
      case FavouriteStatus.None: return 'light';
      case FavouriteStatus.Favourite: return 'danger';
      case FavouriteStatus.SuperFavourite: return 'tertiary';
    }
  });
  protected favouriteIcon = computed(() => {
    switch(this.favouriteStatus()){
      case FavouriteStatus.None: return 'heart-outline';
      case FavouriteStatus.Favourite: return 'heart';
      case FavouriteStatus.SuperFavourite: return 'heart';
    }
  });

  constructor(){
    addIcons({heart, heartOutline});
  }
}
