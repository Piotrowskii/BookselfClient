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
import { MemberDto } from '../../core/interfaces/api/member-dto';
import { BookshelfNameDto } from '../../core/interfaces/api/library-dtos';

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
    this.checkIfShouldShowOtherMemberLibrary();
  }

  ionViewDidLeave() {
    this.onDemandRendering.set(true);
  }

  checkIfShouldShowBookCopies() {
    const memberBookWithShelfBooks = history.state?.viewCopiesMemberBook as MemberBook | undefined;
    if (memberBookWithShelfBooks === undefined) return;

    this.bookshelfService.selectedMemberBook.set(memberBookWithShelfBooks);
    this.bookshelfService.viewMode.set(ViewMode.ViewMemberBook);
    this.clearNavigationState(['viewCopiesMemberBook']);
  }

  checkIfShouldShowOtherMemberLibrary() {
    const visitMember = history.state?.visitMember as MemberDto | undefined;
    const memberBookshelfNames = history.state?.memberBookshelfNames as BookshelfNameDto[] | undefined;
    if (visitMember === undefined || memberBookshelfNames === undefined) return;

    this.bookshelfService.enterVisitMode(visitMember, memberBookshelfNames);
    this.clearNavigationState(['visitMember', 'memberBookshelfNames']);
  }

  private clearNavigationState(keys: string[]): void {
    const nextState = { ...history.state };
    for (const key of keys) {
      delete nextState[key];
    }
    history.replaceState(nextState, '');
  }
}
