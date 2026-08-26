import { PrimaryColumn, Column, DeleteDateColumn, BeforeUpdate, BeforeInsert, BeforeSoftRemove, AfterSoftRemove } from 'typeorm';
import { SyncStatus } from '../enums/sync-status';

export abstract class SyncEntity {

  //GUIDv7
  @PrimaryColumn({ type: 'text' })
  id!: string;

  @Column({ type: 'datetime', nullable: false })
  updatedAt!: Date;

  @DeleteDateColumn({type: 'datetime', nullable: true})
  deletedAt!: Date | null;

  @Column({type: 'integer',default: SyncStatus.NotSynced})
  syncStatus!: SyncStatus;

  @BeforeUpdate()
  setInitialState(){
    this.updatedAt = new Date();
    this.syncStatus = SyncStatus.NotSynced;
  }

  @BeforeSoftRemove()
  setSoftRemoveState(){
    this.updatedAt = new Date();
    this.syncStatus = SyncStatus.NotSynced;
  }

  @BeforeInsert()
  updateState(){
    this.updatedAt = new Date();
    this.syncStatus = SyncStatus.NotSynced;
  }
}