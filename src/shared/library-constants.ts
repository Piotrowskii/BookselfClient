export const LIBRARY_CONSTANTS = {
  BOOK_HEIGHT: 2,
  BOOK_WIDTH: 0.5,
  BOOK_DEPTH: 1.5,
  BOOK_DEPTH_GAP: 0.1,

  SHELF_BOOK_WIDTH: 15,
  SHELF_BOOK_GAP: 0.01,
  SHELF_HEIGHT: 0.25,
  SHELF_TOP_GAP: 0.3,
  SHELF_DEPTH_GAP: 0.1,

  BOOKSHELF_THICKNESS: 0.5,

  CAMERA_BOOKSHELF_DISTANCE: 14,

  get SHELF_WIDTH(): number{
    return ((this.SHELF_BOOK_GAP + this.BOOK_WIDTH) * this.SHELF_BOOK_WIDTH) - this.SHELF_BOOK_GAP;
  },

  get SHELF_SPACING(): number{
    return this.SHELF_HEIGHT + this.BOOK_HEIGHT + this.SHELF_TOP_GAP;
  },
  
  get SHELF_DEPTH(): number{
    return this.BOOK_DEPTH + this.BOOK_DEPTH_GAP;
  },

  get SHELF_TOTAL_DEPTH(): number{
    return this.SHELF_DEPTH + this.SHELF_DEPTH_GAP; 
  }
}