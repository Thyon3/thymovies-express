require("dotenv").config();
const express = require("express");
const app = express();
const authenticationRouter = require("./routers/auth.router.js");
const port = process.env.PORT || 3000;
// connect the database
require("./config/db.js");

app.use(express.json());

app.use("/api/auth", authenticationRouter);

app.get("/", (req, res) => {
  res.send("Book Recomendation Mobile App Home ");
});
app.listen(port, () => {
  console.log(`app is running on http://localhost:${port}`);
});
