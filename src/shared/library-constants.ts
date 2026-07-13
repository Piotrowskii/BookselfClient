export const LIBRARY_CONSTANTS = {
  BOOK_HEIGHT: 2,
  BOOK_WIDTH: 0.5,
  BOOK_DEPTH: 1.5,

  SHELF_BOOK_WIDTH: 15,
  SHELF_BOOK_GAP: 0.05,
  SHELF_HEIGHT: 0.25,

  get SHELF_WIDTH(): number{
    return (this.SHELF_BOOK_GAP + this.BOOK_WIDTH) * this.SHELF_BOOK_WIDTH;
  },

  get SHELF_SPACING(): number{
    return this.SHELF_HEIGHT + this.BOOK_HEIGHT;
  }
}