import prisma from "../lib/prisma.js";

export async function hasFriend(req, res) {
    try {
        const { friendEmail } = req.query;
        const userEmail = req.userEmail;

        const user = await prisma.user.findUnique({
            where: { email: userEmail },
        });
        const friend = await prisma.user.findUnique({
            where: { email: friendEmail },
        });

        if (!user || !friend) return res.status(404).json({ error: "User or Friend not found" });

        const friendship = await prisma.friend.findFirst({
            where: { userId: user.id, friendId: friend.id },
        });

        res.status(200).json({ hasFriend: Boolean(friendship) });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}

export async function createFriend(req, res) {
    try {
        const { friendEmail } = req.body;
        const userEmail = req.userEmail;

        const user = await prisma.user.findUnique({
            where: { email: userEmail },
        });
        const friend = await prisma.user.findUnique({
            where: { email: friendEmail },
        });

        if (!user || !friend) return res.status(404).json({ error: "User or Friend not found" });

        await prisma.friend.create({
            data: {
                userId: user.id,
                friendId: friend.id,
            },
        });

        res.status(200).json({ message: "Friend added successfully" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}

export async function getFriends(req, res) {
    try {
        const userEmail = req.userEmail;

        const user = await prisma.user.findUnique({ where: { email: userEmail } });
        if (!user) return res.status(404).json({ error: "User not found" });

        const friends = await prisma.friend.findMany({
            where: { userId: user.id },
            include: { friend: true },
        });

        const enrichedFriends = friends.map((f) => {
            if (f.friend.profilePicture)
                f.friend.profilePicture = Buffer.from(
                    f.friend.profilePicture
                ).toString("base64");
            if (f.friend.banner)
                f.friend.banner = Buffer.from(f.friend.banner).toString(
                    "base64"
                );

            return f.friend;
        });

        res.status(200).json({ friends: enrichedFriends });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}

export async function deleteFriend(req, res) {
    try {
        const { username } = req.query;
        const userId = req.userId;

        const friend = await prisma.user.findUnique({
            where: { username: username },
        });

        if (!friend) return res.status(404).json({ error: "Friend not found" });

        await prisma.friend.delete({
            where: {
                userId_friendId: {
                    userId: userId,
                    friendId: friend.id,
                },
            },
        });

        res.status(200).json({ message: "Friend deleted successfully" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}
