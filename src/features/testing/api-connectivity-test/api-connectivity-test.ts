import { Component, inject, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { Environment } from '../../../environments/environment.development';
import { HttpClient } from '@angular/common/http';
import { IonButton } from '@ionic/angular/standalone';

@Component({
  selector: 'app-api-connectivity-test',
  imports: [IonButton],
  templateUrl: './api-connectivity-test.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './api-connectivity-test.css',
})
export class ApiConnectivityTest {
  public resultEvent = output<Object>();

  private http = inject(HttpClient);
  private environment = inject(Environment);

  pingServer(url: string): void {
    this.http.get(this.environment.apiUrl() + url).subscribe({
      next: (res) => {
        console.log('✅', res);
        this.resultEvent.emit(res);
      },
      error: (err) => {
        console.log('❌', err);
        this.resultEvent.emit(err);
      },
    });
  }
}
