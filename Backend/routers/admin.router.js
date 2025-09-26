const express = require("express");
const router = express.Router();

const userController = require("../controllers/admin/user.controller");
const categoryController = require("../controllers/admin/category.controller");
const { useInsertionEffect } = require("react");

// USER
router.get("/users/count", userController.countUsers);
router.get("/users", userController.getAllUsers);
router.delete("/user/:id", userController.deleteUserById);
router.put("user/:id", userController.updateUsersById);
router.get("user/:id", userController.getUserById);

//CATEGORY
router.post("/category", categoryController.addCateogory);

router.get("/category", categoryController.getAllCategories);
router.get("/category/:id", categoryController.getCategoryById);
router.delete("/category/:id", categoryController.deleteCategoryById);
router.put("/category/:id", categoryController.updateCategoryById);
