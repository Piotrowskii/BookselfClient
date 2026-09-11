import { Injectable } from '@angular/core';
import { AppDataSource } from '../datasources/AppDataSource';
import { MemberBook } from '../entities/member-book.entity';
import { MemberBookStatus } from '../entities/enums/member-book-status';
import { In, IsNull, Not, Repository } from 'typeorm';


@Injectable({
  providedIn: 'root',
})
export class MemberBookRepository {
  private get repository(): Repository<MemberBook> {
    return AppDataSource.getRepository(MemberBook);
  }

  public async save(book: MemberBook): Promise<MemberBook> {
    return await this.repository.save(book);
  }

  public async softRemoveWithShelfBooks(bookId: string): Promise<void>{
    const book = await this.repository.findOne({
      where: {id: bookId},
      relations: ['shelfBooks']
    });

    if(book){
      await this.repository.softRemove(book);
    }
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
