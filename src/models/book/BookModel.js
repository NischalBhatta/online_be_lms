import BookSchema from "./BookSchema.js";

export const createNewBook = (bookObj) => {
  return BookSchema(bookObj).save();
};

//newest first
export const getAllBooks = (filter = {}) => {
  return BookSchema.find(filter).sort({ createdAt: -1 });
};

export const getBookById = (_id) => {
  return BookSchema.findById(_id);
};

export const updateBookById = (_id, update) => {
  return BookSchema.findByIdAndUpdate(_id, update, {
    returnDocument: "after",
    runValidators: true,
  });
};

//atomic check-and-claim: the availability check is part of the filter, so if two
//users borrow at the same moment only one update matches; the other gets null.
//null also covers a wrong id, an inactive book, or a book that is already borrowed.
export const markBookBorrowed = (_id, dueDate) => {
  return BookSchema.findOneAndUpdate(
    { _id, status: "active", available: true },
    { available: false, expectedAvailable: dueDate },
    { returnDocument: "after" },
  );
};

//store the recalculated rating on the book (see reviewController refreshBookRating)
export const updateBookRating = (_id, { averageRating, reviewCount }) => {
  return BookSchema.findByIdAndUpdate(
    _id,
    { averageRating, reviewCount },
    { returnDocument: "after" },
  );
};

//book is back on the shelf (also used to undo markBookBorrowed if saving the borrow fails)
export const markBookReturned = (_id) => {
  return BookSchema.findByIdAndUpdate(
    _id,
    { available: true, expectedAvailable: null },
    { returnDocument: "after" },
  );
};

export const deleteBookById = (_id) => {
  return BookSchema.findByIdAndDelete(_id);
};
