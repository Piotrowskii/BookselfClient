import { Component, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { IonContent, IonInput, IonToggle } from '@ionic/angular';
import { ApiConnectivityTest } from '../../features/testing/api-connectivity-test/api-connectivity-test';
import { Environment } from '../../environments/environment.development';
import { ToggleCustomEvent } from '@ionic/angular/lazy';
import { JsonPipe } from '@angular/common';
import { SeedDatabaseTest } from '../../features/testing/seed-database-test/seed-database-test';
import { ShowAllBooksTest } from '../../features/testing/show-all-books-test/show-all-books-test';
import { ShowLibraryDebugView } from '../../features/testing/show-library-debug-view/show-library-debug-view';
import { AddPerformanceTestBookshelf } from '../../features/testing/add-performance-test-bookshelf/add-performance-test-bookshelf';

@Component({
  selector: 'app-testing-page',
  imports: [IonContent, ApiConnectivityTest, IonInput, IonToggle, JsonPipe, SeedDatabaseTest, ShowAllBooksTest, ShowLibraryDebugView, AddPerformanceTestBookshelf],
  templateUrl: './testing-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './testing-page.css',
})
export class TestingPage {
  protected environment = inject(Environment);
  protected result = signal<Object>({});

  onHostIpChange(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    const newIp = inputElement.value;
    this.environment.host.set(inputElement.value);
    localStorage.setItem('hostIp', newIp);
  }

  onHttpsChange(event: ToggleCustomEvent) {
    this.environment.useHttps.set(event.detail.checked);
  }

  onResult(result: Object) {
    this.result.set(result);
  }
}
