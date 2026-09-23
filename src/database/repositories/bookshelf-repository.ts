import { Injectable } from '@angular/core';
import { AppDataSource } from '../datasources/AppDataSource';
import { IsNull, MoreThan, Not, Raw, Repository } from 'typeorm';
import { Bookshelf } from '../entities/bookshelf.entity';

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

  save(bookshelfs: Bookshelf[]): Promise<Bookshelf[]>{
    return this.repository.save(bookshelfs);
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
      relations: {
        shelves: {
          shelfBooks: {
            memberBook: {
              isbnBook: true
            }
          }
        }
      }
    });
  }
  
  async softRemoveWithShelvesAndShelfbooks(id: string): Promise<void>{
    const bookshelf = await this.repository.findOne({
      where: {id: id},
      relations: {
        shelves: {
          shelfBooks: true
        }
      }
    });

    if(bookshelf){
      await this.repository.softRemove(bookshelf);
    }
  }

  async getMaxOrder(): Promise<number | null>{
    return this.repository.maximum('order');
  }

  async isNameTaken(name: string): Promise<boolean>{
    return await this.repository.exists({
      where: {
        name: Raw((alias) => `LOWER(${alias}) = :name`, {name: name.toLowerCase()})
      }
    });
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
