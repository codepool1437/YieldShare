import express from 'express';
import cors from 'cors';

const app= express();

//Middleware

app.use(cors({
    origin: process.env.CLIENT_URL || "https://localhost:5137"
}));

app.use(express.json());

//Health check route
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: "YieldShare API is running"
    });
});

export default app;