import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";

const generateToken = (userId) => {
    return jwt.sign(
        { sub: userId.toString() },
        process.env.JWT_SECRET,
        {
            algorithm: "HS256",
            expiresIn: "1h"
        }
    );
};

const getPublicUser = (user) => ({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    location: user.location
});

export const registerUser = async ({
    name,
    email,
    password,
    location
}) => {
    const passwordHash = await bcrypt.hash(password, 12);

    let user;

    try {
        user = await User.create({
            name,
            email,
            passwordHash,
            location
        });
    } catch (error) {
        if (error.code === 11000) {
            throw new AppError("Email already registered", 409);
        }

        throw error;
    }

    return {
        user: getPublicUser(user),
        token: generateToken(user._id)
    };
};

export const loginUser = async ({ email, password }) => {
    const user = await User.findOne({
        email: email.trim().toLowerCase()
    }).select("+passwordHash");

    if (!user) {
        throw new AppError("Invalid credentials", 401);
    }

    const isValid = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!isValid) {
        throw new AppError("Invalid credentials", 401);
    }

    return {
        user: getPublicUser(user),
        token: generateToken(user._id)
    };
};

export const getCurrentUser = async (userId) => {
    const user = await User.findById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return getPublicUser(user);
};