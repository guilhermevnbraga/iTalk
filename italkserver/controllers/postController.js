import prisma from "../lib/prisma.js";
import { toBase64 } from "../lib/serialize.js";

export async function createPost(req, res) {
    const { message, locale, mood } = req.body;
    const { pictures = [], attachments = [] } = req.files;

    await prisma.post.create({
        data: {
            userId: req.userId,
            message,
            locale,
            mood,
            date: Date.now(),
            postPictures: {
                create: pictures.map(({ buffer }) => ({ picture: buffer })),
            },
            attachments: {
                create: attachments.map(({ originalname, buffer }) => ({
                    title: originalname,
                    attachment: buffer,
                })),
            },
        },
    });

    res.status(200).json({ message: "Message posted successfully" });
}

export async function getUserPost(req, res) {
    const { ids, username } = req.query;

    let userFilter = {};
    if (username) {
        const author = await prisma.user.findUnique({ where: { username } });
        if (!author) return res.status(404).json({ error: "User not found" });
        userFilter = { userId: author.id };
    }

    const posts = await prisma.post.findMany({
        where: {
            id: { notIn: ids ? JSON.parse(ids) : [] },
            ...userFilter,
        },
        orderBy: { date: "desc" },
        take: 5,
        include: {
            user: true,
            postPictures: true,
            attachments: true,
            likes: { where: { userId: req.userId } },
            _count: { select: { likes: true, comments: true } },
        },
    });

    const enrichedPosts = posts.map((post) => ({
        id: post.id,
        userId: post.userId,
        message: post.message,
        locale: post.locale,
        mood: post.mood,
        date: post.date?.toString(),
        username: post.user?.username,
        name: post.user?.name,
        profilePicture: toBase64(post.user?.profilePicture),
        pictures: post.postPictures.map(({ picture }) => toBase64(picture)),
        attachments: post.attachments.map(({ title, attachment }) => [title, toBase64(attachment)]),
        likesCount: post._count.likes,
        commentsCount: post._count.comments,
        hasLiked: post.likes.length > 0,
    }));

    res.status(200).json({ posts: enrichedPosts });
}

export async function toggleLike(req, res) {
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
}

export async function addComment(req, res) {
    const { postId, content } = req.body;

    const comment = await prisma.comment.create({
        data: {
            userId: req.userId,
            postId,
            content,
            date: Date.now(),
        },
        include: { user: true },
    });

    res.status(200).json({
        message: "Comment added",
        comment: {
            id: comment.id,
            content: comment.content,
            date: comment.date.toString(),
            name: comment.user.name,
            profilePicture: toBase64(comment.user.profilePicture),
        },
    });
}

export async function getComments(req, res) {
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
        profilePicture: toBase64(c.user.profilePicture),
    }));

    res.status(200).json({ comments: enrichedComments });
}
