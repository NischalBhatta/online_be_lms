import { responseClient } from "../middleware/responseClient.js";
import { updateBookRating } from "../models/book/BookModel.js";
import {
  getReviewableBorrow,
  setBorrowReviewId,
} from "../models/borrow/BorrowHistoryModel.js";
import {
  createReview,
  deleteReviewById,
  getRatingSummary,
  getReviews,
  updateReviewById,
} from "../models/review/ReviewModel.js";

//only these fields are ever returned publicly (no userId, no email)
const PUBLIC_REVIEW_FIELDS = "userName title review rating createdAt";

const isDuplicateKeyError = (error) =>
  error?.message?.includes("E11000 duplicate key error");

//"Nischal B.": shown publicly, so first name + last initial only
const getPublicName = ({ fName = "", lName = "" }) =>
  `${fName} ${lName ? lName[0].toUpperCase() + "." : ""}`.trim();

const reviewNotFound = (req, res) =>
  responseClient({ req, res, message: "Review not found", statusCode: 404 });

//Recalculate the book's rating from its approved reviews and store it on the book.
//Recomputed from scratch (not adjusted up/down) so it can never drift from the real reviews.
export const refreshBookRating = async (bookId) => {
  const { average, count } = await getRatingSummary(bookId);
  return updateBookRating(bookId, {
    averageRating: Math.round(average * 10) / 10,
    reviewCount: count,
  });
};

//User: review one of their own returned borrows. POST /reviews
export const submitReview = async (req, res, next) => {
  const user = req.userInfo;
  const { borrowId, title, review = "", rating } = req.body;
  let newReview;

  try {
    //1. own + returned + not reviewed yet? (bookId comes from here, not from the client)
    const borrow = await getReviewableBorrow({ _id: borrowId, userId: user._id });
    if (!borrow) {
      return responseClient({
        req,
        res,
        message:
          "You can only review a book you have borrowed and returned, once per borrow",
        statusCode: 400,
      });
    }

    //2. create it (unique borrowId stops a second, simultaneous submit)
    newReview = await createReview({
      userId: user._id,
      userName: getPublicName(user),
      bookId: borrow.bookId,
      borrowId,
      title,
      review,
      rating,
    });

    //3. link it to the borrow so the app knows this borrow is reviewed
    await setBorrowReviewId(borrowId, newReview._id);

    return responseClient({
      req,
      res,
      statusCode: 201,
      message: "Thanks! Your review will appear once an admin approves it.",
      payload: newReview,
    });
  } catch (error) {
    if (!newReview && isDuplicateKeyError(error)) {
      return responseClient({
        req,
        res,
        message: "You have already reviewed this borrow",
        statusCode: 400,
      });
    }
    //step 3 failed: remove the review from step 2 so nothing is half-done
    newReview && (await deleteReviewById(newReview._id).catch(() => {}));
    next(error);
  }
};

//Public: approved reviews of one book, newest first. GET /reviews/book/:bookId
export const getBookReviews = async (req, res, next) => {
  try {
    const reviews = await getReviews(
      { bookId: req.params.bookId, isApproved: true },
      PUBLIC_REVIEW_FIELDS,
    );
    return responseClient({ req, res, message: "Reviews", payload: reviews });
  } catch (error) {
    next(error);
  }
};

//Admin: every review, with its book's title and cover. GET /reviews/admin
export const getAllReviews = async (req, res, next) => {
  try {
    const reviews = await getReviews().populate("bookId", "title imgUrl");
    return responseClient({ req, res, message: "All reviews", payload: reviews });
  } catch (error) {
    next(error);
  }
};

//Admin: approve (public, counted) or hide. PATCH /reviews/:_id { isApproved }
export const setReviewApproval = async (req, res, next) => {
  try {
    const isApproved = String(req.body.isApproved) === "true";
    const review = await updateReviewById(req.params._id, { isApproved });
    if (!review) return reviewNotFound(req, res);

    await refreshBookRating(review.bookId);

    return responseClient({
      req,
      res,
      message: isApproved
        ? "Review approved: it is now public and counted in the rating"
        : "Review hidden: it is no longer public or counted in the rating",
      payload: review,
    });
  } catch (error) {
    next(error);
  }
};

//Admin: delete a review. The borrow is unlinked so the user may review it again.
//DELETE /reviews/:_id
export const deleteReview = async (req, res, next) => {
  try {
    const review = await deleteReviewById(req.params._id);
    if (!review) return reviewNotFound(req, res);

    await setBorrowReviewId(review.borrowId, null);
    await refreshBookRating(review.bookId);

    return responseClient({ req, res, message: "The review has been deleted" });
  } catch (error) {
    next(error);
  }
};
