import { validateData } from "./joiValidation.js";
import {
  AUTHOR,
  AUTHORREQ,
  BOOK_STATUS,
  DESCRIPTION,
  GENRE,
  IS_AVAILABLE,
  ISBN,
  ISBNREQ,
  PUBLISHED_YEAR,
  TITLE,
  TITLEREQ,
} from "./joiConst.js";

export const newBookDataValidation = (req, res, next) => {
  const obj = {
    title: TITLEREQ,
    author: AUTHORREQ,
    isbn: ISBNREQ,
    publishedYear: PUBLISHED_YEAR,
    genre: GENRE,
    description: DESCRIPTION,
  };

  validateData({ req, res, next, obj });
};

//all optional: only the fields being changed are sent
export const updateBookDataValidation = (req, res, next) => {
  const obj = {
    title: TITLE,
    author: AUTHOR,
    isbn: ISBN,
    publishedYear: PUBLISHED_YEAR,
    genre: GENRE,
    description: DESCRIPTION,
    status: BOOK_STATUS,
    isAvailable: IS_AVAILABLE,
  };

  validateData({ req, res, next, obj });
};
