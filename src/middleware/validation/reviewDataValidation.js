import { validateData } from "./joiValidation.js";
import {
  IS_APPROVEDREQ,
  OBJECTIDREQ,
  RATINGREQ,
  REVIEW_TEXT,
  REVIEW_TITLEREQ,
} from "./joiConst.js";

//Joi checks the shape of the request. Whether the borrow is the user's own, returned
//and not yet reviewed needs the database, so the controller checks that.
//userId/userName come from the token and bookId from the borrow, so the client
//can't send them; isApproved is admin-only.

//POST /reviews  { borrowId, title, review, rating }
export const newReviewDataValidation = (req, res, next) => {
  const obj = {
    borrowId: OBJECTIDREQ,
    title: REVIEW_TITLEREQ,
    review: REVIEW_TEXT,
    rating: RATINGREQ,
  };

  validateData({ req, res, next, obj });
};

//PATCH /reviews/:_id  { isApproved } (admin approve / hide)
export const updateReviewDataValidation = (req, res, next) => {
  const obj = {
    isApproved: IS_APPROVEDREQ,
  };

  validateData({ req, res, next, obj });
};

//PATCH / DELETE /reviews/:_id
export const reviewIdParamValidation = (req, res, next) => {
  const obj = {
    _id: OBJECTIDREQ,
  };

  validateData({ req, res, next, obj, source: "params" });
};

//GET /reviews/book/:bookId
export const bookIdParamValidation = (req, res, next) => {
  const obj = {
    bookId: OBJECTIDREQ,
  };

  validateData({ req, res, next, obj, source: "params" });
};
