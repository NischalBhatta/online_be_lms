import express from "express";
import {
  deleteReview,
  getAllReviews,
  getBookReviews,
  setReviewApproval,
  submitReview,
} from "../controllers/reviewController.js";
import {
  adminAuthMiddleware,
  userAuthMiddleware,
} from "../middleware/validation/authMiddleware.js";
import {
  bookIdParamValidation,
  newReviewDataValidation,
  reviewIdParamValidation,
  updateReviewDataValidation,
} from "../middleware/validation/reviewDataValidation.js";

const router = express.Router();

const adminOnly = [userAuthMiddleware, adminAuthMiddleware];

//Public: approved reviews of a book
router.get("/book/:bookId", bookIdParamValidation, getBookReviews);

//User: review one of their own returned borrows
router.post("/", userAuthMiddleware, newReviewDataValidation, submitReview);

//Admin (declared before "/:_id" routes so "admin" isn't treated as an id)
router.get("/admin", adminOnly, getAllReviews);
router.patch(
  "/:_id",
  adminOnly,
  reviewIdParamValidation,
  updateReviewDataValidation,
  setReviewApproval,
);
router.delete("/:_id", adminOnly, reviewIdParamValidation, deleteReview);

export default router;
