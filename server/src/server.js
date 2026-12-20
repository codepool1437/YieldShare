import 'dotenv/config';

import app from './app.js';
import connectDB from './config/db.js';
import User from './models/User.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        // Validate environment variables
        if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
            throw new Error('Missing or insufficient JWT_SECRET');
        }

        // Connect to MongoDB
        await connectDB();

        // Initialize model indexes
        await User.init();

        // Start server only after successful DB initialization
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error('Server startup failed:', error);
        process.exit(1);
    }
};

startServer();