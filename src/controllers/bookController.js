import mongoose from "mongoose";
import { responseClient } from "../middleware/responseClient.js";
import {
  deleteImageFile,
  getBookImageUrl,
} from "../middleware/uploadMiddleware.js";
import {
  createNewBook,
  deleteBookById,
  getAllBooks,
  getBookById,
  updateBookById,
} from "../models/book/BookModel.js";

const DUPLICATE_ISBN_MESSAGE = "A book with this ISBN already exists";

const isDuplicateKeyError = (error) =>
  error?.message?.includes("E11000 duplicate key error");

const bookNotFound = (req, res) =>
  responseClient({ req, res, message: "Book not found", statusCode: 404 });

//Admin: add a new book (optional cover image in req.file)
export const insertNewBook = async (req, res, next) => {
  const imageUrl = getBookImageUrl(req.file);
  try {
    const book = await createNewBook({
      ...req.body,
      imageUrl,
      addedBy: req.userInfo._id,
    });

    if (book?._id) {
      return responseClient({
        req,
        res,
        message: "The book has been added",
        payload: book,
      });
    }

    throw new Error("Unable to add the book, please try again later");
  } catch (error) {
    deleteImageFile(imageUrl);
    if (isDuplicateKeyError(error)) {
      error.message = DUPLICATE_ISBN_MESSAGE;
      error.statusCode = 400;
    }
    next(error);
  }
};

//Public: active books only
export const getPublicBooks = async (req, res, next) => {
  try {
    const books = await getAllBooks({ status: "active" });
    return responseClient({ req, res, message: "Books", payload: books });
  } catch (error) {
    next(error);
  }
};

//Admin: every book, including inactive ones
export const getAdminBooks = async (req, res, next) => {
  try {
    const books = await getAllBooks();
    return responseClient({ req, res, message: "Books", payload: books });
  } catch (error) {
    next(error);
  }
};

export const getBook = async (req, res, next) => {
  try {
    const { _id } = req.params;
    if (!mongoose.isValidObjectId(_id)) return bookNotFound(req, res);

    const book = await getBookById(_id);
    return book?._id
      ? responseClient({ req, res, message: "Book", payload: book })
      : bookNotFound(req, res);
  } catch (error) {
    next(error);
  }
};

//Admin: update fields and optionally replace the cover image
export const updateBook = async (req, res, next) => {
  const newImageUrl = getBookImageUrl(req.file);
  try {
    const { _id } = req.params;
    const existingBook = mongoose.isValidObjectId(_id)
      ? await getBookById(_id)
      : null;

    if (!existingBook?._id) {
      deleteImageFile(newImageUrl);
      return bookNotFound(req, res);
    }

    const update = { ...req.body };
    if (newImageUrl) update.imageUrl = newImageUrl;

    const book = await updateBookById(_id, update);

    //remove the old cover only once the new one is saved
    newImageUrl && deleteImageFile(existingBook.imageUrl);

    return responseClient({
      req,
      res,
      message: "The book has been updated",
      payload: book,
    });
  } catch (error) {
    deleteImageFile(newImageUrl);
    if (isDuplicateKeyError(error)) {
      error.message = DUPLICATE_ISBN_MESSAGE;
      error.statusCode = 400;
    }
    next(error);
  }
};

//Admin: delete the book and its cover image
export const deleteBook = async (req, res, next) => {
  try {
    const { _id } = req.params;
    if (!mongoose.isValidObjectId(_id)) return bookNotFound(req, res);

    const book = await deleteBookById(_id);
    if (!book?._id) return bookNotFound(req, res);

    deleteImageFile(book.imageUrl);
    return responseClient({ req, res, message: "The book has been deleted" });
  } catch (error) {
    next(error);
  }
};
