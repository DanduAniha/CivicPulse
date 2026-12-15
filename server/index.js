require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const User = require('./models/User');
const Complaint = require('./models/Complaint');
const Vote = require('./models/Vote');

const adminRoutes = require('./routes/adminRoutes');

const {
    notFound,
    errorHandler
} = require('./middleware/errorMiddleware');

const app = express();

app.use(helmet());

app.use(cors({
    origin: process.env.CLIENT_URL
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

app.get('/', (req, res) => {
    res.json({
        message: 'CivicPulse API is running'
    });
});

app.get('/api/health', (req, res) => {
    res.json({
        status: 'success',
        message: 'Server is healthy'
    });
});

app.use('/api/auth', authRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    if (!process.env.JWT_SECRET ||
        process.env.JWT_SECRET.length < 32) {
        throw new Error('Configure a strong JWT_SECRET');
    }

    await connectDB();

    await Promise.all([
        User.init(),
        Complaint.init(),
        Vote.init()
    ]);

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer().catch(error => {
    console.error('Startup failed:', error.message);
    process.exit(1);
});
