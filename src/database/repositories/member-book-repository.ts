import { Injectable } from '@angular/core';
import { MemberBook } from '../entities/member-book.entity';
import { AppDataSource } from '../datasources/AppDataSource';
import { In, IsNull, Not, Repository } from 'typeorm';

@Injectable({
  providedIn: 'root',
})
export class MemberBookRepository {
  private get repository(): Repository<MemberBook> {
    return AppDataSource.getRepository(MemberBook);
  }

  get(id: string): Promise<MemberBook | null>{
    return this.repository.findOne({
      relations: ['isbnBook'],
      where: {id: id}
    });
  }

  getAll(): Promise<MemberBook[]> {
    return this.repository.find({
      relations: ['isbnBook'],
      order: { updatedAt: 'DESC' },
    });
  }

  getAllNotIn(ids: string[]): Promise<MemberBook[]>{
    return this.repository.find({
      relations: ['isbnBook'],
      order: { updatedAt: 'DESC' },
      where: { id: Not(In(ids))}
    })
  }

  getAllWithoutShelfBooks(): Promise<MemberBook[]>{
    return this.repository
      .createQueryBuilder('memberBook')
      .leftJoinAndSelect('memberBook.isbnBook', 'isbnBook')
      .leftJoin('memberBook.shelfBooks', 'shelfBook')        
      .where('shelfBook.id IS NULL')                        
      .getMany();
  }
}
