import { Component, input } from '@angular/core';
import { IonAvatar } from '@ionic/angular';
import { UserPlaceholder } from '../user-placeholder/user-placeholder';

@Component({
  selector: 'shared-member-picture',
  imports: [IonAvatar, UserPlaceholder],
  templateUrl: './member-picture.html'
})
export class MemberPictureComponent {
  public imageUrl = input<string | null | undefined>(null);
}