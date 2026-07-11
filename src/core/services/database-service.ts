import { Injectable } from '@angular/core';
import { AppDataSource, sqliteConnection } from '../../database/datasources/AppDataSource';
import { Capacitor } from '@capacitor/core';
import { seedDatabaseAsync } from '../../database/seed/seed';

@Injectable({
  providedIn: 'root',
})
export class DatabaseService {
  async initializeDatabase(): Promise<void> {
    if (AppDataSource.isInitialized) {
      return;
    }

    if (Capacitor.getPlatform() === 'web') {
      await customElements.whenDefined('jeep-sqlite');
      await sqliteConnection.initWebStore();
    }

    await AppDataSource.initialize();

    if (Capacitor.getPlatform() === 'web') {
      await sqliteConnection.saveToStore('bookself_db');
    }
  }

  get dataSource() {
    return AppDataSource;
  }

  seedDatabase(): Promise<void>{
    return seedDatabaseAsync(this.dataSource);
  }
}
