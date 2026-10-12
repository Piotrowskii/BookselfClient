import { Injectable } from '@angular/core';
import { AppDataSource, sqliteConnection } from '../../database/datasources/AppDataSource';
import { Capacitor } from '@capacitor/core';
import { seedDatabaseAsync } from '../../database/seed/seed';
import { SyncInfo } from '../../database/entities/sync-info.entity';

@Injectable({
  providedIn: 'root',
})
export class DatabaseService {
  async initializeDatabase(): Promise<void> {
    if (AppDataSource.isInitialized) {
      return;
    }

    if (Capacitor.getPlatform() === 'web') {
      const jeepScript = document.createElement('script');
      jeepScript.type = 'module';
      jeepScript.src = '/jeep-sqlite/jeep-sqlite.esm.js';
      document.head.appendChild(jeepScript);

      await customElements.whenDefined('jeep-sqlite');
      
      const jeepSqliteEl = document.querySelector('jeep-sqlite');
      if (!jeepSqliteEl) {
        document.body.appendChild(document.createElement('jeep-sqlite'));
      }

      await sqliteConnection.initWebStore();
    }

    await AppDataSource.initialize();

    if (Capacitor.getPlatform() === 'web') {
      await sqliteConnection.saveToStore('bookself_db');
    }

    await this.initializeSyncInfoTable();
  }

  async initializeSyncInfoTable(){
    const syncInfoRepo = this.dataSource.getRepository(SyncInfo);

    const row = await syncInfoRepo.findOne({ where: {id: 1} });
    if(row === null){
      const newRow = SyncInfo.create({
        id: 1,
        hasPendingChanges: false,
        lastSyncAt: null,
        lastRowVersion: 0
      });
      await syncInfoRepo.save(newRow);
    }
  }

  get dataSource() {
    return AppDataSource;
  }

  seedDatabase(): Promise<void>{
    return seedDatabaseAsync(this.dataSource);
  }
}
