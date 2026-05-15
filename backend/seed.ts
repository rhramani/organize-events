import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './src/models/User';
import Event from './src/models/Event';

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL || 'mongodb://localhost:27017/eventpass');
    console.log('Clearing database...');
    await User.deleteMany({});
    await Event.deleteMany({});

    console.log('Seeding data...');
    
    const hashedPassword = await bcrypt.hash('admin123', 10);

    const admin = new User({
      name: 'Super Admin',
      mobile: '9999999999',
      email: 'admin@gmail.com',
      password: hashedPassword,
      role: 'SUPER_ADMIN'
    });
    await admin.save();

    const organizer = new User({
      name: 'Jane Organizer',
      mobile: '8888888888',
      email: 'organizer@gmail.com',
      password: hashedPassword,
      role: 'ORGANIZER'
    });
    await organizer.save();

    const staff = new User({
      name: 'Gate Guard',
      mobile: '7777777777',
      email: 'staff@gmail.com',
      password: hashedPassword,
      role: 'STAFF'
    });
    await staff.save();

    const event = new Event({
      title: 'Neon Night: Cyber Symphony',
      description: 'The ultimate electronic music experience.',
      venue: 'Global Arena',
      dateTime: new Date('2026-05-24T20:00:00Z'),
      capacity: 5000,
      registrationStart: new Date(),
      registrationEnd: new Date('2026-05-24T18:00:00Z'),
      organizerId: organizer._id,
      isPublished: true,
      tickets: [
        { category: 'GENERAL', price: 0, limit: 4500, sold: 0 },
        { category: 'VIP', price: 99, limit: 500, sold: 0 }
      ]
    });
    await event.save();

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seed();
