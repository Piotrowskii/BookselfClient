import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToOne,
  OneToMany
} from 'typeorm';
import { IsbnBook } from './isbn-book.entity';
import { ShelfBook } from './shelf-book.entity';
import { MemberBookStatus } from './enums/member-book-status';
import { SyncEntity } from './abstractions/sync-entity';
import { immerable } from 'immer';
import { v7 as uuidv7} from 'uuid';
import { SyncStatus } from './enums/sync-status';
import { FavouriteStatus } from './enums/favourite-status';
import { MemberBookSyncDto } from '../../core/interfaces/api/syncing-dtos';

type MemberBookProps = {
  favouriteStatus: FavouriteStatus;
  title: string;
  authors: string[];
  bookStatus: MemberBookStatus;
  numberOfCopies: number;
  isbn: string | null;
};

@Entity('MemberBooks')
export class MemberBook extends SyncEntity{
  [immerable] = true;

  @Column({ type: 'integer', nullable: false})
  favouriteStatus!: FavouriteStatus

  @Column({type: 'text', nullable: false})
  title!: string;

  @Column({type: 'simple-json', nullable: false, default: '[]',})
  authors!: string[];

  @Column({ type: 'integer', nullable: false})
  bookStatus!: MemberBookStatus;

  @Column({type: 'datetime', nullable: false})
  addedAt!: Date;

  @Column({type: 'integer', nullable: false})
  numberOfCopies!: number;

  @Column({type: 'text', nullable: true})
  isbn!: string | null;

  @ManyToOne(() => IsbnBook, b => b.memberBooks, { onDelete: 'SET NULL', nullable: true})
  @JoinColumn({ name: 'isbn' })
  isbnBook!: IsbnBook | null;

  @OneToMany(() => ShelfBook, sb => sb.memberBook, { cascade: ['soft-remove'] })
  shelfBooks!: ShelfBook[];

  static create(props: MemberBookProps): MemberBook{
    const entity = new MemberBook();

    entity.id = uuidv7();
    entity.updatedAt = new Date();
    entity.deletedAt = null;
    entity.syncStatus = SyncStatus.NotSynced;

    entity.shelfBooks = [];
    entity.favouriteStatus = props.favouriteStatus;
    entity.title = props.title;
    entity.authors = props.authors;
    entity.bookStatus = props.bookStatus;
    entity.numberOfCopies = props.numberOfCopies;
    entity.addedAt = new Date();
    entity.isbn = props.isbn;

    return entity;
  }

  static createFromSyncDto(dto: MemberBookSyncDto): MemberBook {
    const entity = new MemberBook();

    entity.id = dto.id;
    entity.updatedAt = new Date(dto.updatedAt);
    entity.deletedAt = dto.deletedAt ? new Date(dto.deletedAt) : null;
    entity.syncStatus = SyncStatus.Synced; 

    entity.shelfBooks = [];
    entity.favouriteStatus = dto.favouriteStatus;
    entity.title = dto.title;
    entity.authors = dto.authors;
    entity.bookStatus = dto.bookStatus;
    entity.numberOfCopies = dto.numberOfCopies;
    entity.addedAt = new Date(dto.addedAt);
    entity.isbn = dto.isbn;

    return entity;
  }

  toSyncDto(memberId: string): MemberBookSyncDto {
    return {
      id: this.id,
      updatedAt: this.updatedAt.toISOString(),
      deletedAt: this.deletedAt ? this.deletedAt.toISOString() : null,
      favouriteStatus: this.favouriteStatus,
      title: this.title,
      authors: this.authors,
      bookStatus: this.bookStatus,
      addedAt: this.addedAt.toISOString(),
      numberOfCopies: this.numberOfCopies,
      isbn: this.isbn,
      memberId: memberId,
      isbnBook: this.isbnBook || null,
    };
  }

  get bookTitle(): string{
    return this.isbnBook?.title ?? this.title;
  }

  get bookAuthors(): string[]{
    return this.isbnBook?.authors ?? this.authors;
  }

  get hasCover(): boolean{
    const coverUrl = this.isbnBook?.coverUrl;
    return coverUrl != undefined && coverUrl != null;
  }

  get bookStatusColor(): string{
    switch (this.bookStatus) {
      case MemberBookStatus.Unread:
        return 'status-unread';
      case MemberBookStatus.Reading:
        return 'status-reading';
      case MemberBookStatus.Read:
        return 'status-read';
      case MemberBookStatus.Abandoned:
        return 'status-abandoned';
      default:
        return 'medium';
    }
  }

  //import { book, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle, } from 'ionicons/icons';
  //addIcons({ book, bookOutline, checkmarkCircle, removeCircle, trash, helpCircle});
  get bookStatusIcon(): string{
    switch (this.bookStatus){
      case MemberBookStatus.Unread:
      return 'book-outline';
    case MemberBookStatus.Reading:
      return 'book';
    case MemberBookStatus.Read:
      return 'checkmark-circle';
    case MemberBookStatus.Abandoned:
      return 'remove-circle';
    default:
      return 'help-circle';
    }
  }

  get bookStatusLabel(): string {
    switch (this.bookStatus) {
      case MemberBookStatus.Unread:
        return 'Nieprzeczytana';
      case MemberBookStatus.Read:
        return 'Przeczytana';
      case MemberBookStatus.Reading:
        return 'Czytana';
      case MemberBookStatus.Abandoned:
        return 'Porzucona';
      default:
        return 'Nieznany';
    }
  }
}