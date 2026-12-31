import prisma from "../lib/prisma.js";
import bcrypt from "bcrypt";
import { generateToken } from "../lib/auth.js";
import { publicUser } from "../lib/serialize.js";

export async function register(req, res) {
    const { userName, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);
    const baseUsername = userName.replace(/\s+/g, "").toLowerCase();

    const taken = await prisma.user.findMany({
        where: { username: { startsWith: baseUsername } },
    });
    const lastSuffix = taken.reduce((max, { username }) => {
        const suffix = parseInt(username.replace(baseUsername, ""));
        return suffix > max ? suffix : max;
    }, 0);
    const username = taken.length ? `${baseUsername}${lastSuffix + 1}` : baseUsername;

    try {
        const user = await prisma.user.create({
            data: { name: userName, username, email, password: hashedPassword, status: true },
        });

        res.status(201).json({
            message: "User registered successfully",
            user: publicUser(user),
            token: generateToken(user),
        });
    } catch (err) {
        if (err.code !== "P2002") throw err;
        const field = err.meta.target.includes("email") ? "Email" : "Username";
        res.status(409).json({ error: `${field} already exists` });
    }
}

export async function login(req, res) {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    const match = user && (await bcrypt.compare(password, user.password));
    if (!match) return res.status(401).json({ error: "Invalid credentials" });

    await prisma.user.update({
        where: { id: user.id },
        data: { status: true },
    });

    res.status(200).json({
        message: "User logged in successfully",
        user: publicUser(user),
        token: generateToken(user),
    });
}

export async function logout(req, res) {
    await prisma.user.update({
        where: { id: req.userId },
        data: { status: false },
    });

    res.status(200).json({ message: "User logged out successfully" });
}

export async function getUserByEmail(req, res) {
    const user = await prisma.user.findUnique({ where: { email: req.params.email } });
    if (!user) return res.status(404).json({ error: "User not found" });

    res.status(200).json({ user: publicUser(user) });
}

export async function getUserByUserName(req, res) {
    const user = await prisma.user.findUnique({ where: { username: req.params.username } });
    if (!user) return res.status(404).json({ error: "User not found" });

    res.status(200).json({ user: publicUser(user) });
}

export async function searchUsers(req, res) {
    const users = await prisma.user.findMany({
        where: { name: { contains: req.params.search, mode: "insensitive" } },
    });

    res.status(200).json({ user: users.map(publicUser) });
}

export async function updateAbout(req, res) {
    const { about } = req.body;

    await prisma.user.update({
        where: { id: req.userId },
        data: { about },
    });

    res.status(200).json({ message: "About updated successfully" });
}

export async function updateProfile(req, res) {
    const { name, username, password, npassword, cpassword } = req.body;

    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) return res.status(404).json({ error: "User not found" });

    const updateData = {};

    if (name) updateData.name = name;

    if (username && username !== user.username) {
        const usernameExists = await prisma.user.findUnique({ where: { username } });
        if (usernameExists) return res.status(400).json({ error: "Username already taken" });
        updateData.username = username;
    }

    if (password && npassword) {
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: "Incorrect current password" });

        if (npassword !== cpassword) return res.status(400).json({ error: "New passwords do not match" });

        updateData.password = await bcrypt.hash(npassword, 10);
    }

    if (req.files) {
        if (req.files.profilePicture) {
            updateData.profilePicture = req.files.profilePicture[0].buffer;
        }
        if (req.files.banner) {
            updateData.banner = req.files.banner[0].buffer;
        }
    }

    await prisma.user.update({
        where: { id: user.id },
        data: updateData,
    });

    res.status(200).json({ message: "Profile updated successfully" });
}
