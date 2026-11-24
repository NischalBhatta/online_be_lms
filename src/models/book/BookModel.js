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
    new: true,
    runValidators: true,
  });
};

export const deleteBookById = (_id) => {
  return BookSchema.findByIdAndDelete(_id);
};
