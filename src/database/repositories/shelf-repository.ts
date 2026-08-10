import { Injectable } from '@angular/core';
import { AppDataSource } from '../datasources/AppDataSource';
import { InsertResult, Repository, UpdateResult } from 'typeorm';
import { Shelf } from '../entities/shelf.entity';

@Injectable({
  providedIn: 'root',
})
export class ShelfRepository {
  private get repository(): Repository<Shelf> {
    return AppDataSource.getRepository(Shelf);
  }

  upsert(shelfs: Shelf[] | Shelf): Promise<InsertResult>{
    return this.repository.upsert(shelfs, ['id']);
  }
}
