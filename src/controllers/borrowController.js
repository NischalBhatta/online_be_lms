import { responseClient } from "../middleware/responseClient.js";
import { markBookBorrowed, markBookReturned } from "../models/book/BookModel.js";
import {
  countActiveBorrows,
  createBorrow,
  getBorrows,
  returnBorrow,
} from "../models/borrow/BorrowHistoryModel.js";

//borrowing rules: change them here only
export const LOAN_DAYS = 14;
export const MAX_ACTIVE_BORROWS = 3;

const DAY_MS = 24 * 60 * 60 * 1000;

//e.g. "11 Dec 2026"
const formatDate = (date) =>
  date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const isDuplicateKeyError = (error) =>
  error?.message?.includes("E11000 duplicate key error");

const bookNotAvailable = (req, res) =>
  responseClient({
    req,
    res,
    message: "This book is not available to borrow right now",
    statusCode: 400,
  });

//User: borrow one book. POST /borrow { bookId }
export const borrowBook = async (req, res, next) => {
  const userId = req.userInfo._id; //from the access token, never from the body
  const { bookId } = req.body;
  let book;

  try {
    //1. borrow limit
    const activeCount = await countActiveBorrows(userId);
    if (activeCount >= MAX_ACTIVE_BORROWS) {
      return responseClient({
        req,
        res,
        message: `You can borrow up to ${MAX_ACTIVE_BORROWS} books at a time. Please return one first.`,
        statusCode: 400,
      });
    }

    //2. claim the book atomically (null = inactive, already borrowed, or wrong id)
    const dueDate = new Date(Date.now() + LOAN_DAYS * DAY_MS);
    book = await markBookBorrowed(bookId, dueDate);
    if (!book) return bookNotAvailable(req, res);

    //3. write the history record (title and cover are snapshots)
    const borrow = await createBorrow({
      userId,
      bookId,
      bookTitle: book.title,
      thumbnail: book.imgUrl,
      dueDate,
    });

    return responseClient({
      req,
      res,
      statusCode: 201,
      message: `You borrowed "${book.title}". Please return it by ${formatDate(dueDate)}.`,
      payload: borrow,
    });
  } catch (error) {
    if (book && isDuplicateKeyError(error)) {
      //another active borrow of this book already exists, so the book really is on loan:
      //keep it unavailable and just refuse
      return bookNotAvailable(req, res);
    }
    //step 3 failed for another reason: release the book claimed in step 2
    book && (await markBookReturned(bookId).catch(() => {}));
    next(error);
  }
};

//User: return one of *their own* borrows. PATCH /borrow/:_id/return
export const returnBook = async (req, res, next) => {
  try {
    //userId in the filter: someone else's borrow id matches nothing, same as a wrong id
    const borrow = await returnBorrow({
      _id: req.params._id,
      userId: req.userInfo._id,
    });

    if (!borrow) {
      return responseClient({
        req,
        res,
        message: "Borrow record not found or already returned",
        statusCode: 404,
      });
    }

    await markBookReturned(borrow.bookId);

    return responseClient({
      req,
      res,
      message: `Thanks for returning "${borrow.bookTitle}".`,
      payload: borrow,
    });
  } catch (error) {
    next(error);
  }
};

//User: their own borrowing history, newest first. GET /borrow
export const getBorrowHistory = async (req, res, next) => {
  try {
    const borrows = await getBorrows({ userId: req.userInfo._id });
    return responseClient({
      req,
      res,
      message: "Borrow history",
      payload: borrows,
    });
  } catch (error) {
    next(error);
  }
};

//Admin: every borrow, with who borrowed it. GET /borrow/admin
export const getAllBorrows = async (req, res, next) => {
  try {
    const borrows = await getBorrows().populate("userId", "fName lName email");
    return responseClient({
      req,
      res,
      message: "All borrows",
      payload: borrows,
    });
  } catch (error) {
    next(error);
  }
};
