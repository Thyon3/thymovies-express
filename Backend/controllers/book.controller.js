const cloudinary = require("../config/cloudinary");
const book = require("../model/book.model");
const bookModel = require("../model/book.model");
const userModel = require("../model/user.model");
const { getIO } = require("../sockets/socket");

const streamUpload = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "books", resource_type: "image" },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(fileBuffer); // send file buffer into stream
  });
};

exports.getLikes = async (req, res)=>{
  try{
    const bookId = req.params.bookId; 
    const userId = req.user._id; 
    
    const book = await bookModel.findById(bookId); 
    if(!book){
      return res.status(404).json({
        message:'Book is not found'
      }); 
    }
    const isLiked = book.likes.includes(userId); 
    const likesCount = book.likes.length; 
    return res.json({isLiked, likesCount}); 
  }catch(error){
    return res.status(500).json({
      message:error.message, 
      type:error.name
    }); 
  }
}

exports.toggleLike = async (req, res) => {
  const { bookId } = req.params;
  const userId = req.user._id;

  try {
    // Check if the user already liked the book
    const book = await bookModel.findById(bookId);
    if (!book) return res.status(404).json({ message: "Book not found" });

    const alreadyLiked = book.likes.includes(userId);

    // Atomic updates instead of .save()
    const updatedBook = alreadyLiked
      ? await bookModel.findByIdAndUpdate(
          bookId,
          { $pull: { likes: userId } }, // remove like
          { new: true }
        )
      : await bookModel.findByIdAndUpdate(
          bookId,
          { $addToSet: { likes: userId } }, // add like
          { new: true }
        );
        alreadyLiked? console.log('book disliked'):console.log('book liked'); 

    // ✅ Broadcast real-time like update
    const io = getIO();
    io.emit("likesUpdated", {
      bookId,
      likesCount: updatedBook.likes.length,
      isLiked: !alreadyLiked,
    });

    res.status(200).json({
      success: true,
      likesCount: updatedBook.likes.length,
      isLiked: !alreadyLiked,
    });
  } catch (error) {
    console.error("Error toggling like:", error);
    res.status(500).json({ message: "Server error" });
  }
};


exports.createbook = async function (req, res) {
  try {
    const { title, storyLine, rating, category } = req.body;

    // Validate fields
    if (!title || !storyLine || !rating || !category) {
      return res.status(400).json({ message: "Please provide all fields" });
    }
    if (isNaN(rating) || rating < 0 || rating > 5) {
      return res
        .status(400)
        .json({ message: "Rating must be a number between 0 and 5" });
    }

    // Handle image file
    const imageFile = req.file;
    if (!imageFile) {
      return res.status(400).json({ message: "Please provide image file" });
    }

    // Upload buffer to Cloudinary
    const uploadResponse = await streamUpload(imageFile.buffer);
    const imageUrl = uploadResponse.secure_url;

    // Save book
    const newbook = new bookModel({
      title,
      storyLine,
      image: imageUrl,
      rating: parseFloat(rating),
      category,
      user: req.user._id,
    });

    const savedbook = await newbook.save();
    return res.json(savedbook);
  } catch (error) {
    console.error("Create book error:", error);
    return res.status(500).json({
      message: "Internal server error",
      type: error.name || "UnknownError",
      error: error.message || "No error message available",
    });
  }
};

exports.deletebook = async function (req, res) {
  try {
    const { bookId } = req.params;

    const book = await bookModel.findById(bookId);
    if (!book) {
      return res
        .status(404)
        .json({ message: "Could not find the book to delete" });
    }

    if (book.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Unauthorized to delete" });
    }

    // 3. Delete from Cloudinary if image exists
    if (book.image && book.image.includes("res.cloudinary.com")) {
      try {
        const urlParts = book.image.split("/upload/")[1].split("/");
        urlParts.shift();
        const publicId = urlParts.join("/").split(".")[0];

        console.log("Deleting Cloudinary publicId:", publicId);

        const result = await cloudinary.uploader.destroy(publicId);
        console.log("Cloudinary delete result:", result);
      } catch (cloudError) {
        console.error("Cloudinary delete error:", cloudError);
      }
    }

    await book.deleteOne();

    return res.status(200).json({ message: "Book deleted successfully" });
  } catch (error) {
    console.error("Delete book error:", error);
    return res.status(500).json({
      type: error.name,
      message: error.message,
    });
  }
};
exports.getAllBooks = async function (req, res) {
  try {
    const page = parseInt(req.query.page) || 1; // Switched to query params for consistency
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const books = await bookModel
      .find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("user", "profileImage name");

    const count = await bookModel.countDocuments();

    if (books.length === 0) {
      return res.status(200).json({
        books: [],
        currentPage: page,
        totalbooks: 0,
        totalPages: 0,
      });
    }

    return res.json({
      books,
      currentPage: page,
      totalbooks: count,
      totalPages: Math.ceil(count / limit),
    });
  } catch (error) {
    return res.status(500).json({
      type: error.name,
      message: error.message,
    });
  }
};
exports.getbookById = async function (req, res) {
  try {
    const id = req.params.id;
    const book = await bookModel
      .findById(id)
      .populate("user", "name email profileImage");
    if (!book) {
      return res.status(404).json({
        message: "book not found",
      });
    }
    return res.status(200).json(book);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
      type: error.name,
    });
  }
};
exports.getUserbookRecommendations = async function (req, res) {
  try {
    const page = parseInt(req.query.page) || 1; // Switched to query params for consistency
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const books = await bookModel
      .find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("user", "profileImage name");

    const count = await bookModel.countDocuments({ user: req.user._id });

    if (books.length === 0) {
      return res.status(200).json({
        books: [],
        currentPage: page,
        totalbooks: 0,
        totalPages: 0,
      });
    }

    return res.status(200).json({
      books,
      currentPage: page,
      totalbooks: count,
      totalPages: Math.ceil(count / limit),
    });
  } catch (error) {
    return res.status(500).json({
      type: error.name,
      message: error.message,
    });
  }
};
exports.getbookById = async function (req, res) {
  try {
    const id = req.params.id;
    const book = await bookModel
      .findById(id)
      .populate("user", "name email profileImage");
    if (!book) {
      return res.status(404).json({
        message: "book not found",
      });
    }
    return res.status(200).json(book);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
      type: error.name,
    });
  }
};
