import express from "express";
import {
  deleteBook,
  getAdminBooks,
  getBook,
  getPublicBooks,
  insertNewBook,
  updateBook,
} from "../controllers/bookController.js";
import {
  adminAuthMiddleware,
  userAuthMiddleware,
} from "../middleware/validation/authMiddleware.js";
import {
  newBookDataValidation,
  updateBookDataValidation,
} from "../middleware/validation/bookDataValidation.js";
import { uploadBookImage } from "../middleware/uploadMiddleware.js";

const router = express.Router();

const adminOnly = [userAuthMiddleware, adminAuthMiddleware];

//Public
router.get("/", getPublicBooks);

//Admin (declared before "/:_id" so "admin" isn't treated as an id)
router.get("/admin", adminOnly, getAdminBooks);

router.get("/:_id", getBook);

//Admin: image upload runs before validation so multipart fields are in req.body
router.post(
  "/",
  adminOnly,
  uploadBookImage,
  newBookDataValidation,
  insertNewBook,
);
router.put(
  "/:_id",
  adminOnly,
  uploadBookImage,
  updateBookDataValidation,
  updateBook,
);
router.delete("/:_id", adminOnly, deleteBook);

export default router;
