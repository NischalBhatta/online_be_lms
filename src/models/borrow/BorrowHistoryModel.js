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

//"rate after return": matches only a borrow that is the user's own, returned,
//and not reviewed yet (null = not allowed to review it)
export const getReviewableBorrow = ({ _id, userId }) => {
  return BorrowHistorySchema.findOne({
    _id,
    userId,
    isReturned: true,
    reviewId: null,
  });
};

//link a review to its borrow (null unlinks it, e.g. when an admin deletes the review)
export const setBorrowReviewId = (borrowId, reviewId) => {
  return BorrowHistorySchema.findByIdAndUpdate(
    borrowId,
    { reviewId },
    { returnDocument: "after" },
  );
};

//is this book on loan right now? (blocks deleting/freeing it from the admin side)
export const hasActiveBorrowForBook = (bookId) => {
  return BorrowHistorySchema.exists({ bookId, isReturned: false });
};
