import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Shelf } from './shelf.entity';
import { SyncEntity } from './abstractions/sync-entity';

@Entity('Bookshelves')
export class Bookshelf extends SyncEntity{
  
  @Column({type: 'text', nullable: false})
  name!: string;

  @OneToMany(() => Shelf, s => s.bookshelf)
  shelves!: Shelf[];
}