import { Component, inject, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { Environment } from '../../../environments/environment.development';
import { IonToggle, ToggleCustomEvent } from '@ionic/angular';

@Component({
  selector: 'app-show-library-debug-view',
  imports: [IonToggle],
  templateUrl: './show-library-debug-view.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './show-library-debug-view.css',
})
export class ShowLibraryDebugView {
  protected environment = inject(Environment);

  onLibraryDebugToggle(event: ToggleCustomEvent) {
    this.environment.libraryDebugView.set(event.detail.checked);
    localStorage.setItem("libraryDebugView", this.environment.libraryDebugView() ? "true" : "false");
  }

  onLibraryFpsToggle(event: ToggleCustomEvent) {
    this.environment.libraryFpsMonitor.set(event.detail.checked);
    localStorage.setItem("libraryFpsMonitor", this.environment.libraryFpsMonitor() ? "true" : "false");
  }
}
