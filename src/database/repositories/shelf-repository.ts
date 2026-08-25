import { Injectable } from '@angular/core';
import { AppDataSource } from '../datasources/AppDataSource';
import { InsertResult, Repository, UpdateResult } from 'typeorm';
import { Shelf } from '../entities/shelf.entity';
import { ShelfBook } from '../entities/shelf-book.entity';

@Injectable({
  providedIn: 'root',
})
export class ShelfRepository {
  private get repository(): Repository<Shelf> {
    return AppDataSource.getRepository(Shelf);
  }

  save(shelfs: Shelf[]): Promise<Shelf[]>{
    return this.repository.save(shelfs);
  }

  getAllWithWrongBookOrder(): Promise<Shelf[]>{
    return this.repository
      .createQueryBuilder('shelf')
      .leftJoinAndSelect('shelf.shelfBooks', 'sb_rel') 
      .where((qb) => {
        const subQuery = qb
          .subQuery()
          .select('sb.shelfId')
          .from(ShelfBook, 'sb')
          .where('sb.deletedAt IS NULL')
          .groupBy('sb.shelfId')
          .having('MIN(sb.order) != 1')
          .orHaving('MAX(sb.order) != COUNT(sb.id)')
          .getQuery();
          
        return `shelf.id IN ${subQuery}`;
      })
      .getMany();
  }
}
