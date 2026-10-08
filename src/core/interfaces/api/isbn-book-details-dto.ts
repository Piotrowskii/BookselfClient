import { BookSource } from "../../../database/entities/enums/book-source";

export interface IsbnBookDetailsDto {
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
}