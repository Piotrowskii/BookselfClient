import { Entity, PrimaryColumn, Column, OneToMany } from 'typeorm';
import { MemberBook } from './member-book.entity';
import { immerable } from 'immer';
import { BookSource } from './enums/book-source';
import { IsbnBookDetailsDto } from '../../core/interfaces/api/isbn-book-details-dto';

type IsbnBookProps = {
  isbn: string;
  title: string;
  description: string | null;
  publisher: string | null;
  yearPublished: number | null;
  language: string | null;
  coverUrl: string | null;
  authors: string[];
  bookSources: BookSource[];
  updatedAt: Date;
};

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

  @Column({type: 'simple-json', nullable: false, default: '[]',})
  bookSources!: BookSource[];

  @Column({type: 'datetime', nullable: false})
  updatedAt!: Date;

  @OneToMany(() => MemberBook, mb => mb.isbnBook)
  memberBooks!: MemberBook[];

  static create(props: IsbnBookProps | IsbnBookDetailsDto): IsbnBook{
    const entity = new IsbnBook();

    entity.isbn = props.isbn;
    entity.title = props.title;
    entity.description = props.description;
    entity.publisher = props.publisher;
    entity.yearPublished = props.yearPublished;
    entity.language = props.language;
    entity.coverUrl = props.coverUrl;
    entity.authors = props.authors;
    entity.memberBooks = [];
    entity.bookSources = props.bookSources;
    entity.updatedAt = props.updatedAt;

    return entity;
  }
  
  static createFromSyncDto(dto: IsbnBookDetailsDto): IsbnBook {
    return this.create(dto);
  }

}