import {
  Entity,
  Column,
  PrimaryColumn,
} from 'typeorm';

type SyncInfoProps = {
  id: number;
  hasPendingChanges: boolean;
  lastSyncAt: Date | null;
  lastRowVersion: number;
};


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

  static create(props: SyncInfoProps): SyncInfo{
    const entity = new SyncInfo();

    entity.id = props.id;
    entity.hasPendingChanges = props.hasPendingChanges;
    entity.lastSyncAt = props.lastSyncAt;
    entity.lastRowVersion = props.lastRowVersion;

    return entity;
  }
}

