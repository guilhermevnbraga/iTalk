import prisma from "../lib/prisma.js";

function conversation(userId, otherId) {
    return {
        OR: [
            { senderId: userId, receiverId: otherId },
            { senderId: otherId, receiverId: userId },
        ],
    };
}

export async function getMessages(req, res) {
    const { receiverName } = req.query;

    const receiver = await prisma.user.findUnique({ where: { username: receiverName } });
    if (!receiver) return res.status(404).json({ error: "Receiver not found" });

    const messages = await prisma.message.findMany({
        where: conversation(req.userId, receiver.id),
        orderBy: { date: "asc" },
    });

    res.status(200).json({
        messages: messages.map((message) => ({ ...message, date: message.date.toString() })),
    });
}

export async function sendMessage(req, res) {
    const { receiverName, content } = req.body;

    const receiver = await prisma.user.findUnique({ where: { username: receiverName } });
    if (!receiver) return res.status(404).json({ error: "Receiver not found" });

    const message = await prisma.message.create({
        data: {
            senderId: req.userId,
            receiverId: receiver.id,
            content,
            date: Date.now(),
        },
    });

    req.app.get("io")?.to(`user:${receiver.id}`).emit("new_message", {
        ...message,
        date: message.date.toString(),
    });

    res.status(200).json({ message: "Message sent successfully" });
}

export async function getLastMessage(req, res) {
    const { receiverName } = req.query;

    const receiver = await prisma.user.findUnique({ where: { username: receiverName } });
    if (!receiver) return res.status(404).json({ error: "Receiver not found" });

    const lastMessage = await prisma.message.findFirst({
        where: conversation(req.userId, receiver.id),
        orderBy: { date: "desc" },
    });
    if (!lastMessage) return res.status(200).json({ lastMessage: null });

    const sentByUser = lastMessage.senderId === req.userId;

    res.status(200).json({
        lastMessage: {
            ...lastMessage,
            date: lastMessage.date.toString(),
            senderName: sentByUser ? "You" : receiver.name,
            receiverName: sentByUser ? receiver.name : "You",
            receiverId: receiver.id,
        },
    });
}
