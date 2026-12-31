import express from "express";
import asyncHandler from "../lib/asyncHandler.js";
import { createFriend, getFriends, deleteFriend, hasFriend } from "../controllers/friendController.js";

const friendRouter = express.Router();

friendRouter.get("/list", asyncHandler(getFriends));
friendRouter.get("/hasFriend", asyncHandler(hasFriend));
friendRouter.post("/create", asyncHandler(createFriend));
friendRouter.delete("/delete", asyncHandler(deleteFriend));

export default friendRouter;
