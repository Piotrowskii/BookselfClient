import {
  Entity,
  Column,
  PrimaryColumn,
} from 'typeorm';


@Entity('SyncInfo')
export class SyncInfo {

  // always 1
  @PrimaryColumn({ type: 'integer' })
  id!: number;

  @Column({ type: 'boolean', default: false })
  hasPendingChanges!: boolean;

  @Column({ type: 'datetime', nullable: true })
  lastSyncAt!: Date | null;

  //GUIDv7
  @Column({ type: 'text', nullable: true })
  syncToken!: string | null;
}