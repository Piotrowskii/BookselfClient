import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IonButton, IonContent, IonFab, IonFabButton, IonIcon, IonPopover } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { helpCircleOutline } from 'ionicons/icons';
import { HelpNoteTextType } from '../../../../enums/library/help-note-text-type';
import { HelpNoteText } from '../../../../types/library/help-note-text';

@Component({
  selector: 'library-ui-help-note',
  imports: [IonPopover, IonContent, IonFabButton, IonIcon, IonFab],
  templateUrl: './help-note.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './help-note.css',
})
export class HelpNote {
  public text = input.required<HelpNoteText[]>();
  public side = input.required<'top' | 'bottom' | 'left' | 'right'>();
  public triggerName = input.required<string>();

  protected HelpNoteTextType = HelpNoteTextType;

  constructor() {
    addIcons({ helpCircleOutline });
  }
}
