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
    content: {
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
    // parent id
    parentId: {
      type: mongoose.Types.ObjectId,
      ref: "Comments",
      required: false,
    },
  },
  { timestamps: true }
);
const Comment = mongoose.model("Comment", commentsSchema);
module.exports = Comment;
