import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Bookshelf } from './bookshelf.entity';
import { ShelfBook } from './shelf-book.entity';
import { SyncEntity } from './abstractions/sync-entity';
import { immerable } from 'immer';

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

  @OneToMany(() => ShelfBook, sb => sb.shelf)
  shelfBooks!: ShelfBook[];
}