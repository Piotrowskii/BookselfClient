import { DestroyRef, Injectable, computed, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, Subscription } from 'rxjs';
import { Environment } from '../../environments/environment.development';
import { SyncRepository } from '../../database/repositories/sync-repository';
import { UserService } from './user-service';
import { SyncRequestDto, SyncResponseDto, SyncPayloadDto, MemberBookSyncDto, BookshelfSyncDto, ShelfSyncDto, ShelfBookSyncDto, SyncCheckResponseDto } from '../interfaces/api/syncing-dtos';
import { Platform } from '@ionic/angular';
import { AppSyncStatus } from '../../enums/sync/app-sync-status';
import { InternetService } from './internet-service';
import { SyncEventBus } from '../../database/subscribers/sync-subscriber';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastService } from './toast-service';

@Injectable({ providedIn: 'root' })
export class SyncService {
  private http = inject(HttpClient);
  private environment = inject(Environment);
  private syncRepo = inject(SyncRepository);
  private userService = inject(UserService);
  private internetService = inject(InternetService);
  private toastService = inject(ToastService);
  
  private resumeSub : Subscription | undefined = undefined;
  private timeoutSub : number | undefined = undefined;

  private hasLocalChanges = signal<boolean>(false);
  private hasServerChanges = signal<boolean>(false);
  private isSyncing = signal<boolean>(false);
  private syncFailed = signal<boolean>(false);

  public appSyncStatus = computed<AppSyncStatus>(() => {
    if (this.isSyncing()) return AppSyncStatus.IsSynchronizing;
    if (!this.internetService.hasInternetConnection()) return AppSyncStatus.Offline;
    if (this.syncFailed()) return AppSyncStatus.SyncFailed;
    if (this.hasLocalChanges()) return AppSyncStatus.PendingUpload;
    if (this.hasServerChanges()) return AppSyncStatus.PendingDownload;

    return AppSyncStatus.UpToDate;
  }) 

  constructor(private platform: Platform, private destroyRef: DestroyRef){
    this.platform.ready().then(() => {
      this.refreshSyncState();
    });
    this.resumeSub = this.platform.resume.subscribe(() => {
      this.refreshSyncState();
    });

    SyncEventBus.changes$.pipe(takeUntilDestroyed(destroyRef)).subscribe(() => {
      this.hasLocalChanges.set(true);
    });

    effect(() => {
      const isOnline = this.internetService.hasInternetConnection();
      if(isOnline){
        this.refreshSyncState();
      }
    })
    this.timeoutSub = setInterval(() => {
      if(!this.hasLocalChanges()) this.checkForUnsyncedChanges();
    }, 10000)

    this.destroyRef.onDestroy(() => {
      if(this.resumeSub) this.resumeSub.unsubscribe();
      if(this.timeoutSub !== undefined) clearInterval(this.timeoutSub);
    })
  }
  
  private async refreshSyncState(): Promise<void>{
    await this.checkForUnsyncedChanges();
    if(this.internetService.hasInternetConnection() && this.userService.currentUser() !== null){
      await this.checkIfServerHasNewerChanges();
    }
  }

  public async manuallyRefreshSyncState(): Promise<void>{
    await this.refreshSyncState();
    const status = this.appSyncStatus();

    if (status === AppSyncStatus.UpToDate) {
      this.toastService.showToast("Wszystko jest w pełni zsynchronizowane!");
    } else if (status === AppSyncStatus.PendingDownload) {
      this.toastService.showToast("Masz nowe dane do zsynchronizowania z serwera");
    } else if (status === AppSyncStatus.PendingUpload) {
      this.toastService.showToast("Masz lokalne zmiany gotowe do zsynchronizowania");
    } else if (status === AppSyncStatus.Offline) {
      this.toastService.showToast("Brak połączenia – synchronizacja niemożliwa");
    }
  }

  public async checkForUnsyncedChanges(): Promise<boolean> {
    const totalChanges = await this.syncRepo.countUnsyncedRecords();
    const hasChanges = totalChanges > 0;
    this.hasLocalChanges.set(hasChanges);
    return hasChanges;
  }

  private async checkIfServerHasNewerChanges(): Promise<boolean> {
    if (!this.internetService.hasInternetConnection()) return false;
    const lastRowVersion = (await this.syncRepo.getSyncInfo()).lastRowVersion;
    try{
      const request = this.http.get<SyncCheckResponseDto>(`${this.environment.apiUrl()}Sync/check?lastRowVersion=${encodeURIComponent(lastRowVersion)}`);
      const response = await firstValueFrom(request);
      this.hasServerChanges.set(response.hasUpdates);
      return response.hasUpdates;
    }
    catch{
      return false;
    }
  }

  public async synchronizeWithServer(): Promise<void> {
    if(this.isSyncing()) return;

    const memberId = this.userService.currentUser()?.id; 
    if (!memberId) {
      console.warn('[SyncService] Przerwano synchronizację: brak memberId.');
      return; 
    }

    this.isSyncing.set(true);
    this.syncFailed.set(false);

    const lastRowVersion = (await this.syncRepo.getSyncInfo()).lastRowVersion;
    const rawRecords = await this.syncRepo.getUnsyncedRecords();

    const changes: SyncPayloadDto = {
      memberBooks: rawRecords.memberBooks.map((book): MemberBookSyncDto => book.toSyncDto()),
      bookshelves: rawRecords.bookshelves.map((bs): BookshelfSyncDto => bs.toSyncDto()),
      shelves: rawRecords.shelves.map((s): ShelfSyncDto => s.toSyncDto()),
      shelfBooks: rawRecords.shelfBooks.map((sb): ShelfBookSyncDto => sb.toSyncDto())
    };

    const request: SyncRequestDto = {
      lastRowVersion: lastRowVersion,
      changes: changes,
      preferredLanguage: this.userService.preferedBookSource()
    }

    console.log(request);

    try {
      const response = await firstValueFrom(
        this.http.post<SyncResponseDto>(`${this.environment.apiUrl()}Sync`, request)
      );

       console.log(response);
      await this.syncRepo.processSyncUpdates(response.updates);
      
      await this.syncRepo.updateSyncInfo(response.newRowVersion, new Date());
      
      this.hasLocalChanges.set(false);
      this.hasServerChanges.set(false);
      this.syncFailed.set(false);

      this.toastService.showToast("Synchronizacja zakończona pomyślnie!");
    } catch (error) {
      this.syncFailed.set(true);
      console.error('[SyncService] Błąd podczas synchronizacji:', error);
      this.toastService.showToast("Synchronizacja nie powiodła się. Spróbuj ponownie");
    } finally {
      this.isSyncing.set(false);
    }
  }
}