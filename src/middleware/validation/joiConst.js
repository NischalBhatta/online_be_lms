import Joi from "joi";

export const FNAME = Joi.string().min(5);
export const FNAMEREQ = FNAME.required();
export const LNAME = Joi.string().min(5);
export const LNAMEREQ = LNAME.required();
export const EMAIL = Joi.string()
  .email({
    minDomainSegments: 2,
  })
  .min(5);
export const EMAILREQ = EMAIL.required();
export const PASSWORD = Joi.string().min(5);
export const PASSWORDREQ = Joi.string().min(5).required();
export const PHONE = Joi.number();
export const PHONEREQ = PHONE.required();

export const SESSION = Joi.string().min(10).max(30);
export const SESSIONREQ = SESSION.required();
export const TOKEN = Joi.string().min(10);
export const TOKENREQ = TOKEN.required();

export const OTP = Joi.string()
  .length(6)
  .pattern(/^\d+$/, "numbers");
export const OTPREQ = OTP.required();

//Books (multipart form fields arrive as strings; Joi converts numbers/booleans)
export const TITLE = Joi.string().trim().min(1).max(200);
export const TITLEREQ = TITLE.required();
export const AUTHOR = Joi.string().trim().min(1).max(100);
export const AUTHORREQ = AUTHOR.required();
export const ISBN = Joi.string()
  .trim()
  .pattern(/^[0-9-]{10,17}$/, "ISBN (10-17 digits or dashes)");
export const ISBNREQ = ISBN.required();
export const YEAR = Joi.number()
  .integer()
  .min(1000)
  .max(new Date().getFullYear())
  .allow("");
export const GENRE = Joi.string().trim().max(50).allow("");
export const DESCRIPTION = Joi.string().max(5000).allow("");
export const BOOK_STATUS = Joi.string().valid("active", "inactive");
export const AVAILABLE = Joi.boolean();

//MongoDB ObjectId: 24 hex characters
export const OBJECTID = Joi.string().hex().length(24).messages({
  "string.hex": "{{#label}} must be a valid id",
  "string.length": "{{#label}} must be a valid id",
});
export const OBJECTIDREQ = OBJECTID.required();

//Reviews
export const RATING = Joi.number().integer().min(1).max(5).messages({
  "number.base": "{{#label}} must be a whole number from 1 to 5",
  "number.integer": "{{#label}} must be a whole number from 1 to 5",
  "number.min": "{{#label}} must be a whole number from 1 to 5",
  "number.max": "{{#label}} must be a whole number from 1 to 5",
});
export const RATINGREQ = RATING.required();
export const REVIEW_TITLE = Joi.string().trim().min(1).max(100);
export const REVIEW_TITLEREQ = REVIEW_TITLE.required();
export const REVIEW_TEXT = Joi.string().trim().max(1000).allow("");
export const IS_APPROVEDREQ = Joi.boolean().required();
