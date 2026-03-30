import prisma from "../lib/prisma.js";

export async function getMessages(req, res) {
    try {
        const { receiverName } = req.query;
        const senderId = req.userId;

        const receiver = await prisma.user.findUnique({
            where: { username: receiverName },
        });

        if (!receiver) return res.status(404).json({ error: "Receiver not found" });

        const messages = await prisma.message.findMany({
            where: {
                OR: [
                    { senderId: senderId, receiverId: receiver.id },
                    { senderId: receiver.id, receiverId: senderId },
                ],
            },
            orderBy: { date: "asc" },
        });

        const newMessages = messages.map((message) => {
            if (message.date) {
                message.date = message.date.toString();
            }
            return message;
        });

        res.status(200).json({ messages: newMessages });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}

export async function sendMessage(req, res) {
    try {
        const { receiverName, content } = req.body;
        const senderId = req.userId;
        const io = req.app.get("io");

        const receiver = await prisma.user.findUnique({
            where: { username: receiverName },
        });

        if (!receiver) return res.status(404).json({ error: "Receiver not found" });

        const message = await prisma.message.create({
            data: {
                senderId: senderId,
                receiverId: receiver.id,
                content,
                date: Date.now(),
            },
        });

        // Enviar via Socket
        if (io) {
            io.to(`user:${receiver.id}`).emit("new_message", {
                ...message,
                date: message.date.toString(),
            });
        }

        res.status(200).json({ message: "Message sent successfully" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}

export async function getLastMessage(req, res) {
    try {
        const { receiverName } = req.query;
        const senderId = req.userId;

        const receiver = await prisma.user.findUnique({
            where: { username: receiverName },
        });

        if (!receiver) return res.status(404).json({ error: "Receiver not found" });

        const sender = await prisma.user.findUnique({ where: { id: senderId } });

        const lastMessage = await prisma.message.findFirst({
            where: {
                OR: [
                    { senderId: senderId, receiverId: receiver.id },
                    { senderId: receiver.id, receiverId: senderId },
                ],
            },
            orderBy: { date: "desc" },
            take: 1,
        });

        if (!lastMessage) {
            return res.status(200).json({ lastMessage: null });
        }

        if (typeof lastMessage.date === "bigint") {
            lastMessage.date = lastMessage.date.toString();
        }

        if (lastMessage.senderId === senderId) {
            lastMessage.senderName = "You";
            lastMessage.receiverName = receiver.name;
        } else {
            lastMessage.senderName = receiver.name;
            lastMessage.receiverName = "You";
        }

        lastMessage.receiverId = receiver.id;

        res.status(200).json({ lastMessage });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}
