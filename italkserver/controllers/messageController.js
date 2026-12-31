import prisma from "../lib/prisma.js";
import { publicUser } from "../lib/serialize.js";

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

    const sent = { ...message, date: message.date.toString() };
    req.app.get("io")?.to([`user:${receiver.id}`, `user:${req.userId}`]).emit("new_message", sent);

    res.status(200).json({ message: "Message sent successfully", sent });
}

export async function getConversations(req, res) {
    const friendships = await prisma.friend.findMany({
        where: { userId: req.userId },
        include: { friend: true },
    });

    const conversations = await Promise.all(
        friendships.map(async ({ friend }) => {
            const lastMessage = await prisma.message.findFirst({
                where: conversation(req.userId, friend.id),
                orderBy: { date: "desc" },
            });

            return {
                friend: publicUser(friend),
                lastMessage: lastMessage && {
                    ...lastMessage,
                    date: lastMessage.date.toString(),
                },
            };
        })
    );

    res.status(200).json({ conversations });
}
