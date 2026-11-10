import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToOne,
  JoinColumn,
  Index
} from 'typeorm';

import { Shelf } from './shelf.entity';
import { MemberBook } from './member-book.entity';
import { SyncEntity } from './abstractions/sync-entity';
import { immerable } from 'immer';
import { v7 as uuidv7} from 'uuid';
import { SyncStatus } from './enums/sync-status';
import { ShelfBookSyncDto } from '../../core/interfaces/api/syncing-dtos';

type ShelfBookProps = {
  order: number;
  memberBookId: string;
  shelfId: string;
};

@Entity('ShelfBooks')
export class ShelfBook extends SyncEntity{
  [immerable] = true;

  @Column({type: 'integer', nullable: false,})
  order!: number;

  @Column({type: 'text', nullable: false})
  memberBookId!: string;

  @Column({type: 'text', nullable: false})
  shelfId!: string;

  @ManyToOne(() => MemberBook, mb => mb.shelfBooks, {onDelete: 'CASCADE', nullable: false})
  @JoinColumn({ name: 'memberBookId' })
  memberBook!: MemberBook;

  @ManyToOne(() => Shelf, s => s.shelfBooks, {onDelete: 'CASCADE', nullable: false})
  @JoinColumn({ name: 'shelfId' })
  shelf!: Shelf;

  static create(props: ShelfBookProps): ShelfBook{
    const entity = new ShelfBook();

    entity.id = uuidv7();
    entity.updatedAt = new Date();
    entity.deletedAt = null;
    entity.syncStatus = SyncStatus.NotSynced;

    entity.order = props.order;
    entity.memberBookId = props.memberBookId;
    entity.shelfId = props.shelfId;

    return entity;
  }

  static createFromSyncDto(dto: ShelfBookSyncDto): ShelfBook {
    const entity = new ShelfBook();

    entity.id = dto.id;
    entity.updatedAt = new Date(dto.updatedAt);
    entity.deletedAt = dto.deletedAt ? new Date(dto.deletedAt) : null;
    entity.syncStatus = SyncStatus.Synced;

    entity.order = dto.order;
    entity.memberBookId = dto.memberBookId;
    entity.shelfId = dto.shelfId;

    return entity;
  }

  toSyncDto(): ShelfBookSyncDto {
    return {
      id: this.id,
      updatedAt: this.updatedAt.toISOString(),
      deletedAt: this.deletedAt ? this.deletedAt.toISOString() : null,
      order: this.order,
      memberBookId: this.memberBookId,
      shelfId: this.shelfId,
    };
  }
}