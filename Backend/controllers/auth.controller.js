const UserModel = require("../model/user.model");
const validationResult = require("express-validator");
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
    const errorMessages = errors.array().map((error) => ({
      field: error.path,
      message: error.message,
    }));
    return res.status(400).json({ error: errorMessages });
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
    // the user has been registered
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
    const user = UserModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "Invalid Credentials" });
    }
    if (!user.comparePasswod(password)) {
      return res.status(400).json({ message: "Invalid Credentials" });
    }
    const token = generateToken(user._id);
    return res.status(201).json({
      token: token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error) {
    return res.status(500).json({
      type: error.name,
      message: error.message,
    });
  }
};
