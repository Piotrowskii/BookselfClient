import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { UiViewOverlay } from '../ui-view-overlay/ui-view-overlay';
import { UiEditOverlay } from '../ui-edit-overlay/ui-edit-overlay';
import { ViewMode } from '../../../../enums/library/view-mode';
import { BookshelfService } from '../../../../core/services/bookshelf-service';
import { UiViewMemberBookOverlay } from '../ui-view-member-book-overlay/ui-view-member-book-overlay';
import { UiVisitMemberOverlay } from '../ui-visit-member-overlay/ui-visit-member-overlay';

@Component({
  selector: 'library-ui-overlay',
  imports: [UiViewOverlay, UiEditOverlay, UiViewMemberBookOverlay, UiVisitMemberOverlay],
  templateUrl: './ui-overlay.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-overlay.css',
})
export class UiOverlay {
  protected bookshelfService = inject(BookshelfService);
  protected readonly ViewMode = ViewMode;
}
