import { Component, inject } from '@angular/core';
import { DatabaseService } from '../../../core/services/database-service';
import { IonButton } from '@ionic/angular/standalone';

@Component({
  selector: 'app-seed-database-test',
  imports: [IonButton],
  templateUrl: './seed-database-test.html',
  styleUrl: './seed-database-test.css',
})
export class SeedDatabaseTest {
  private dbService = inject(DatabaseService);

  async seedDatabase(){
    await this.dbService.seedDatabase();
  }

}
