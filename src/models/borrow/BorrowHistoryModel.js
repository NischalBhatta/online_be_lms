import BorrowHistorySchema from "./BorrowHistorySchema.js";

export const createBorrow = (borrowObj) => {
  return BorrowHistorySchema(borrowObj).save();
};

//newest first; filter is { userId } for a member's own history, {} for admin
export const getBorrows = (filter = {}) => {
  return BorrowHistorySchema.find(filter).sort({ createdAt: -1 });
};

//how many books the user currently has (used for the borrow limit)
export const countActiveBorrows = (userId) => {
  return BorrowHistorySchema.countDocuments({ userId, isReturned: false });
};

//atomic: only matches a borrow that is not returned yet, so returning twice
//(double click, two tabs) updates nothing the second time and returns null
export const returnBorrow = (filter) => {
  return BorrowHistorySchema.findOneAndUpdate(
    { ...filter, isReturned: false },
    { isReturned: true, returnedDate: new Date() },
    { returnDocument: "after" },
  );
};

//is this book on loan right now? (blocks deleting/freeing it from the admin side)
export const hasActiveBorrowForBook = (bookId) => {
  return BorrowHistorySchema.exists({ bookId, isReturned: false });
};
