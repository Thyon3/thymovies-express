const express = requrie("express");
const router = express.router();

const authenticationMiddleware = require('../middlware/authentication.middleware');  
const commentsController = 
// comments routers

router.post("/book/:bookId/comment",authenticationMiddleware.protectRoute, ), ;
