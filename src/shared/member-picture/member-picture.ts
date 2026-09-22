import { Component, input } from '@angular/core';
import { IonAvatar } from '@ionic/angular/standalone';
import { UserPlaceholder } from '../user-placeholder/user-placeholder';

@Component({
  selector: 'app-member-picture',
  imports: [IonAvatar, UserPlaceholder],
  templateUrl: './member-picture.html'
})
export class MemberPictureComponent {
  public imageUrl = input<string | null | undefined>(null);
  public size = input<string>('76px');
  public placeholderScale = input<string>('1.8');
}