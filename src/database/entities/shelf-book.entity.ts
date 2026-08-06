import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToOne,
  JoinColumn
} from 'typeorm';

import { Shelf } from './shelf.entity';
import { MemberBook } from './member-book.entity';
import { SyncEntity } from './abstractions/sync-entity';
import { immerable } from 'immer';

@Entity('ShelfBooks')
export class ShelfBook extends SyncEntity{
  [immerable] = true;

  @Column({type: 'integer', nullable: false,})
  order!: number;

  @Column({type: 'text', nullable: false, unique: true})
  memberBookId!: string;

  @Column({type: 'text', nullable: false})
  shelfId!: string;

  @OneToOne(() => MemberBook, mb => mb.shelfBook, {onDelete: 'CASCADE', nullable: false})
  @JoinColumn({ name: 'memberBookId' })
  memberBook!: MemberBook;

  @ManyToOne(() => Shelf, s => s.shelfBooks, {onDelete: 'CASCADE', nullable: false})
  @JoinColumn({ name: 'shelfId' })
  shelf!: Shelf;
}