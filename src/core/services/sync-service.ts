import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Environment } from '../../environments/environment.development';
import { SyncRepository } from '../../database/repositories/sync-repository';
import { UserService } from './user-service';
import { SyncRequestDto, SyncResponseDto, SyncPayloadDto, MemberBookSyncDto, BookshelfSyncDto, ShelfSyncDto, ShelfBookSyncDto } from '../interfaces/api/syncing-dtos';

@Injectable({ providedIn: 'root' })
export class SyncService {
  private http = inject(HttpClient);
  private environment = inject(Environment);
  private syncRepo = inject(SyncRepository);
  private userService = inject(UserService);

  public hasUnsyncedChanges = signal<boolean>(false);

  public async checkForUnsyncedChanges(): Promise<void> {
    const totalChanges = await this.syncRepo.countUnsyncedRecords();
    this.hasUnsyncedChanges.set(totalChanges > 0);
  }

  public async synchronizeWithServer(): Promise<void> {
    const memberId = this.userService.currentUser()?.id; 
    if (!memberId) {
      console.warn('[SyncService] Przerwano synchronizację: brak memberId.');
      return; 
    }

    const lastRowVersion = (await this.syncRepo.getSyncInfo()).lastRowVersion;
    const rawRecords = await this.syncRepo.getUnsyncedRecords();

    const changes: SyncPayloadDto = {
      memberBooks: rawRecords.memberBooks.map((book): MemberBookSyncDto => ({
        id: book.id,
        updatedAt: book.updatedAt.toISOString(),
        deletedAt: book.deletedAt ? book.deletedAt.toISOString() : null,
        favouriteStatus: book.favouriteStatus,
        title: book.title,
        authors: book.authors,
        bookStatus: book.bookStatus,
        addedAt: book.addedAt.toISOString(),
        isbn: book.isbn,
        memberId: memberId,
        isbnBook: book.isbnBook || null
      })),
      bookshelves: rawRecords.bookshelves.map((bs): BookshelfSyncDto => ({
        id: bs.id,
        updatedAt: bs.updatedAt.toISOString(),
        deletedAt: bs.deletedAt ? bs.deletedAt.toISOString() : null,
        name: bs.name,
        order: bs.order,
        bookWidth: bs.bookWidth,
        memberId: memberId
      })),
      shelves: rawRecords.shelves.map((s): ShelfSyncDto => ({
        id: s.id,
        updatedAt: s.updatedAt.toISOString(),
        deletedAt: s.deletedAt ? s.deletedAt.toISOString() : null,
        order: s.order,
        bookshelfId: s.bookshelfId
      })),
      shelfBooks: rawRecords.shelfBooks.map((sb): ShelfBookSyncDto => ({
        id: sb.id,
        updatedAt: sb.updatedAt.toISOString(),
        deletedAt: sb.deletedAt ? sb.deletedAt.toISOString() : null,
        order: sb.order,
        memberBookId: sb.memberBookId,
        shelfId: sb.shelfId
      }))
    };

    const request: SyncRequestDto = {
      lastRowVersion: lastRowVersion,
      changes: changes,
      preferredLanguage: this.userService.preferedBookSource() ?? null
    }

    try {
      const response = await firstValueFrom(
        this.http.post<SyncResponseDto>(`${this.environment.apiUrl()}Sync`, request)
      );

      await this.syncRepo.processSyncUpdates(response.updates);
      
      await this.syncRepo.updateSyncInfo(response.newRowVersion, new Date());
      
      this.hasUnsyncedChanges.set(false);
    } catch (error) {
      console.error('[SyncService] Błąd podczas synchronizacji:', error);
    }
  }
}