import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { Environment } from '../../environments/environment.development';
import { IsbnBookRepository } from '../../database/repositories/isbn-book-repository';
import { IsbnBook } from '../../database/entities/isbn-book.entity';
import { IsbnBookDetailsDto } from '../interfaces/api/isbn-book-details-dto';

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

  public async getBookFromLocalDb(isbn: string): Promise<IsbnBook | null>{
    return await this.isbnRepository.findByIsbn(isbn);
  }

  public getBookFromServerDb(isbn: string): Observable<IsbnBookDetailsDto>{
    return this.http.get<IsbnBookDetailsDto>(`${this.environment.apiUrl()}Books/local/${isbn}`);
  }

  public getBookFromExternalApis(isbn: string): Observable<IsbnBookDetailsDto>{
    return this.http.get<IsbnBookDetailsDto>(`${this.environment.apiUrl()}Books/external/${isbn}`);
  }

  public checkForBookUpdates(isbn: string): Observable<IsbnBookDetailsDto>{
    return this.http.get<IsbnBookDetailsDto>(`${this.environment.apiUrl()}Books/update/${isbn}`);
  }


}
