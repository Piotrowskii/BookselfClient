import { MemberBookStatus } from "../../../database/entities/enums/member-book-status";

export interface MemberLibraryDto {
  memberId: string;
  displayName: string;
  imageUrl: string | null;
  bookshelves: LibraryBookshelfDto[];
}

export interface LibraryBookshelfDto {
  id: string;
  name: string;
  order: number;
  bookWidth: number;
  shelves: LibraryShelfDto[];
}

export interface BookshelfNameDto {
  id: string;
  name: string;
}

export interface LibraryShelfDto {
  id: string;
  order: number;
  books: LibraryBookDto[];
}

export interface LibraryBookDto {
  id: string;
  order: number;
  title: string;
  authors: string[];
  bookStatus: MemberBookStatus;
  isbn: string | null;
  coverUrl: string | null;
}