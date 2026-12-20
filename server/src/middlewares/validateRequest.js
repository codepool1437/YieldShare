import AppError from "../utils/AppError.js";

const validateRequest = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
        const error = new AppError("Validation failed", 400);
        error.details = result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message
        }));
        next(error);
        return;
    }

    req.body = result.data;
    next();
};

export default validateRequest;
