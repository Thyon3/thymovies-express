const UserModel = require("../model/user.model");
const { validationResult } = require("express-validator");
const emailSender = require("../helpers/email_sender");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const generateToken = function (userId) {
  return jwt.sign({ userId: userId }, process.env.JWT_SECRET, {
    expiresIn: "10d",
  });
};

exports.registerUser = async function (req, res) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Deduplicate by field
    const formattedErrors = [];
    const seen = new Set();

    for (const err of errors.array()) {
      if (!seen.has(err.path)) {
        formattedErrors.push({
          field: err.path,
          message: err.msg,
        });
        seen.add(err.path);
      }
    }
    const combinedMessage = formattedErrors.map((e) => e.message).join("\n");

    return res.status(400).json({ message: combinedMessage });
  }
  try {
    const { name, password, email } = req.body;
    const userExists = await UserModel.findOne({ name });
    if (userExists)
      return res.status(400).json({ message: "User name already exists" });

    const profileImage = `https://dicebear.com/7.x/avataaars/svg?seed=${name}`;
    // hash the password
    const hashPassword = bcrypt.hashSync(password, 8);
    const newUser = new UserModel({
      name,
      email,
      hashPassword,
      profileImage,
    });

    const user = await newUser.save();
    if (!user) {
      return res
        .status(400)
        .json({ message: "could not save user please try again " });
    }

    return res.status(201).json(user);
  } catch (error) {
    // if we have a duplicated user with the same email show this error
    if (error.message.includes("email_1 dup key")) {
      res.status(409).json({
        type: "Auth Error",
        message: "User with this email already exists",
      });
    }
    res.status(500).json({
      message: error.message,
      type: error.name,
    });
  }
};

exports.login = async function (req, res) {
  try {
    const { email, password } = req.body;
    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "Invalid Credentials" });
    }
    const isMatch = await bcrypt.compare(password, user.hashPassword);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid Credentials" });
    }
    const token = generateToken(user._id);
    user.token = token;
    await user.save;
    return res.json(user);
  } catch (error) {
    return res.status(500).json({
      type: error.name,
      message: error.message,
    });
  }
};
// verify user's token
exports.verifyToken = async function (req, res, next) {
  try {
    const token = req.headers.authorization;
    if (!token) {
      return res.json(false);
    }
    const tokenData = jwt.decode(token);
    const user = UserModel.finById(tokenData.userId);
    if (!user) {
      return res.status(404).json({
        message: "could not find the user",
      });
    }
    const isValid = jwt.verify(token, process.env.JWT_SECRET);
    if (!isValid) {
      return res.json(false);
    }
    return res.json(true);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
      type: error.type,
    });
  }
};
// forgot password
exports.forgotPassword = async function (req, res) {
  try {
    const { email } = req.body;
    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: "A user with this email is not found",
      });
    }

    // generate the otp

    const otp = Math.floor(1000 + Math.random() * 9000);

    user.resetPasswordOtp = otp;
    user.resetPasswordOtpExpires = Date.now() + 10 * 60 * 1000;
    await user.save();

    const response = await emailSender.sendingEmail(
      email,
      "Email to reset your password",
      `Your OTP to reset your password is : ${otp}`
    );

    return res.json({ message: response });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
      type: error.name,
    });
  }
};

// verify otp
exports.verifyOtp = async function (req, res, next) {
  try {
    const { email, otp } = req.body;
    const user = await UserModel.findOne({ email: email });
    if (!user) {
      return res.status(404).json({
        message: " A user with this email is not found",
      });
    }
    console.log(otp);
    console.log(`the user passsword is ${user.resetPasswordOtp} `);
    if (String(user.resetPasswordOtp) !== String(otp)) {
      return res
        .status(400)
        .json({ message: "The Otp is incorrect please try again" });
    }
    if (user.resetPasswordOtpExpires < Date.now()) {
      return res
        .status(400)
        .json({ message: "The otp is expired please try again" });
    }
    user.resetPasswordOtp = 1;
    user.resetPasswordOtpExpires = undefined;

    await user.save();
    return res.status(200).json({
      message: "the otp has been verified successsfully",
      userId: user._id,
    });
  } catch (error) {
    return res.status(500).json({
      type: error.name,
      message: error.message,
    });
  }
};

// reset password
exports.resetPassword = async function (req, res, next) {
  // first check if the password is valid or not
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map()((error) => ({
      field: error.path,
      message: error.message,
    }));
    return res.status(400).json({ error: errorMessages });
  }
  try {
    const { email, newPassword } = req.body;
    // check the user email if the user exists

    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: "A user with this email does not exist",
      });
    }
    if (user.resetPasswordOtp !== 1) {
      return res.status(400).json({
        message: "First you have to verify Otp before reseting your password",
      });
    }
    user.hashPassword = bcrypt.hashSync(newPassword, 8);
    user.resetPasswordOtp = undefined;
    await user.save();
    return res
      .status(200)
      .json({ message: "Your password has been changed successfully" });
  } catch (error) {
    console.error(error);
    // if there is an error return the error message
    return res.status(500).json({
      type: error.name,
      message: error.message,
    });
  }
};
