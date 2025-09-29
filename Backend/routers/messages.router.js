const express = require("express");
const router = express.Router();
const protectRouter = require("../middlware/authentication.middleware");
const messageController = require("../controllers/messages.controller");
// get all contacts, chats , getMessagesByUserId, sendMessages
router.get(
  "/contacts",
  protectRouter.protectRoute,
  messageController.getAllContacts
);
router.get(
  "/chats",
  protectRouter.protectRoute,
  messageController.getChatPartners
);
router.get(
  "/:userId",
  protectRouter.protectRoute,
  messageController.getMessagesById
);
router.post(
  "/:userId/send",
  protectRouter.protectRoute,
  messageController.sendMessage
);
module.exports = router;
