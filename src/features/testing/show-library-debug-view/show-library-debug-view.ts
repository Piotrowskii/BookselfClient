import { Component, inject, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { Environment } from '../../../environments/environment.development';
import { IonToggle, ToggleCustomEvent } from '@ionic/angular/standalone';

@Component({
  selector: 'app-show-library-debug-view',
  imports: [IonToggle],
  templateUrl: './show-library-debug-view.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './show-library-debug-view.css',
})
export class ShowLibraryDebugView {
  protected environment = inject(Environment);

  onToggle(event: ToggleCustomEvent) {
    this.environment.libraryDebugView.set(event.detail.checked);
    localStorage.setItem("libraryDebugView", this.environment.libraryDebugView() ? "true" : "false");
  }
}
