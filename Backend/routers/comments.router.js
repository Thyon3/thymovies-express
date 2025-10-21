const express = require("express");
const router = express.Router();

const authenticationMiddleware = require("../middlware/authentication.middleware");
const commentsController = require("../controllers/comments.controller");
// comments routers

router.post(
  "/book/:bookId/comment",
  authenticationMiddleware.protectRoute,
  commentsController.writeComment
);
router.get(
  "/book/:bookId/comment",
  authenticationMiddleware.protectRoute,
  commentsController.getComments
);
router.post(
  "/comment/:id/like",
  authenticationMiddleware.protectRoute,
  commentsController.likeOrUnlikeComment
);
router.delete(
  "/comment/:id/",
  authenticationMiddleware.protectRoute,
  commentsController.deleteYourComment
);
router.put(
  "/comment/:id",
  authenticationMiddleware.protectRoute,
  commentsController.updateYourComment
);
router.get('/comment/:parentId/replies', authenticationMiddleware.protectRoute, commentsController.getReplies); 
module.exports = router;
