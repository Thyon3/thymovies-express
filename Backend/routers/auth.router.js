const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");

const { body } = require("express-validator");

const validateUser = [
  body("name")
    .not()
    .isEmpty()
    .withMessage("Name is Required")
    .isLength({ min: 3 })
    .withMessage("User Name should be at least 3 Characters length"),
  body("email").isEmail().withMessage("Enter a valid email address"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password should be at least more than 8 characters length ")
    .isStrongPassword()
    .withMessage(
      "password should at least contain one lowercase, uppercase and one special character"
    ),
];

router.get("/register", validateUser, authController.registerUser);
router.get("/login", authController.login);
module.exports = router;
