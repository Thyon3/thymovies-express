const mongoose = require("mongoose");
const bookSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    cetegory: {
      type: String,
      requried: true,
    },
    image: {
      required: true,
      type: String,
    },
    storyLine: {
      type: String,
    },
    user: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      min: 1,
      max: 10,
      required: true,
    },
    comments: [
      {
        type: mongoose.Types.ObjectId,
        ref: "Comment",
      },
    ],
    likes: [
      {
        type:mongoose.Types.ObjectId, 
        ref: 'User'
      }
    ]
  },
  { timestamps: true }
);
const book = mongoose.model("Book", bookSchema);
module.exports = book;
