import { Injectable } from '@angular/core';
import { MemberBook } from '../entities/member-book.entity';
import { AppDataSource } from '../datasources/AppDataSource';
import { Repository } from 'typeorm';

@Injectable({
  providedIn: 'root',
})
export class MemberBookRepository {
  private get repository(): Repository<MemberBook> {
    return AppDataSource.getRepository(MemberBook);
  }

  getAll(): Promise<MemberBook[]> {
    return this.repository.find({
      where: { isDeleted: false },
      relations: ['isbnBook'],
      order: { updatedAt: 'DESC' },
    });
  }
}
