import { Component, inject, signal } from '@angular/core';
import { MemberBookRepository } from '../../../database/repositories/member-book-repository';
import { ShelfRepository } from '../../../database/repositories/shelf-repository';
import { BookshelfRepository } from '../../../database/repositories/bookshelf-repository';
import { ShelfBookRepository } from '../../../database/repositories/shelf-book-repository';
import { MemberBook } from '../../../database/entities/member-book.entity';
import { ShelfBook } from '../../../database/entities/shelf-book.entity';
import { MemberBookStatus } from '../../../database/entities/enums/member-book-status';
import { FavouriteStatus } from '../../../database/entities/enums/favourite-status';
import { Shelf } from '../../../database/entities/shelf.entity';
import { Bookshelf } from '../../../database/entities/bookshelf.entity';
import { IonButton } from '@ionic/angular';
import { BookshelfService } from '../../../core/services/bookshelf-service';

@Component({
  imports: [IonButton],
  selector: 'app-add-performance-test-bookshelf',
  styleUrl: './add-performance-test-bookshelf.css',
  templateUrl: './add-performance-test-bookshelf.html',
})
export class AddPerformanceTestBookshelf {
  private memberBookRepo = inject(MemberBookRepository);
  private shelfRepo = inject(ShelfRepository);
  private bookshelfRepo = inject(BookshelfRepository);
  private shelfBookRepo = inject(ShelfBookRepository);
  private bookshelfService = inject(BookshelfService);

  protected busyAdding = signal(false);

  public async generatePerformanceBookshelf(): Promise<void> {
    if(this.busyAdding()) return;
    this.busyAdding.set(true);

    // 1. Create and save the bookshelf using the static factory method
    const performanceBookshelf = Bookshelf.create({
      name: "Performance Test Bookshelf",
      order: 3,
      bookWidth: 20,
    });

    await this.bookshelfRepo.save([performanceBookshelf]);

    // 2. Create and save 8 shelves
    const performanceShelves: Shelf[] = [];

    for (let i = 1; i <= 8; i++) {
      performanceShelves.push(
        Shelf.create({
          order: i,
          bookshelfId: performanceBookshelf.id,
        })
      );
    }

    await this.shelfRepo.save(performanceShelves);

    // 3. Create 100 books and shelf-books for each shelf
    const performanceMemberBooks: MemberBook[] = [];
    const performanceShelfBooks: ShelfBook[] = [];

    for (let shelfIndex = 0; shelfIndex < performanceShelves.length; shelfIndex++) {
      const shelf = performanceShelves[shelfIndex];

      for (let bookIndex = 1; bookIndex <= 100; bookIndex++) {
        
        // Create the book
        const book = MemberBook.create({
          title: `Performance Book ${shelfIndex + 1}-${bookIndex}`,
          authors: [`Author ${((bookIndex - 1) % 10) + 1}`],
          bookStatus: Math.floor(Math.random() * 5) as MemberBookStatus,
          favouriteStatus: FavouriteStatus.None,
          numberOfCopies: 1,
          isbn: null,
        });

        // Create the relationship
        const shelfBook = ShelfBook.create({
          order: bookIndex,
          memberBookId: book.id,
          shelfId: shelf.id,
        });

        performanceMemberBooks.push(book);
        performanceShelfBooks.push(shelfBook);
      }
    }

    // 4. Save all 800 books concurrently
    await Promise.all(
      performanceMemberBooks.map((book) => this.memberBookRepo.save(book))
    );

    // 5. Save all 800 shelf-book relationships in batch
    await this.shelfBookRepo.save(performanceShelfBooks);
    this.bookshelfService.availableBookshelves.reload();

    this.busyAdding.set(false);
  }
}
