import prisma from "../lib/prisma.js";

export async function createPost(req, res) {
    try {
        const { email, message, locale, mood } = req.body;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return res.status(400).json({ error: "User not found" });

        const post = await prisma.post.create({
            data: {
                userId: user.id,
                message,
                locale,
                mood,
                date: Date.now(),
            },
        });

        if (req.files.pictures) {
            await Promise.all(
                req.files.pictures.map((picture) =>
                    prisma.postPicture.create({
                        data: {
                            postId: post.id,
                            picture: picture.buffer,
                        },
                    })
                )
            );
        }

        if (req.files.attachments) {
            await Promise.all(
                req.files.attachments.map((attachment) =>
                    prisma.attachment.create({
                        data: {
                            postId: post.id,
                            title: attachment.originalname,
                            attachment: attachment.buffer,
                        },
                    })
                )
            );
        }

        res.status(200).json({ message: "Message posted successfully" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}

export async function getUserPost(req, res) {
    try {
        const { ids, username } = req.query;

        let userId;
        if (username !== 'undefined') {
            const user = await prisma.user.findUnique({
                where: { username: username },
            });
            if (!user) return res.status(404).json({ error: "User not found" });
            userId = user.id;
        }

        const posts = await prisma.post.findMany({
            where: {
                id: { notIn: ids ? JSON.parse(ids) : [] },
                ...(username !== 'undefined' && username !== undefined && { userId }),
            },
            orderBy: { date: "desc" },
            take: 5,
            include: {
                user: true,
                postPictures: true,
                attachments: true,
                likes: true,
                comments: true,
            },
        });

        const currentUserId = req.userId;

        const enrichedPosts = posts.map((post) => {
            const result = {
                id: post.id,
                userId: post.userId,
                message: post.message,
                locale: post.locale,
                mood: post.mood,
                date: typeof post.date === "bigint" ? post.date.toString() : post.date,
                username: post.user?.username,
                name: post.user?.name,
                profilePicture: post.user?.profilePicture
                    ? Buffer.from(post.user.profilePicture).toString("base64")
                    : null,
                pictures: post.postPictures.map((picture) =>
                    Buffer.from(picture.picture).toString("base64")
                ),
                attachments: post.attachments.map((attachment) => [
                    attachment.title,
                    Buffer.from(attachment.attachment).toString("base64"),
                ]),
                likesCount: post.likes.length,
                commentsCount: post.comments.length,
                hasLiked: post.likes.some(like => like.userId === currentUserId),
            };
            return result;
        });

        res.status(200).json({ posts: enrichedPosts });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}
export async function toggleLike(req, res) {
    try {
        const { postId } = req.body;
        const userId = req.userId;

        const existingLike = await prisma.like.findUnique({
            where: { userId_postId: { userId, postId } },
        });

        if (existingLike) {
            await prisma.like.delete({
                where: { userId_postId: { userId, postId } },
            });
            res.status(200).json({ message: "Post unliked", hasLiked: false });
        } else {
            await prisma.like.create({
                data: { userId, postId },
            });
            res.status(200).json({ message: "Post liked", hasLiked: true });
        }
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}

export async function addComment(req, res) {
    try {
        const { postId, content } = req.body;
        const userId = req.userId;

        const comment = await prisma.comment.create({
            data: {
                userId,
                postId,
                content,
                date: Date.now(),
            },
            include: { user: true },
        });

        res.status(200).json({
            message: "Comment added",
            comment: {
                ...comment,
                date: comment.date.toString(),
                name: comment.user.name,
                profilePicture: comment.user.profilePicture
                    ? Buffer.from(comment.user.profilePicture).toString("base64")
                    : null,
            },
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}

export async function getComments(req, res) {
    try {
        const { postId } = req.params;

        const comments = await prisma.comment.findMany({
            where: { postId },
            include: { user: true },
            orderBy: { date: "asc" },
        });

        const enrichedComments = comments.map((c) => ({
            id: c.id,
            content: c.content,
            date: c.date.toString(),
            name: c.user.name,
            profilePicture: c.user.profilePicture
                ? Buffer.from(c.user.profilePicture).toString("base64")
                : null,
        }));

        res.status(200).json({ comments: enrichedComments });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}
