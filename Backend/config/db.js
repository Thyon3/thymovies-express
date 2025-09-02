const mongoose = require("mongoose");

mongoose
  .connect(process.env.MONGOOSE_CONNECTIN_STRING)
  .then(() => {
    console.log("database connected");
  })
  .catch((error) => {
    console.error(error);
  });
module.exports = mongoose;
