import mongoose from "mongoose";

//who added / last updated a book: name is stored alongside the id so lists don't need a user lookup
const AdminRefSchema = new mongoose.Schema(
  {
    name: { type: String },
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { _id: false },
);

const BookSchema = new mongoose.Schema(
  {
    //inactive books are hidden from the public book list
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    year: {
      type: Number,
    },
    author: {
      type: String,
      required: true,
      trim: true,
    },
    //relative path served by express.static, e.g. /uploads/books/1732...-cover.jpg
    imgUrl: {
      type: String,
      default: "",
    },
    isbn: {
      type: String,
      required: true,
      unique: true,
      index: 1,
      trim: true,
    },
    genre: {
      type: String,
      trim: true,
    },
    //false while a member has the book borrowed
    available: {
      type: Boolean,
      default: true,
    },
    //average of all approved review ratings, recalculated whenever a review is
    //approved, hidden or deleted (stored so the catalog never has to compute it)
    averageRating: {
      type: Number,
      default: 0,
    },
    //how many approved reviews that average is based on
    reviewCount: {
      type: Number,
      default: 0,
    },
    description: {
      type: String,
    },
    //due date of the current borrow, null when available
    expectedAvailable: {
      type: Date,
      default: null,
    },
    addedBy: {
      type: AdminRefSchema,
    },
    lastUpdated: {
      type: AdminRefSchema,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Book", BookSchema);
