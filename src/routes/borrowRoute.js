import express from "express";
import {
  borrowBook,
  getAllBorrows,
  getBorrowHistory,
  returnBook,
} from "../controllers/borrowController.js";
import {
  adminAuthMiddleware,
  userAuthMiddleware,
} from "../middleware/validation/authMiddleware.js";
import {
  newBorrowDataValidation,
  returnBorrowValidation,
} from "../middleware/validation/borrowDataValidation.js";

const router = express.Router();

//every borrow route needs a logged-in, active user (sets req.userInfo)
router.use(userAuthMiddleware);

//User
router.post("/", newBorrowDataValidation, borrowBook);
router.get("/", getBorrowHistory);

//Admin (declared before "/:_id" routes so "admin" isn't treated as an id)
router.get("/admin", adminAuthMiddleware, getAllBorrows);

router.patch("/:_id/return", returnBorrowValidation, returnBook);

export default router;
