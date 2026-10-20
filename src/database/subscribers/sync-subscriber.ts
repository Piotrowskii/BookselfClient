import { __addDisposableResource } from "tslib";
import { EntitySubscriberInterface, EventSubscriber, InsertEvent, SoftRemoveEvent, UpdateEvent } from "typeorm";
import { SyncEntity } from "../entities/abstractions/sync-entity";
import { SyncStatus } from "../entities/enums/sync-status";
import { Subject } from "rxjs";

@EventSubscriber()
export class SyncSubscriber implements EntitySubscriberInterface<SyncEntity>{
  listenTo(): Function | string {
    return SyncEntity;
  }

  afterInsert(event: InsertEvent<SyncEntity>) {
    if (event.entity?.syncStatus === SyncStatus.NotSynced) {
      SyncEventBus.trigger();
    }
  }

  afterUpdate(event: UpdateEvent<SyncEntity>) {
    const isNowNotSynced = event.entity?.['syncStatus'] === SyncStatus.NotSynced || event.databaseEntity.syncStatus === SyncStatus.NotSynced;
    
    if (isNowNotSynced) {
      SyncEventBus.trigger();
    }
  }

  afterSoftRemove(event: SoftRemoveEvent<SyncEntity>) {
    if (event.entity?.syncStatus === SyncStatus.NotSynced) {
      SyncEventBus.trigger();
    }
  }
}

export class SyncEventBus{
  private static changeSubject = new Subject<void>();
  public static changes$ = SyncEventBus.changeSubject.asObservable();

  public static trigger(): void{
    SyncEventBus.changeSubject.next();
  }
}