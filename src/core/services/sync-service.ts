import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Environment } from '../../environments/environment.development';
import { DatabaseService } from './database-service';
import { SyncRequestDto, SyncResponseDto, SyncPayloadDto } from '../interfaces/api/syncing-dtos';
import { SyncStatus } from '../../database/entities/enums/sync-status';
import { MemberBook } from '../../database/entities/member-book.entity';
import { Bookshelf } from '../../database/entities/bookshelf.entity';
import { Shelf } from '../../database/entities/shelf.entity';
import { ShelfBook } from '../../database/entities/shelf-book.entity';

@Injectable({
  providedIn: 'root'
})
export class SyncService {
  private http = inject(HttpClient);
  private environment = inject(Environment);
  private dbService = inject(DatabaseService);

  public hasUnsyncedChanges = signal<boolean>(false);

  public async checkLocalChanges(): Promise<void> {
    console.log('[SyncService] Sprawdzanie lokalnej bazy danych...');
    
    const db = this.dbService.dataSource;
    if (!db.isInitialized) return;

    const options = { where: { syncStatus: SyncStatus.NotSynced } };
    
    const mbCount = await db.getRepository(MemberBook).count(options);
    const bsCount = await db.getRepository(Bookshelf).count(options);
    const sCount = await db.getRepository(Shelf).count(options);
    const sbCount = await db.getRepository(ShelfBook).count(options);

    const totalChanges = mbCount + bsCount + sCount + sbCount;
    const hasChanges = totalChanges > 0;
    
    this.hasUnsyncedChanges.set(hasChanges);
    
    if (hasChanges) {
      console.log(`[SyncService] Znaleziono ${totalChanges} zmian oczekujących na synchronizację.`);
    } else {
      console.log('[SyncService] Wszystko aktualne.');
    }
  }

  public async synchronizeWithServer(): Promise<void> {
    console.log('[SyncService] Rozpoczynam synchronizację...');
    const db = this.dbService.dataSource;
    
    if (!db.isInitialized) {
      console.error('[SyncService] Baza danych nie jest zainicjalizowana!');
      return;
    }

    const storedVersion = localStorage.getItem('lastRowVersion');
    const lastRowVersion = storedVersion ? parseInt(storedVersion, 10) : 0;

    const options = {
      where: { syncStatus: SyncStatus.NotSynced },
    };

    const rawMemberBooks = await db.getRepository(MemberBook).find(options);
    const rawBookshelves = await db.getRepository(Bookshelf).find(options);
    const rawShelves = await db.getRepository(Shelf).find(options);
    const rawShelfBooks = await db.getRepository(ShelfBook).find(options);

    const changes: SyncPayloadDto = {
      memberBooks: rawMemberBooks.map((book: any) => ({
        ...book,
        memberId: book.memberId || book.member?.id || 'ID_ZALOGOWANEGO_UZYTKOWNIKA'
      })) as any,
      
      bookshelves: rawBookshelves.map((bs: any) => ({
        ...bs,
        memberId: bs.memberId || bs.member?.id || 'ID_ZALOGOWANEGO_UZYTKOWNIKA'
      })) as any,
      
      shelves: rawShelves.map((s: any) => ({
        ...s,
        bookshelfId: s.bookshelfId || s.bookshelf?.id
      })) as any,
      
      shelfBooks: rawShelfBooks.map((sb: any) => ({
        ...sb,
        memberBookId: sb.memberBookId || sb.memberBook?.id,
        shelfId: sb.shelfId || sb.shelf?.id
      })) as any
    };

    const request: SyncRequestDto = { lastRowVersion, changes };

    try {
      console.log('[SyncService] Wysyłany payload:', JSON.parse(JSON.stringify(request)));

      const response = await firstValueFrom(
        this.http.post<SyncResponseDto>(`${this.environment.apiUrl()}Sync`, request)
      );
      
      console.log('[SyncService] Odebrano z API:', response);

      await db.transaction(async (transactionalEntityManager) => {
        const processUpdates = async (EntityClass: any, entities: any[]) => {
          if (!entities || entities.length === 0) return;

          for (const item of entities) {
            if (item.deletedAt !== null) {
              await transactionalEntityManager.delete(EntityClass, item.id);
            } else {
              item.syncStatus = SyncStatus.Synced; 
              
              await transactionalEntityManager.save(EntityClass, item, { listeners: false });
            }
          }
        };

        await processUpdates(MemberBook, response.updates.memberBooks);
        await processUpdates(Bookshelf, response.updates.bookshelves);
        await processUpdates(Shelf, response.updates.shelves);
        await processUpdates(ShelfBook, response.updates.shelfBooks);
      });

      localStorage.setItem('lastRowVersion', response.newRowVersion.toString());
      this.hasUnsyncedChanges.set(false);
      
      console.log(`[SyncService] Synchronizacja zakończona pomyślnie. Nowa wersja: ${response.newRowVersion}`);

    } catch (error) {
      console.error('[SyncService] Błąd podczas synchronizacji:', error);
    }
  }
}