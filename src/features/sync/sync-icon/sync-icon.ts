import { Component, computed, inject, output } from '@angular/core';
import { IonBadge, IonButton, IonIcon, IonRippleEffect } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cloudDownloadOutline, cloudOfflineOutline, cloudOutline, cloudUploadOutline, sync, syncOutline } from 'ionicons/icons';
import { SyncService } from '../../../core/services/sync-service';
import { AppSyncStatus } from '../../../enums/sync/app-sync-status';

@Component({
  imports: [IonIcon, IonRippleEffect],
  selector: 'app-sync-icon',
  styleUrl: './sync-icon.css',
  templateUrl: './sync-icon.html',
})
export class SyncIcon {
  public onSync = output<void>();

  private syncService = inject(SyncService);

  protected status = this.syncService.appSyncStatus;
  
  protected iconName = computed<string>(() => {
    switch (this.status()) {
      case AppSyncStatus.Offline:
        return 'cloud-offline-outline';
      case AppSyncStatus.PendingUpload:
        return 'cloud-upload-outline';
      case AppSyncStatus.PendingDownload:
        return 'cloud-download-outline';
      case AppSyncStatus.IsSynchronizing:
        return 'sync-outline';
      case AppSyncStatus.SyncFailed:
      case AppSyncStatus.UpToDate:
      default:
        return 'cloud-outline';
    }
  });

  protected dotColorClass = computed<string>(() => {
    switch (this.status()) {
      case AppSyncStatus.Offline:
        return 'bg-neutral-400';
      case AppSyncStatus.UpToDate:
        return 'bg-emerald-500';
      case AppSyncStatus.PendingDownload:
        return 'bg-sky-500';
      case AppSyncStatus.PendingUpload:
        return 'bg-amber-500';
      case AppSyncStatus.IsSynchronizing:
        return 'bg-blue-500 animate-ping';
      case AppSyncStatus.SyncFailed:
        return 'bg-red-600';
      default:
        return 'bg-neutral-400'
    }
  });

  protected isSpinning = computed<boolean>(() => {
    return this.status() === AppSyncStatus.IsSynchronizing;
  })

  constructor(){
    addIcons({cloudOutline, cloudOfflineOutline, cloudUploadOutline, cloudDownloadOutline, syncOutline})
  }

  public async onSyncClick(): Promise<void> {
    const current = this.status();
    if (current === AppSyncStatus.IsSynchronizing) {
      return;
    }

    if (current === AppSyncStatus.PendingUpload || current === AppSyncStatus.PendingDownload || current === AppSyncStatus.SyncFailed) {
      await this.syncService.synchronizeWithServer();
      this.onSync.emit();
    } else if (current === AppSyncStatus.UpToDate) {
      await this.syncService.manuallyRefreshSyncState();
    }
  }
}
