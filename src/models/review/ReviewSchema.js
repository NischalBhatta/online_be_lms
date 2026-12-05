import mongoose from "mongoose";

//One review per borrow: you can only rate a book you have borrowed and returned.
const ReviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    //snapshot shown publicly, so the review list needs no User lookup
    //and never exposes the user's email or id
    userName: {
      type: String,
      required: true,
    },
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
    },
    //unique: the database refuses a second review of the same borrow
    borrowId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BorrowHistory",
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    review: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    //hidden until an admin approves it; only approved reviews count toward averageRating
    isApproved: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

//public list ("approved reviews of this book") and the average rating calculation
ReviewSchema.index({ bookId: 1, isApproved: 1 });

export default mongoose.model("Review", ReviewSchema);
