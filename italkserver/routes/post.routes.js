import express from "express";
import asyncHandler from "../lib/asyncHandler.js";
import multer from "multer";
import { createPost, getUserPost, toggleLike, addComment, getComments } from "../controllers/postController.js";

const postRouter = express.Router();

const storage = multer.memoryStorage();
const limits = { fileSize: 1024 * 1024 * 5 };
const upload = multer({ storage, limits });

postRouter.get("/user", asyncHandler(getUserPost));
postRouter.post(
    "/create",
    upload.fields([
        { name: "pictures", maxCount: 15 },
        { name: "attachments", maxCount: 15 },
    ]),
    asyncHandler(createPost)
);

postRouter.post("/like", asyncHandler(toggleLike));
postRouter.post("/comment", asyncHandler(addComment));
postRouter.get("/comments/:postId", asyncHandler(getComments));

export default postRouter;
