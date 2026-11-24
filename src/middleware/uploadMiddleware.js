import fs from "fs";
import path from "path";
import multer from "multer";
import { responseClient } from "./responseClient.js";

//<project root>/public is served statically by server.js
export const PUBLIC_DIR = path.join(import.meta.dirname, "../../public");
const BOOK_IMAGE_DIR = path.join(PUBLIC_DIR, "uploads/books");
const BOOK_IMAGE_URL_PREFIX = "/uploads/books/";

fs.mkdirSync(BOOK_IMAGE_DIR, { recursive: true });

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 2 * 1024 * 1024; //2MB

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, BOOK_IMAGE_DIR),
  filename: (req, file, cb) => {
    const safeName = file.originalname
      .toLowerCase()
      .replace(/[^a-z0-9.]+/g, "-")
      .slice(-60);
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_SIZE },
  fileFilter: (req, file, cb) => {
    ALLOWED_TYPES.includes(file.mimetype)
      ? cb(null, true)
      : cb(new Error("Only JPG, PNG or WEBP images are allowed"));
  },
});

//single optional "image" field; multer errors become a 400 instead of a 500
export const uploadBookImage = (req, res, next) => {
  upload.single("image")(req, res, (error) => {
    if (!error) return next();

    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Image must be 2MB or smaller"
        : error.message;
    return responseClient({ req, res, message, statusCode: 400 });
  });
};

export const getBookImageUrl = (file) =>
  file ? BOOK_IMAGE_URL_PREFIX + file.filename : "";

//delete a previously uploaded book image; missing files are ignored
export const deleteImageFile = async (imageUrl) => {
  if (!imageUrl?.startsWith(BOOK_IMAGE_URL_PREFIX)) return;

  //basename only, so a stored path can never point outside the upload folder
  const filePath = path.join(BOOK_IMAGE_DIR, path.basename(imageUrl));
  try {
    await fs.promises.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") console.log(error);
  }
};
