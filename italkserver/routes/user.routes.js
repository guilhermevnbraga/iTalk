import express from "express";
import asyncHandler from "../lib/asyncHandler.js";
import multer from "multer";
import {
    register,
    login,
    logout,
    getUserByEmail,
    getUserByUserName,
    searchUsers,
    updateAbout,
    updateProfile,
} from "../controllers/userController.js";
import authMiddleware from "../middleware/auth.js";

const userRouter = express.Router();

const storage = multer.memoryStorage();
const limits = { fileSize: 1024 * 1024 * 5 };
const upload = multer({ storage, limits });

userRouter.post("/register", asyncHandler(register));
userRouter.post("/login", asyncHandler(login));

userRouter.use(authMiddleware);

userRouter.get("/email/:email", asyncHandler(getUserByEmail));
userRouter.get("/username/:username", asyncHandler(getUserByUserName));
userRouter.get("/search/:search", asyncHandler(searchUsers));
userRouter.post("/logout", asyncHandler(logout));
userRouter.patch("/about", asyncHandler(updateAbout));
userRouter.patch(
    "/profile",
    upload.fields([
        { name: "profilePicture", maxCount: 1 },
        { name: "banner", maxCount: 1 },
    ]),
    asyncHandler(updateProfile)
);

export default userRouter;
