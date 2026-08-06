import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToOne
} from 'typeorm';
import { IsbnBook } from './isbn-book.entity';
import { ShelfBook } from './shelf-book.entity';
import { MemberBookStatus } from './enums/member-book-status';
import { SyncEntity } from './abstractions/sync-entity';
import { immerable } from 'immer';

@Entity('MemberBooks')
export class MemberBook extends SyncEntity{
  [immerable] = true;

  @Column({type: 'boolean', nullable: false})
  isFavourite!: boolean;

  @Column({type: 'text', nullable: false})
  title!: string;

  @Column({type: 'simple-json', nullable: false, default: '[]',})
  authors!: string[];

  @Column({ type: 'integer', nullable: false})
  bookStatus!: MemberBookStatus;

  @Column({type: 'datetime', nullable: false})
  addedAt!: Date;

  @Column({type: 'text', nullable: true})
  isbn!: string | null;

  @ManyToOne(() => IsbnBook, b => b.memberBooks, { onDelete: 'SET NULL', nullable: true})
  @JoinColumn({ name: 'isbn' })
  isbnBook?: IsbnBook | null;

  @OneToOne(() => ShelfBook, sb => sb.memberBook, { nullable: true})
  shelfBook?: ShelfBook | null;

  get bookTitle(): string{
    return this.isbnBook?.title ?? this.title;
  }

  get hasCover(): boolean{
    const coverUrl = this.isbnBook?.coverUrl;
    return coverUrl != undefined && coverUrl != null;
  }

  get bookStatusColor(): string{
    switch (this.bookStatus) {
      case MemberBookStatus.Unread:
        return 'medium';

      case MemberBookStatus.Reading:
        return 'primary';

      case MemberBookStatus.Read:
        return 'success';

      case MemberBookStatus.Abandoned:
        return 'warning';

      case MemberBookStatus.Removed:
        return 'danger';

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

    case MemberBookStatus.Removed:
      return 'trash';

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
      case MemberBookStatus.Removed:
        return 'Usunięta';
      default:
        return 'Nieznany';
    }
  }
}