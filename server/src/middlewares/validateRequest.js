import AppError from "../utils/AppError.js";

const validateRequest = (schema, source = "body") => (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
        const error = new AppError("Validation failed", 400);
        error.details = result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message
        }));
        next(error);
        return;
    }

    if (source === "body") {
        req.body = result.data;
    } else {
        req[`validated${source[0].toUpperCase()}${source.slice(1)}`] = result.data;
    }
    next();
};

export default validateRequest;
