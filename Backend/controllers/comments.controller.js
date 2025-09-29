const { default: mongoose } = require("mongoose");
const BookModel = require("../model/book.model");
const Comment = require("../model/comments.model");
const UserModel = require("../model/user.model");
exports.writeComment = async function (req, res) {
  try {
    // validate the bookId and userId

    const book = req.params.bookId;
    if (!mongoose.Types.ObjectId.isValid(book)) {
      return res.status(400).json({
        message: "invalid book Id",
      });
    }
    const isBook = await BookModel.findById(book);
    if (!isBook) {
      return res.status(404).json({
        message: "Book not found",
      });
    }
    const user = req.user._id;
    const content = req.body.content;
    if (req.body.parentId != null) {
      const parentComment = await Comment.findById(req.body.parentId);
      if (!parentComment) {
        return res.status(404).json({
          message: "could not find parent comment",
        });
      }
    }
    const comment = new Comment({
      user,
      book,
      content,
      parentId: req.body.parentId || null,
    });
    await comment.save();

    await comment.populate("user", "name profileImage email");

    return res.json(comment);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
      type: error.name,
    });
  }
};
exports.getComments = async function (req, res) {
  try {
    const bookId = req.params.bookId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const isBook = await BookModel.findById(bookId);
    if (!isBook) {
      return res.status(404).json({ message: "Book not found" });
    }

    //  Aggregation: get top-level comments + replies
    let comments = await Comment.aggregate([
      {
        $match: { book: isBook._id, parentId: null },
      },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
      {
        $lookup: {
          from: "comments",
          localField: "_id",
          foreignField: "parentId",
          as: "replies",
        },
      },
      {
        $addFields: {
          likesCount: { $size: "$likes" },
          // keep replies intact (don’t reshape here)
          replies: {
            $map: {
              input: "$replies",
              as: "reply",
              in: {
                _id: "$$reply._id",
                content: "$$reply.content",
                user: "$$reply.user", // still ObjectId, will populate later
                likes: "$$reply.likes",
                createdAt: "$$reply.createdAt",
              },
            },
          },
        },
      },
    ]);

    // Populate users for top-level comments
    await Comment.populate(comments, {
      path: "user",
      select: "name profileImage email",
    });

    //  Populate users for replies
    for (let comment of comments) {
      await Comment.populate(comment.replies, {
        path: "user",
        select: "name profileImage email",
      });

      // also map likesCount for replies
      comment.replies = comment.replies.map((reply) => ({
        ...reply,
        likesCount: reply.likes ? reply.likes.length : 0,
      }));
    }

    //  Total count for pagination
    const totalComments = await Comment.countDocuments({
      book: bookId,
      parentId: null,
    });

    return res.json({
      page,
      totalPages: Math.ceil(totalComments / limit),
      totalComments,
      comments,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
      type: error.name,
    });
  }
};

exports.likeOrUnlikeComment = async function (req, res) {
  try {
    const commentId = req.params.id;
    const userId = req.user._id;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({
        message: "Could not find the comment",
      });
    }

    const alreadyLiked = comment.likes.some(
      (id) => id.toString() === userId.toString()
    );

    let updatedComment;
    let likedByCurrentUser = false;

    if (alreadyLiked) {
      updatedComment = await Comment.findByIdAndUpdate(
        commentId,
        { $pull: { likes: userId } },
        { new: true }
      );
    } else {
      updatedComment = await Comment.findByIdAndUpdate(
        commentId,
        { $addToSet: { likes: userId } },
        { new: true }
      );
      likedByCurrentUser = true;
    }

    return res.json({
      likesCount: updatedComment.likes.length,
      likedByCurrentUser,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
      type: error.name,
    });
  }
};

exports.deleteYourComment = async function (req, res) {
  try {
    // a user can only delte his comment
    const commentId = req.params.id;
    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({
        message: "the comment you are trying to delte does not exist",
      });
    }
    const userId = req.user._id;

    if (!comment.user.equals(userId)) {
      return res.status(401).json({
        message: "you are not allowed to delete this comment",
      });
    }
    // first delte all the replies to the comment
    await Comment.deleteMany({ parentId: commentId });
    await Comment.deleteOne({ _id: commentId });
    return res.json({
      message: "comment deleted successfuly",
    });
  } catch (error) {
    return res.status(500).json({
      type: error.name,
      message: error.message,
    });
  }
};
exports.updateYourComment = async function (req, res) {
  try {
    // a user can only delte his comment
    const commentId = req.params.id;
    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({
        message: "the comment you are trying to delte does not exist",
      });
    }
    const userId = req.user._id;

    if (!comment.user.equals(userId)) {
      return res.status(401).json({
        message: "you are not allowed to delete this comment",
      });
    }
    comment.content = req.body.content;
    await comment.save();
    return res.json(comment);
  } catch (error) {
    return res.status(500).json({
      type: error.name,
      message: error.message,
    });
  }
};
// /comment/:id
