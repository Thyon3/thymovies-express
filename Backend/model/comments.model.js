const mongoose = require("mongoose");
const commentsSchema = mongoose.Schema(
  {
    likes: [
      {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: false,
      },
    ],
    commentText: {
      type: String,
      required: true,
    },
    user: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
    },
    book: {
      type: mongoose.Types.ObjectId,
      required: true,
      ref: "Book",
    },
    replies: [{ type: mongoose.Types.ObjectId, ref: "Comment" }],
  },
  { timestamps: true }
);
const Comment = mongoose.model("Comment", commentsSchema);
module.exports = Comment;
