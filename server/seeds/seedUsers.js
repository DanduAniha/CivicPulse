require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const seedAdmin = async () => {
    try {
        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password || password.length < 12 ||
            Buffer.byteLength(password, 'utf8') > 72) {
            throw new Error('Configure valid admin credentials');
        }

        await mongoose.connect(process.env.MONGODB_URI);
        await User.init();

        const existing = await User.findOne({ email });

        if (existing) {
            if (existing.role !== 'admin') {
                throw new Error('Email belongs to a non-admin account');
            }

            console.log('Admin already exists');
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await User.create({
            name: 'CivicPulse Admin',
            email,
            password: hashedPassword,
            role: 'admin',
            department: null
        });

        console.log('Admin created successfully');

    } catch (error) {
        console.error('Seeding failed:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seedAdmin();