export const LIBRARY_CONSTANTS = {
  BOOK_HEIGHT: 2,
  BOOK_WIDTH: 0.5,
  BOOK_DEPTH: 1.5,

  SHELF_BOOK_WIDTH: 15,
  SHELF_BOOK_GAP: 0.05,
  SHELF_HEIGHT: 0.25,
  SHELF_TOP_GAP: 0.3,
  SHELF_DEPTH_GAP: 0.2, //TODO: add separate book depth gap, and shelf depth gap

  BOOKSHELF_THICKNESS: 0.5,

  get SHELF_WIDTH(): number{
    return (this.SHELF_BOOK_GAP + this.BOOK_WIDTH) * this.SHELF_BOOK_WIDTH;
  },

  get SHELF_SPACING(): number{
    return this.SHELF_HEIGHT + this.BOOK_HEIGHT + this.SHELF_TOP_GAP;
  },
  
  get SHELF_DEPTH(): number{
    return this.SHELF_DEPTH_GAP + this.BOOK_DEPTH;
  }
}