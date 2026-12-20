import express from 'express';
import cors from 'cors';
import authRouter from './routes/auth.routes.js';
import equipmentRouter from './routes/equipment.routes.js';
import exchangeRouter from './routes/exchange.routes.js';
import AppError from "./utils/AppError.js";
import errorHandler from './middlewares/errorHandler.js';

const app = express();

//Middleware

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

//Health check route
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: "YieldShare API is running"
    });
});

app.use('/api/auth', authRouter);
app.use('/api/equipment', equipmentRouter);
app.use('/api/exchanges', exchangeRouter);

app.use((req, res, next) => next(new AppError("Route not found", 404)));
app.use(errorHandler);

export default app;