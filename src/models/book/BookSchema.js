import mongoose from "mongoose";

const BookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      type: String,
      required: true,
      trim: true,
    },
    isbn: {
      type: String,
      required: true,
      unique: true,
      index: 1,
      trim: true,
    },
    publishedYear: {
      type: Number,
    },
    genre: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
    },
    //relative path served by express.static, e.g. /uploads/books/1732...-cover.jpg
    imageUrl: {
      type: String,
      default: "",
    },
    //inactive books are hidden from the public book list
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    //for the borrow feature
    isAvailable: {
      type: Boolean,
      default: true,
    },
    expectedAvailable: {
      type: Date,
      default: null,
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Book", BookSchema);
