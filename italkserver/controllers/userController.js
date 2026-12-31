import prisma from "../lib/prisma.js";
import bcrypt from "bcrypt";
import { generateToken } from "../lib/auth.js";

export async function register(req, res) {
    const { userName, email, password } = req.body;

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    try {
        let newUserName = userName.replace(/\s+/g, "").toLowerCase();

        const userNameExists = await prisma.user.findMany({
            where: { username: { startsWith: newUserName } },
        });

        if (userNameExists.length > 0) {
            // Find the highest suffix number and increment
            let maxSuffix = 0;
            userNameExists.forEach((u) => {
                const suffix = u.username.replace(newUserName, "");
                const num = parseInt(suffix);
                if (!isNaN(num) && num > maxSuffix) maxSuffix = num;
            });
            newUserName = `${newUserName}${maxSuffix + 1}`;
        }

        const user = await prisma.user.create({
            data: {
                name: userName,
                username: newUserName,
                email,
                password: hashedPassword,
                status: true,
            },
        });

        const token = generateToken(user);
        res.status(201).json({ 
            message: "User registered successfully", 
            user, 
            token 
        });
    } catch (err) {
        let result = "Error when entering user: " + err;
        if (err.code === "P2002") {
            if (err.meta.target.includes("username")) {
                result = "Username already exists";
            } else if (err.meta.target.includes("email")) {
                result = "Email already exists";
            }
        }
        res.status(400).json({ error: result });
    }
}

export async function login(req, res) {
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user)
            return res.status(400).json({ error: "Invalid credentials" });

        const match = await bcrypt.compare(password, user.password);
        if (match) {
            await prisma.user.update({
                where: { id: user.id },
                data: { status: true },
            });

            const { password: _, ...safeUser } = user;
            const token = generateToken(user);
            res.status(200).json({
                message: "User logged in successfully",
                user: safeUser,
                token
            });
        } else {
            res.status(400).json({ error: "Invalid credentials" });
        }
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}

export async function logout(req, res) {
    try {
        const { email } = req.body;

        await prisma.user.updateMany({
            where: { email },
            data: { status: false },
        });

        res.status(200).json({ message: "User logged out successfully" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}

export async function getUserByEmail(req, res) {
    try {
        const { email } = req.params;

        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) return res.status(404).json({ error: "User not found" });

        if (user.profilePicture)
            user.profilePicture = Buffer.from(user.profilePicture).toString(
                "base64"
            );
        if (user.banner)
            user.banner = Buffer.from(user.banner).toString("base64");

        const { password: _, ...safeUser } = user;
        res.status(200).json({ user: safeUser });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}

export async function getUserByUserName(req, res) {
    try {
        const { username } = req.params;

        const user = await prisma.user.findUnique({ where: { username } });

        if (!user) return res.status(404).json({ error: "User not found" });

        if (user.profilePicture)
            user.profilePicture = Buffer.from(user.profilePicture).toString(
                "base64"
            );
        if (user.banner)
            user.banner = Buffer.from(user.banner).toString("base64");

        const { password: _, ...safeUser } = user;
        res.status(200).json({ user: safeUser });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}

export async function searchUsers(req, res) {
    try {
        const { search } = req.params;

        const users = await prisma.user.findMany({
            where: {
                name: {
                    contains: search,
                    mode: "insensitive",
                },
            },
        });

        const enrichedUsers = users.map((user) => {
            if (user.profilePicture)
                user.profilePicture = Buffer.from(user.profilePicture).toString(
                    "base64"
                );
            if (user.banner)
                user.banner = Buffer.from(user.banner).toString("base64");

            return user;
        });

        res.status(200).json({ user: enrichedUsers });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}

export async function updateAbout(req, res) {
    try {
        const { about } = req.body;

        await prisma.user.update({
            where: { id: req.userId },
            data: { about },
        });

        res.status(200).json({ message: "About updated successfully" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}

export async function updateProfile(req, res) {
    try {
        const { name, username, password, npassword, cpassword } = req.body;

        const user = await prisma.user.findUnique({ where: { id: req.userId } });
        if (!user) return res.status(404).json({ error: "User not found" });

        const updateData = {};

        // Handle name update
        if (name) updateData.name = name;

        // Handle username update
        if (username && username !== user.username) {
            const usernameExists = await prisma.user.findUnique({ where: { username } });
            if (usernameExists) return res.status(400).json({ error: "Username already taken" });
            updateData.username = username;
        }

        // Handle password update
        if (password && npassword) {
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) return res.status(400).json({ error: "Incorrect current password" });

            if (npassword !== cpassword) return res.status(400).json({ error: "New passwords do not match" });

            const salt = await bcrypt.genSalt(10);
            updateData.password = await bcrypt.hash(npassword, salt);
        }

        // Handle image updates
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
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}
