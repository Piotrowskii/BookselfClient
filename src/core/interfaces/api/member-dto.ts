export interface IsbnBookDetailsDto {
  isbn: string;
  title: string;
  description?: string;
  publisher?: string;
  yearPublished?: number;
  language?: string;
  coverUrl?: string;
  authors: string[];
}

export interface MemberProfileDto {
  memberId: string;
  displayName: string;
  description?: string;
  country?: string;
  imageUrl?: string;
  isOnline: boolean;
  totalBooksCount: number;
  readBooksCount: number;
  topAuthors: string[];
  recentlyAddedBooks: IsbnBookDetailsDto[];
  recentlyRead: IsbnBookDetailsDto[];
  recentlyFavourited: IsbnBookDetailsDto[];
  currentlyReading: IsbnBookDetailsDto[];
  superFavourites: IsbnBookDetailsDto[];
}
