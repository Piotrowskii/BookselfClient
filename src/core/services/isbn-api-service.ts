import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { Environment } from '../../environments/environment.development';
import { IsbnBookRepository } from '../../database/repositories/isbn-book-repository';

export interface IsbnBookDetailsDto {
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
  private environment = inject(Environment);
  private isbnRepository = inject(IsbnBookRepository);

  public getBookByIsbn(isbn: string): Observable<IsbnBookDetailsDto> {
    return from(this.isbnRepository.findByIsbn(isbn)).pipe(
      switchMap((localBook) => {
        return localBook ? of({ ...localBook }) : this.http.get<IsbnBookDetailsDto>(`${this.environment.apiUrl()}Books/search/${isbn}`);
      }),
    );
  }
}
