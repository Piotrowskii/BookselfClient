import { Injectable } from '@angular/core';
import { AppDataSource } from '../datasources/AppDataSource';
import { IsNull, MoreThan, Not, Repository } from 'typeorm';
import { Bookshelf } from '../entities/bookshelf.entity';
import { Shelf } from '../entities/shelf.entity';
import { ShelfBook } from '../entities/shelf-book.entity';
import { MemberBook } from '../entities/member-book.entity';

@Injectable({
  providedIn: 'root',
})
export class BookshelfRepository {
  private get repository(): Repository<Bookshelf> {
    return AppDataSource.getRepository(Bookshelf);
  }

  getAll(): Promise<Bookshelf[]> {
    return this.repository.find();
  }

  getAllWithoutBooks(): Promise<Bookshelf[]>{
    return this.repository.find(
      {order: {
        order: 'asc'
      }}
    );
  }

  getOneWithBooks(id: string): Promise<Bookshelf | null>{
    return this.repository.findOne({
      where: {id: id},
      relations: [
        'shelves',
        'shelves.shelfBooks',
        'shelves.shelfBooks.memberBook',
        'shelves.shelfBooks.memberBook.isbnBook',
      ]
    });
  }
  
  async softRemoveWithShelvesAndShelfbooks(id: string): Promise<void>{
    const bookshelf = await this.repository.findOne({
      where: {id: id},
      relations: [
        'shelves',
        'shelves.shelfBooks'
      ]
    });

    if(bookshelf){
      await this.repository.softRemove(bookshelf);
    }
  }

  async decrementOrderAbove(deletedOrder: number): Promise<void> {
    const bookshelvesToUpdate = await this.repository.find({
      where: { order: MoreThan(deletedOrder) }
    });

    if (bookshelvesToUpdate.length === 0) {
      return;
    }

    for (const bookshelf of bookshelvesToUpdate) {
      bookshelf.order -= 1;
    }

    await this.repository.save(bookshelvesToUpdate);
  }
}
