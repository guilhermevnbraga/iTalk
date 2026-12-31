import express from "express";
import asyncHandler from "../lib/asyncHandler.js";
import {
    getMessages,
    sendMessage,
    getLastMessage,
} from "../controllers/messageController.js";

const messageRouter = express.Router();

messageRouter.get("/chat", asyncHandler(getMessages));
messageRouter.get("/last", asyncHandler(getLastMessage));
messageRouter.post("/send", asyncHandler(sendMessage));

export default messageRouter;
