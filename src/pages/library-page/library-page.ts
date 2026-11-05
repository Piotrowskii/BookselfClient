import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { IonContent, ViewWillEnter, ViewDidLeave, IonIcon, IonSpinner, IonText } from "@ionic/angular";
import { NgtCanvas } from "angular-three/dom";
import { UiOverlay } from '../../features/library-view/ui-overlay/ui-overlay/ui-overlay';
import { MainScene } from '../../features/library-view/main-scene/main-scene';
import { progress } from 'angular-three-soba/loaders';
import { addIcons } from 'ionicons';
import { library, libraryOutline } from 'ionicons/icons';
import { BookshelfService } from '../../core/services/bookshelf-service';
import { NgtsAdaptiveDpr, NgtsAdaptiveEvents } from 'angular-three-soba/performances';
import { ViewMode } from '../../enums/library/view-mode';
import { MemberBook } from '../../database/entities/member-book.entity';

@Component({
  selector: 'app-library-page',
  imports: [IonContent, NgtCanvas, UiOverlay, MainScene, IonIcon, IonSpinner, IonText],
  templateUrl: './library-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './library-page.css',
})
export class LibraryPage {
  private loadingState = progress();
  private bookshelfService = inject(BookshelfService);

  protected onDemandRendering = signal(false);
  protected frameloop = computed(() => (this.onDemandRendering() ? 'demand' : 'always'));
  protected isLoaded = signal(false);
  protected dpr = Math.min(window.devicePixelRatio, 1.5)

  constructor() {
    addIcons({ library });

    // Loading screen
    effect(() => {
      if (!this.loadingState.active()) {
        setTimeout(() => {
          this.isLoaded.set(true);
        }, 200);
      }
    });
  }

  ionViewWillEnter() {
    this.onDemandRendering.set(false);
    this.bookshelfService.onIonViewWillEnter();
    this.checkIfShouldShowBookCopies();
  }

  ionViewDidLeave() {
    this.onDemandRendering.set(true);
  }

  checkIfShouldShowBookCopies(){
    const state = history.state;
    const memberBookWithShelfBooks = state?.viewCopiesMemberBook as MemberBook | undefined;
    if(memberBookWithShelfBooks === undefined) return;

    console.log(2137);
    console.log(memberBookWithShelfBooks);

    this.bookshelfService.viewMode.set(ViewMode.ViewMemberBook);
    this.bookshelfService.selectedMemberBook.set(memberBookWithShelfBooks);
  }
}
