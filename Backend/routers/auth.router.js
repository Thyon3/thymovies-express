const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");

const { body } = require("express-validator");

const validateUser = [
  body("name")
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 3 })
    .withMessage("Name should be at least 3 characters long"),
  body("email").isEmail().withMessage("Enter a valid email address"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password should be at least more than 8 characters length ")
    .isStrongPassword()
    .withMessage(
      "password should at least contain one lowercase, uppercase and one special character"
    ),
];

router.post("/signUp", validateUser, authController.registerUser);
router.post("/login", authController.login);
router.post("/forgotPassword", authController.forgotPassword);
router.post("/verifyToken", authController.verifyToken);
router.post("/verifyOtp", authController.verifyOtp);
router.post("/resetPassword", authController.resetPassword);
module.exports = router;
