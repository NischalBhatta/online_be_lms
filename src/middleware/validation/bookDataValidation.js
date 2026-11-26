import { validateData } from "./joiValidation.js";
import {
  AUTHOR,
  AUTHORREQ,
  AVAILABLE,
  BOOK_STATUS,
  DESCRIPTION,
  GENRE,
  ISBN,
  ISBNREQ,
  TITLE,
  TITLEREQ,
  YEAR,
} from "./joiConst.js";

//addedBy, lastUpdated and averageRating are set by the server, never accepted from the client

export const newBookDataValidation = (req, res, next) => {
  const obj = {
    title: TITLEREQ,
    author: AUTHORREQ,
    isbn: ISBNREQ,
    year: YEAR,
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
    year: YEAR,
    genre: GENRE,
    description: DESCRIPTION,
    status: BOOK_STATUS,
    available: AVAILABLE,
  };

  validateData({ req, res, next, obj });
};
