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

  @Column({ type: 'integer', nullable: false, default: 0 })
  lastRowVersion!: number;
}