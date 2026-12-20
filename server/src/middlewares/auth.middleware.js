import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";

export const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
        return next(new AppError("Authentication required", 401));
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        if (
            !decoded ||
            typeof decoded !== "object" ||
            typeof decoded.sub !== "string" ||
            !/^[a-fA-F0-9]{24}$/.test(decoded.sub)
        ) {
            return next(new AppError("Invalid token", 401));
        }

        req.userId = decoded.sub;

    } catch (error) {
        return next(new AppError("Invalid or expired token", 401));
    }

    next();
};