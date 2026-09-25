import { DataSource } from 'typeorm';
import { Bookshelf } from '../entities/bookshelf.entity';
import { IsbnBook } from '../entities/isbn-book.entity';
import { MemberBook } from '../entities/member-book.entity';
import { Shelf } from '../entities/shelf.entity';
import { ShelfBook } from '../entities/shelf-book.entity';
import { SyncInfo } from '../entities/sync-info.entity';
import { SyncStatus } from '../entities/enums/sync-status';
import { MemberBookStatus } from '../entities/enums/member-book-status';
import { v7 as uuidv7} from 'uuid';
import { FavouriteStatus } from '../entities/enums/favourite-status';

const generateGuidV7 = () => uuidv7();

export async function seedDatabaseAsync(dataSource: DataSource): Promise<void> {
  const bookshelfRepo = dataSource.getRepository(Bookshelf);
  const isbnBookRepo = dataSource.getRepository(IsbnBook);
  const memberBookRepo = dataSource.getRepository(MemberBook);
  const shelfRepo = dataSource.getRepository(Shelf);
  const shelfBookRepo = dataSource.getRepository(ShelfBook);
  const syncInfoRepo = dataSource.getRepository(SyncInfo);

  // Prevent re-seeding if data already exists
  const existingBookshelves = await bookshelfRepo.count();
  if (existingBookshelves > 0) return;

  const now = new Date();

  // 1. Create SyncInfo for the local app
  await syncInfoRepo.save({
    id: 1,
    hasPendingChanges: false,
    lastSyncAt: now,
    syncToken: generateGuidV7()
  });

  // 2. Create the ISBN Book
  const isbnBook = isbnBookRepo.create({
    isbn: "978-3-16-148410-0",
    title: "Mastering Entity Framework",
    description:
      "A comprehensive guide to Entity Framework, covering data modeling, migrations, LINQ, and performance optimization.",
    publisher: "TechPress Publishing",
    yearPublished: 2024,
    language: "English",
    coverUrl: "https://picsum.photos/200/300",
    authors: ["Jane Doe"],
  });
  await isbnBookRepo.save(isbnBook);

  // 3. Create Bookshelves
  const bookshelfId = generateGuidV7();
  const bookshelf = bookshelfRepo.create({
    id: bookshelfId,
    name: "My Main Bookshelf",
    updatedAt: now,
    syncStatus: SyncStatus.NotSynced,
    order: 1,
    bookWidth: 15
  });
  await bookshelfRepo.save(bookshelf);

  const bookshelfId2 = generateGuidV7();
  const bookshelf2 = bookshelfRepo.create({
    id: bookshelfId2,
    name: "My Not Main Bookshelf",
    updatedAt: now,
    syncStatus: SyncStatus.NotSynced,
    order: 2,
    bookWidth: 20
  });
  await bookshelfRepo.save(bookshelf2);

  // 4. Create 6 Shelves
  const shelves: Shelf[] = [];
  for (let i = 1; i <= 6; i++) {
    shelves.push(shelfRepo.create({
      id: generateGuidV7(),
      order: i,
      bookshelfId: bookshelfId, 
      updatedAt: now,
      syncStatus: SyncStatus.NotSynced
    }));
  }
  await shelfRepo.save(shelves);

  // 4.5 Create Shelves for second bookshelf
  const shelves2: Shelf[] = [];
  for (let i = 1; i <= 5; i++) {
    shelves2.push(shelfRepo.create({
      id: generateGuidV7(),
      order: i,
      bookshelfId: bookshelfId2, 
      updatedAt: now,
      syncStatus: SyncStatus.NotSynced
    }));
  }
  await shelfRepo.save(shelves2)

  // 5. Generate 20 MemberBooks and ShelfBooks
  const memberBooks: MemberBook[] = [];
  const shelfBooks: ShelfBook[] = [];

  for (let i = 1; i <= 25; i++) {
    const bookId = generateGuidV7();
    const shelfBookId = generateGuidV7();
    
    // Put first 15 books in Shelf 1, and 1 book in each of the remaining 5 shelves
    const targetShelfId = i <= 20 ? shelves[0].id : shelves[i - 20].id;
    const isSpecialIsbnBook = i === 1; // First book gets the ISBN reference
    
    const randomStatus = Math.floor(Math.random() * 5) as MemberBookStatus;
    const randomAuthor = Math.random() < 0.5 ? "Author 1" : "Author 2";

    // Create MemberBook
    memberBooks.push(memberBookRepo.create({
      id: bookId,
      title: `Seeded Book ${i}`,
      authors: [randomAuthor],
      bookStatus: randomStatus,
      favouriteStatus: FavouriteStatus.None,
      addedAt: now,
      updatedAt: now,
      syncStatus: SyncStatus.NotSynced,
      isbn: isSpecialIsbnBook ? isbnBook.isbn : null
    }));

    // Create corresponding ShelfBook link
    shelfBooks.push(shelfBookRepo.create({
      id: shelfBookId,
      order: i > 20 ? 1 : i,
      memberBookId: bookId, 
      shelfId: targetShelfId,
      updatedAt: now,
      syncStatus: SyncStatus.NotSynced
    }));
  }

  // Save all books and their relationships
  await memberBookRepo.save(memberBooks);
  await shelfBookRepo.save(shelfBooks);


  // 6. Create a large bookshelf for performance testing
  const performanceBookshelfId = generateGuidV7();

  const performanceBookshelf = bookshelfRepo.create({
    id: performanceBookshelfId,
    name: "Performance Test Bookshelf",
    updatedAt: now,
    syncStatus: SyncStatus.NotSynced,
    order: 3,
    bookWidth: 15,
  });

  await bookshelfRepo.save(performanceBookshelf);

  // 7. Create 8 shelves
  const performanceShelves: Shelf[] = [];

  for (let i = 1; i <= 8; i++) {
    performanceShelves.push(
      shelfRepo.create({
        id: generateGuidV7(),
        order: i,
        bookshelfId: performanceBookshelfId,
        updatedAt: now,
        syncStatus: SyncStatus.NotSynced,
      })
    );
  }

  await shelfRepo.save(performanceShelves);

  // 8. Create 100 books for each shelf
  const performanceMemberBooks: MemberBook[] = [];
  const performanceShelfBooks: ShelfBook[] = [];

  for (let shelfIndex = 0; shelfIndex < performanceShelves.length; shelfIndex++) {
    const shelf = performanceShelves[shelfIndex];

    for (let bookIndex = 1; bookIndex <= 100; bookIndex++) {
      const bookId = generateGuidV7();
      const shelfBookId = generateGuidV7();

      performanceMemberBooks.push(
        memberBookRepo.create({
          id: bookId,
          title: `Performance Book ${shelfIndex + 1}-${bookIndex}`,
          authors: [`Author ${((bookIndex - 1) % 10) + 1}`],
          bookStatus: Math.floor(Math.random() * 5) as MemberBookStatus,
          favouriteStatus: FavouriteStatus.None,
          addedAt: now,
          updatedAt: now,
          syncStatus: SyncStatus.NotSynced,
          isbn: null,
        })
      );

      performanceShelfBooks.push(
        shelfBookRepo.create({
          id: shelfBookId,
          order: bookIndex,
          memberBookId: bookId,
          shelfId: shelf.id,
          updatedAt: now,
          syncStatus: SyncStatus.NotSynced,
        })
      );
    }
  }

  // Save all 800 books
  await memberBookRepo.save(performanceMemberBooks);

  // Save all 800 shelf-book relationships
  await shelfBookRepo.save(performanceShelfBooks);
}