import express from "express";
import cors from "cors";
import { Server } from "socket.io";
import { createServer } from "http";

import friendRouter from "./routes/friend.routes.js";
import messageRouter from "./routes/message.routes.js";
import postRouter from "./routes/post.routes.js";
import userRouter from "./routes/user.routes.js";
import authMiddleware from "./middleware/auth.js";
import { verifyToken } from "./lib/auth.js";

const app = express();

const allowedOrigins = [
    "https://italk-zeta.vercel.app",
    "http://localhost:3000",
];
const corsOptions = {
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

app.use(express.json());

app.use("/user", userRouter);
app.use("/post", authMiddleware, postRouter);
app.use("/friend", authMiddleware, friendRouter);
app.use("/message", authMiddleware, messageRouter);

app.get("/", (req, res) => {
    res.json({ status: "ok" });
});

app.use((err, req, res, next) => {
    res.status(400).json({ error: err.message });
});

const port = process.env.PORT || 3001;
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: corsOptions,
});

io.use((socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(" ")[1];
    const user = verifyToken(token);
    if (!user) return next(new Error("Authentication error"));

    socket.userId = user.id;
    next();
});

io.on("connection", (socket) => {
    socket.join(`user:${socket.userId}`);
});

app.set("io", io);

httpServer.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});
