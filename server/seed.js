const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const seedUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        // Clear existing users to avoid duplicates if necessary
        // await User.deleteMany();

        const adminExists = await User.findOne({ email: 'admin@viziroom.com' });
        if (!adminExists) {
            await User.create({
                name: 'Admin User',
                email: 'admin@viziroom.com',
                password: 'admin123',
                role: 'admin',
            });
            console.log('Admin account created: admin@viziroom.com / admin123');
        } else {
            console.log('Admin account already exists');
        }

        const userExists = await User.findOne({ email: 'user@viziroom.com' });
        if (!userExists) {
            await User.create({
                name: 'Standard User',
                email: 'user@viziroom.com',
                password: 'user123',
                role: 'user',
            });
            console.log('User account created: user@viziroom.com / user123');
        } else {
            console.log('User account already exists');
        }

        mongoose.connection.close();
        process.exit();
    } catch (error) {
        console.error('Error seeding users:', error);
        process.exit(1);
    }
};

seedUsers();
