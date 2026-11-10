import { Injectable } from '@angular/core';
import { AppDataSource } from '../datasources/AppDataSource';
import { MemberBook } from '../entities/member-book.entity';
import { MemberBookStatus } from '../entities/enums/member-book-status';
import { In, IsNull, Not, Repository } from 'typeorm';
import { ShelfBook } from '../entities/shelf-book.entity';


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
      relations: {
        shelfBooks: true
      }
    });

    if(book){
      const softRemovedBook = await this.repository.softRemove(book);

      const shelfBookRepo = AppDataSource.getRepository(ShelfBook);
      
      if (softRemovedBook.shelfBooks && softRemovedBook.shelfBooks.length > 0) {
        await shelfBookRepo.save(softRemovedBook.shelfBooks);
      }
      
      await this.repository.save(softRemovedBook);
    }
  }

  get(id: string): Promise<MemberBook | null>{
    return this.repository.findOne({
      relations: {
        isbnBook: true
      },
      where: {id: id}
    });
  }

  getAll(): Promise<MemberBook[]> {
    return this.repository.find({
      relations: {
        isbnBook: true,
        shelfBooks: true
      },
    });
  }

  getAllNotIn(ids: string[]): Promise<MemberBook[]>{
    return this.repository.find({
      relations: {
        isbnBook: true
      },
      order: { updatedAt: 'DESC' },
      where: { id: Not(In(ids))}
    });
  }

  getAllWithShelfBooksOnOtherBookshelves(excludedBookshelfId: string): Promise<MemberBook[]> {
    return this.repository
      .createQueryBuilder('memberBook')
      .leftJoinAndSelect('memberBook.isbnBook', 'isbnBook')
      .innerJoinAndSelect('memberBook.shelfBooks', 'sb')
      .innerJoin('sb.shelf', 'shelf')
      .where('shelf.bookshelfId != :excludedId', { excludedId: excludedBookshelfId })
      .getMany();
  }

  alreadyExistsByIsbn(isbn: string): Promise<boolean>{
    return this.repository.existsBy({isbn});
  }

  alreadyExistsByTitle(title: string): Promise<boolean>{
    return this.repository.existsBy({title: title.toLowerCase()});
  }

  async countPlacedShelfBooks(id: string): Promise<number> {
    const book = await this.repository.findOne({
      where: {id: id},
      relations: {shelfBooks: true}
    });
    return book?.shelfBooks.length ?? 0;
  }
}
