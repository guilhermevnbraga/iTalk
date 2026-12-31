import prisma from "../lib/prisma.js";
import { publicUser } from "../lib/serialize.js";

export async function hasFriend(req, res) {
    const { friendEmail } = req.query;

    const friend = await prisma.user.findUnique({ where: { email: friendEmail } });
    if (!friend) return res.status(404).json({ error: "Friend not found" });

    const friendship = await prisma.friend.findFirst({
        where: { userId: req.userId, friendId: friend.id },
    });

    res.status(200).json({ hasFriend: Boolean(friendship) });
}

export async function createFriend(req, res) {
    const { friendEmail } = req.body;

    const friend = await prisma.user.findUnique({ where: { email: friendEmail } });
    if (!friend) return res.status(404).json({ error: "Friend not found" });

    await prisma.friend.create({
        data: { userId: req.userId, friendId: friend.id },
    });

    res.status(200).json({ message: "Friend added successfully" });
}

export async function getFriends(req, res) {
    const { username } = req.query;

    const owner = username
        ? await prisma.user.findUnique({ where: { username } })
        : { id: req.userId };
    if (!owner) return res.status(404).json({ error: "User not found" });

    const friendships = await prisma.friend.findMany({
        where: { userId: owner.id },
        include: { friend: true },
    });

    res.status(200).json({ friends: friendships.map(({ friend }) => publicUser(friend)) });
}

export async function deleteFriend(req, res) {
    const { username } = req.query;

    const friend = await prisma.user.findUnique({ where: { username } });
    if (!friend) return res.status(404).json({ error: "Friend not found" });

    await prisma.friend.delete({
        where: { userId_friendId: { userId: req.userId, friendId: friend.id } },
    });

    res.status(200).json({ message: "Friend deleted successfully" });
}
