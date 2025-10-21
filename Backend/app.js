const express = require("express");
const cors = require("cors");

const authenticationRouter = require("./routers/auth.router");
const bookRouter = require("./routers/book.router");
const commentsRouter = require("./routers/comments.router");
const messageRouter = require("./routers/messages.router");
const { registerUser } = require("./controllers/auth.controller");
const userRouter = require('./routers/user.router');
const adminRouter = require('./routers/admin.router');

const followRouter = require('./routers/follows.router');
const app = express();

// Enable CORS for HTTP requests to match Socket.IO settings
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("📚 Book Recommendation Mobile App Home");
});

// Mount routers with specific paths
app.use("/api/auth", authenticationRouter);
app.use("/api/book", bookRouter);
app.use("/api/comments", commentsRouter); // Changed from /api/ to /api/comments
app.use("/api/messages", messageRouter);
app.use('/api/user', userRouter);
app.use('/api', followRouter);
app.use('/api/admin', adminRouter);

// Global error handler to catch and log errors
app.use((err, req, res, next) => {
  console.error("Error:", err.stack);
  res.status(500).json({ error: "Internal Server Error" });
});

module.exports = app;