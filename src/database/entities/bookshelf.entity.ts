import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Shelf } from './shelf.entity';
import { SyncEntity } from './abstractions/sync-entity';
import { immerable } from 'immer';
import { v7 as uuidv7} from 'uuid';
import { SyncStatus } from './enums/sync-status';
import { BookshelfSyncDto } from '../../core/interfaces/api/syncing-dtos';

type BookshelfProps = {
  name: string;
  order: number;
  bookWidth: number;
};

@Entity('Bookshelves')
export class Bookshelf extends SyncEntity{
  [immerable] = true;
  
  @Column({type: 'text', nullable: false})
  name!: string;

  @Column({type: 'integer', nullable: false})
  order!: number;

  @Column({type: 'integer', nullable: false})
  bookWidth!: number;

  @OneToMany(() => Shelf, s => s.bookshelf, { cascade: ['soft-remove'] })
  shelves!: Shelf[];

  static create(props: BookshelfProps): Bookshelf{
    const entity = new Bookshelf();

    entity.id = uuidv7();
    entity.updatedAt = new Date();
    entity.deletedAt = null;
    entity.syncStatus = SyncStatus.NotSynced;

    entity.shelves = [];
    entity.name = props.name;
    entity.order = props.order;
    entity.bookWidth = props.bookWidth;

    return entity;
  }

  static createFromSyncDto(dto: BookshelfSyncDto): Bookshelf{
    const entity = new Bookshelf();

    entity.id = dto.id;
    entity.updatedAt = new Date(dto.updatedAt);
    entity.deletedAt = dto.deletedAt ? new Date(dto.deletedAt) : null;
    entity.syncStatus = SyncStatus.Synced;

    entity.shelves = [];
    entity.name = dto.name;
    entity.order = dto.order;
    entity.bookWidth = dto.bookWidth;

    return entity;
  }

  toSyncDto(memberId: string): BookshelfSyncDto {
    return {
      id: this.id,
      updatedAt: this.updatedAt.toISOString(),
      deletedAt: this.deletedAt ? this.deletedAt.toISOString() : null,
      name: this.name,
      order: this.order,
      bookWidth: this.bookWidth,
      memberId: memberId,
    };
  }
}