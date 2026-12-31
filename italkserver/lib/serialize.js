export function toBase64(bytes) {
    return bytes ? Buffer.from(bytes).toString("base64") : null;
}

export function publicUser(user) {
    const { password, ...rest } = user;
    return {
        ...rest,
        profilePicture: toBase64(user.profilePicture),
        banner: toBase64(user.banner),
    };
}
