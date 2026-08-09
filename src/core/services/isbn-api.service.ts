import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface BookSearchResponse {
  isbn: string;
  title: string;
  description: string | null;
  publisher: string | null;
  yearPublished: number | null;
  language: string | null;
  coverUrl: string | null;
  authors: string[];
}

@Injectable({
  providedIn: 'root',
})
export class IsbnApiService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:5121/api/Books/search';

  public getBookByIsbn(isbn: string): Observable<BookSearchResponse> {
    return this.http.get<BookSearchResponse>(`${this.apiUrl}/${isbn}`);
  }
}
