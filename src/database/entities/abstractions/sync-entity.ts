import { PrimaryColumn, Column } from 'typeorm';
import { SyncStatus } from '../enums/sync-status';

export abstract class SyncEntity {

  //GUIDv7
  @PrimaryColumn({ type: 'text' })
  id!: string;

  @Column({ type: 'datetime', nullable: false })
  updatedAt!: Date;

  @Column({ type: 'boolean', nullable: false, default: false })
  isDeleted!: boolean;

  @Column({type: 'integer',default: SyncStatus.Created})
  syncStatus!: SyncStatus;
}