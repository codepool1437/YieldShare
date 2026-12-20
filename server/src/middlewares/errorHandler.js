import AppError from "../utils/AppError.js";

const errorHandler = (error, req, res, next) => {
    if (res.headersSent) {
        next(error);
        return;
    }

    const isMalformedJson =
        error instanceof SyntaxError &&
        error.status === 400 &&
        Object.prototype.hasOwnProperty.call(error, "body");
    const isAppError = error instanceof AppError;
    const isTooLarge = error.type === "entity.too.large";
    const statusCode = isTooLarge ? 413 : isMalformedJson
        ? 400
        : isAppError &&
            Number.isInteger(error.statusCode) &&
            error.statusCode >= 400 &&
            error.statusCode <= 599
          ? error.statusCode
          : 500;
    const message = isTooLarge ? "Request body too large" : isMalformedJson
        ? "Malformed JSON request body"
        : isAppError
          ? error.message
          : "Internal server error";
    const data =
        isAppError && Array.isArray(error.details)
            ? { errors: error.details }
            : null;

    res.status(statusCode).json({
        success: false,
        message,
        data
    });
};

export default errorHandler;
