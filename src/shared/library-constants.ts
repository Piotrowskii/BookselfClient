import seedrandom from "seedrandom";
import { ShelfBook } from "../database/entities/shelf-book.entity";

export const LIBRARY_CONSTANTS = {
  BOOK_HEIGHT: 2,
  BOOK_WIDTH: 0.42,
  BOOK_DEPTH: 1.5,
  BOOK_DEPTH_GAP: 0.1,
  BOOK_ANIMATION_SPEED: 10,

  SHELF_BOOK_GAP: 0,
  SHELF_HEIGHT: 0.25,
  SHELF_TOP_GAP: 0.3,
  SHELF_DEPTH_GAP: 0.2,
  SHELF_SELECTEDBOOK_FRONT_GAP: 0.5,
  SHELF_EDGEBOOK_FRONT_GAP: 0.5,

  SHELF_SIGN_OFFSET: 0.45,

  BOOKSHELF_THICKNESS: 0.5,

  CAMERA_BOOKSHELF_DISTANCE: 14,

  get SHELF_SPACING(): number{
    return this.SHELF_HEIGHT + this.BOOK_HEIGHT + this.SHELF_TOP_GAP;
  },
  
  get SHELF_DEPTH(): number{
    return this.BOOK_DEPTH + this.BOOK_DEPTH_GAP;
  },

  get SHELF_TOTAL_DEPTH(): number{
    return this.SHELF_DEPTH + this.SHELF_DEPTH_GAP; 
  },

  getShelfWidth(bookWidth: number): number{
    return ((this.SHELF_BOOK_GAP + this.BOOK_WIDTH) * bookWidth) - this.SHELF_BOOK_GAP;
  },

  getShelfBookSeed(shelfBook: ShelfBook){
    return shelfBook.memberBook.isbnBook?.isbn ?? shelfBook.memberBook.title;
  },

  getShelfBookScale(seed: string): Dimensions3D {
    const rng = seedrandom(seed + '_scale');
  
    return {
      width: 1,
      height: 0.92 + (rng() * 0.08), 
      depth: 0.95 + (rng() * 0.05)
    }
  }
}