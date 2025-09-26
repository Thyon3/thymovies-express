const express = require("express");
const router = express.Router();
const bookController = require("../controllers/book.controller");
const authenticationMiddleware = require("../middlware/authentication.middleware");

const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() }); // Store files in memory for Cloudinary

router.post(
  "/",
  authenticationMiddleware.protectRoute,
  upload.single("image"),
  bookController.createbook
);
router.get(
  "/",
  authenticationMiddleware.protectRoute,
  bookController.getAllBooks
);
router.delete(
  "/:bookId",
  authenticationMiddleware.protectRoute,
  bookController.deletebook
);
router.get(
  "/user",
  authenticationMiddleware.protectRoute,
  bookController.getUserbookRecommendations // Fixed: Added missing 'm' in "Recommendations"
);
router.get(
  "/:id",
  authenticationMiddleware.protectRoute,
  bookController.getbookById
);

module.exports = router;
