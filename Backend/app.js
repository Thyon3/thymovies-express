const express = require("express");
const app = express();

// middleware

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const dotenv = require("dotenv");
dotenv.config();

const cors = require("cors");
app.use(cors());
const authenticationRouter = require("./routers/auth.router.js");
const bookRouter = require("./routers/book.router.js");
const commentsRouter = require("./routers/comments.router.js");
const messageRouter = require("./routers/messages.router.js");
const connectDB = require("./config/db.js");

const port = process.env.PORT || 3000;

// connect to database
connectDB();

// routes
app.use("/api/auth", authenticationRouter);
app.use("/api/book", bookRouter);
app.use("/api/", commentsRouter);
app.use("/api/messages/", messageRouter);
app.get("/", (req, res) => {
  res.send("Book Recommendation Mobile App Home");
});

app.listen(port, () => {
  console.log(`App is running on http://localhost:${port}`);
});
