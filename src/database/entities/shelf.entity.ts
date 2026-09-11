import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Bookshelf } from './bookshelf.entity';
import { ShelfBook } from './shelf-book.entity';
import { SyncEntity } from './abstractions/sync-entity';
import { immerable } from 'immer';
import { SyncStatus } from './enums/sync-status';
import { v7 as uuidv7} from 'uuid';

type ShelfProps = {
  order: number;
  bookshelfId: string;
};

@Entity('Shelves')
export class Shelf extends SyncEntity{
  [immerable] = true;

  @Column({type: 'integer', nullable: false})
  order!: number;

  @Column({type: 'text', nullable: false })
  bookshelfId!: string;

  @ManyToOne(() => Bookshelf, b => b.shelves, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'bookshelfId' })
  bookshelf!: Bookshelf;

  @OneToMany(() => ShelfBook, sb => sb.shelf, { cascade: ['soft-remove'] })
  shelfBooks!: ShelfBook[];


  static create(props: ShelfProps): Shelf{
    const entity = new Shelf();

    entity.id = uuidv7();
    entity.updatedAt = new Date();
    entity.deletedAt = null;
    entity.syncStatus = SyncStatus.NotSynced;

    entity.shelfBooks = [];
    entity.order = props.order;
    entity.bookshelfId = props.bookshelfId;

    return entity;
  }
}