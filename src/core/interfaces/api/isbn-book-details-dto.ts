interface IsbnBookDetailsDto {
  isbn: string;
  title: string;
  description: string | null;
  publisher: string | null;
  yearPublished: number | null;
  language: string | null;
  coverUrl: string | null;
  authors: string[];
}