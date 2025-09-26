const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    hashPassword: {
      type: String,
      required: true,
      minlength: 6,
    },
    profileImage: {
      type: String,
      default: "",
    },
    token: {
      type: String,
      requried: false,
    },
    resetPasswordOtp: {
      type: Number,
      required: false,
    },
    resetPasswordOtpExpires: {
      type: Date,
      required: false,
    },
  },
  { timestamps: true }
);

userSchema.methods.comparePasswod = async function (userPassword) {
  return bcrypt.compareSync(userPassword, this.hashPassword);
};

const User = mongoose.model("User", userSchema);

module.exports = User;
