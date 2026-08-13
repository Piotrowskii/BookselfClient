import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Shelf } from './shelf.entity';
import { SyncEntity } from './abstractions/sync-entity';
import { immerable } from 'immer';

@Entity('Bookshelves')
export class Bookshelf extends SyncEntity{
  [immerable] = true;
  
  @Column({type: 'text', nullable: false})
  name!: string;

  @OneToMany(() => Shelf, s => s.bookshelf)
  shelves!: Shelf[];
}