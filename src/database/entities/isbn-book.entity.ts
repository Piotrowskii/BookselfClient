import { Entity, PrimaryColumn, Column, OneToMany } from 'typeorm';
import { MemberBook } from './member-book.entity';
import { immerable } from 'immer';

@Entity('IsbnBooks')
export class IsbnBook {
  [immerable] = true;

  @PrimaryColumn({type: 'text'})
  isbn!: string;

  @Column({ type: 'text', nullable: false })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'text', nullable: true })
  publisher!: string | null;

  @Column({ type: 'integer', nullable: true })
  yearPublished!: number | null;

  @Column({ type: 'text', nullable: true })
  language!: string | null;

  @Column({ type: 'text', nullable: true })
  coverUrl!: string | null;

  @Column({type: 'simple-json', nullable: false, default: '[]',})
  authors!: string[];

  @OneToMany(() => MemberBook, mb => mb.isbnBook)
  memberBooks!: MemberBook[];
}