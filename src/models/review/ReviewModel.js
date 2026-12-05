import mongoose from "mongoose";
import ReviewSchema from "./ReviewSchema.js";

export const createReview = (reviewObj) => {
  return ReviewSchema(reviewObj).save();
};

//newest first; projection limits which fields are returned (e.g. for the public list)
export const getReviews = (filter = {}, projection) => {
  return ReviewSchema.find(filter, projection).sort({ createdAt: -1 });
};

export const updateReviewById = (_id, update) => {
  return ReviewSchema.findByIdAndUpdate(_id, update, {
    returnDocument: "after",
    runValidators: true,
  });
};

export const deleteReviewById = (_id) => {
  return ReviewSchema.findByIdAndDelete(_id);
};

export const deleteReviewsByBook = (bookId) => {
  return ReviewSchema.deleteMany({ bookId });
};

//the database averages the approved ratings itself: { average, count }
export const getRatingSummary = async (bookId) => {
  const [summary] = await ReviewSchema.aggregate([
    {
      $match: {
        bookId: new mongoose.Types.ObjectId(String(bookId)),
        isApproved: true,
      },
    },
    { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);

  return { average: summary?.average ?? 0, count: summary?.count ?? 0 };
};
