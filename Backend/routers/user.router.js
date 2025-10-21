const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const authenticationMiddleware = require('../middlware/authentication.middleware');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
//get your profile 

router.get('/', authenticationMiddleware.protectRoute, userController.getYourProfile);
router.post(
    '/updateProfile',
    authenticationMiddleware.protectRoute,
    upload.single('image'), // 'image' must match Flutter field name
    userController.updateProfile
);
module.exports = router; 