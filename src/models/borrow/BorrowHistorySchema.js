import mongoose from "mongoose";

//One document per borrow. It links a user to a book for one loan period.
//Kept in its own collection (not an array on User/Book) because history grows forever
//and we need to query it from both sides: "my borrows" and "is this book on loan?".
const BorrowHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
    },
    //snapshot of the book at borrow time, so history reads without a Book lookup
    //and still makes sense if the book is later renamed or deleted
    bookTitle: {
      type: String,
      required: true,
    },
    thumbnail: {
      type: String,
      default: "",
    },
    dueDate: {
      type: Date,
      required: true,
    },
    isReturned: {
      type: Boolean,
      default: false,
    },
    returnedDate: {
      type: Date,
      default: null,
    },
    //null until the user reviews this borrow (reviews come in a later sprint)
    reviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Review",
      default: null,
    },
  },
  {
    timestamps: true, //createdAt = the date the book was borrowed
  },
);

//"my active borrows" (borrow limit, profile page)
BorrowHistorySchema.index({ userId: 1, isReturned: 1 });

//safety net: the database refuses a second *active* borrow of the same book,
//while still allowing any number of returned ones
BorrowHistorySchema.index(
  { bookId: 1 },
  { unique: true, partialFilterExpression: { isReturned: false } },
);

export default mongoose.model("BorrowHistory", BorrowHistorySchema);
