import { validateData } from "./joiValidation.js";
import { OBJECTIDREQ } from "./joiConst.js";

//userId comes from the access token (req.userInfo) and dueDate from the loan rule,
//so the client only sends which book; any other field is rejected

//POST /borrow  { bookId }
export const newBorrowDataValidation = (req, res, next) => {
  const obj = {
    bookId: OBJECTIDREQ,
  };

  validateData({ req, res, next, obj });
};

//PATCH /borrow/:_id/return  (the borrow id is in the URL)
export const returnBorrowValidation = (req, res, next) => {
  const obj = {
    _id: OBJECTIDREQ,
  };

  validateData({ req, res, next, obj, source: "params" });
};
