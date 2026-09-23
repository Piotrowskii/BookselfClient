import { ChangeDetectionStrategy, Component, computed, model } from '@angular/core';
import { IonButton, IonContent, IonIcon, IonItem, IonLabel, IonPopover, IonRadio, IonRadioGroup, IonText } from '@ionic/angular/standalone';
import { GroupField, SortDirection, SortField } from '../../../enums/book-view/sorting';
import { addIcons } from 'ionicons';
import { arrowDownOutline, arrowUpOutline, optionsOutline, refreshOutline } from 'ionicons/icons';

@Component({
  selector: 'app-book-filering-popover',
  imports: [IonButton, IonIcon, IonPopover, IonItem, IonContent, IonLabel, IonRadio, IonRadioGroup, IonText],
  templateUrl: './book-filering-popover.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './book-filering-popover.css',
})
export class BookFileringPopover {
  public sortBy = model.required<SortField>();
  public sortDirection = model.required<SortDirection>();
  public groupBy = model.required<GroupField>();

  protected GroupField = GroupField;
  protected SortDirection = SortDirection;
  protected SortField = SortField;

  constructor(){
    addIcons({optionsOutline, arrowUpOutline, arrowDownOutline, refreshOutline})
  }

  changeSort(field: SortField) {
    if (this.sortBy() === field) {
      this.sortDirection.set(
        this.sortDirection() === SortDirection.Asc ? SortDirection.Desc : SortDirection.Asc,
      );
    } else {
      this.sortBy.set(field);
      this.sortDirection.set(SortDirection.Desc);
    }
  }

  resetSorting() {
    this.sortBy.set(SortField.UpdatedAt);
    this.sortDirection.set(SortDirection.Desc);
  }
}
