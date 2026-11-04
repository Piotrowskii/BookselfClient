import { FavouriteStatus } from "../../../database/entities/enums/favourite-status";
import { MemberBookStatus } from "../../../database/entities/enums/member-book-status";
import { BookSourceLanguage } from "../../enums/api/book-source-language";
import { IsbnBookDetailsDto } from "./isbn-book-details-dto";

export interface SyncRequestDto {
  lastRowVersion: number;
  changes: SyncPayloadDto;
  preferredLanguage: BookSourceLanguage | null; 
}

export interface SyncResponseDto {
  newRowVersion: number;
  updates: SyncPayloadDto;
}

export interface SyncPayloadDto {
  memberBooks: MemberBookSyncDto[];
  bookshelves: BookshelfSyncDto[];
  shelves: ShelfSyncDto[];
  shelfBooks: ShelfBookSyncDto[];
}

export interface SyncEntityDto {
  id: string; 
  updatedAt: string;
  deletedAt: string | null;
}

export interface MemberBookSyncDto extends SyncEntityDto {
  favouriteStatus : FavouriteStatus;
  title: string;
  authors: string[];
  bookStatus: MemberBookStatus;
  addedAt: string;
  numberOfCopies: number;
  isbn: string | null;
  memberId: string;
  isbnBook: IsbnBookDetailsDto | null;
}

export interface BookshelfSyncDto extends SyncEntityDto {
  name: string;
  order: number;
  bookWidth: number;
  memberId: string;
}

export interface ShelfSyncDto extends SyncEntityDto {
  order: number;
  bookshelfId: string;
}

export interface ShelfBookSyncDto extends SyncEntityDto {
  order: number;
  memberBookId: string;
  shelfId: string;
}

export interface SyncCheckResponseDto{
  hasUpdates: boolean;
}