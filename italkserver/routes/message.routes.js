import express from "express";
import asyncHandler from "../lib/asyncHandler.js";
import {
    getMessages,
    sendMessage,
    getConversations,
} from "../controllers/messageController.js";

const messageRouter = express.Router();

messageRouter.get("/chat", asyncHandler(getMessages));
messageRouter.get("/conversations", asyncHandler(getConversations));
messageRouter.post("/send", asyncHandler(sendMessage));

export default messageRouter;
