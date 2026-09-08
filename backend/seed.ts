import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './src/models/User';
import Event from './src/models/Event';
import Registration from './src/models/Registration';
import ScanLog from './src/models/ScanLog';

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL || 'mongodb://localhost:27017/eventpass');
    console.log('Clearing database collections...');
    await User.deleteMany({});
    await Event.deleteMany({});
    await Registration.deleteMany({});
    await ScanLog.deleteMany({});

    console.log('Seeding users and subscriptions...');
    const hashedPassword = await bcrypt.hash('admin123', 10);

    // 1. Super Admin
    const admin = new User({
      name: 'Super Admin',
      mobile: '9999999999',
      email: 'admin@gmail.com',
      password: hashedPassword,
      plainPassword: 'admin123',
      role: 'ADMIN',
      isActive: true
    });
    await admin.save();

    // 2. Organizer A (Active, Enterprise Plan)
    const organizerA = new User({
      name: 'Organizer Alpha',
      mobile: '8888888888',
      email: 'organizer@gmail.com',
      password: hashedPassword,
      plainPassword: 'admin123',
      role: 'ORGANIZER',
      isActive: true,
      subscription: {
        plan: 'Enterprise',
        status: 'ACTIVE',
        startDate: new Date(),
        maxEvents: 50,
        maxStaff: 50,
        notes: 'Enterprise Tier Subscription'
      }
    });
    await organizerA.save();

    // 3. Staff under Organizer A
    const staffA = new User({
      name: 'Alpha Staff Validator',
      mobile: '7777777777',
      email: 'staff@gmail.com',
      password: hashedPassword,
      plainPassword: 'admin123',
      role: 'STAFF',
      organizerId: organizerA._id,
      isActive: true
    });
    await staffA.save();

    // 4. Organizer B (Active, Starter Plan)
    const organizerB = new User({
      name: 'Organizer Beta',
      mobile: '8888888881',
      email: 'organizerb@gmail.com',
      password: hashedPassword,
      plainPassword: 'admin123',
      role: 'ORGANIZER',
      isActive: true,
      subscription: {
        plan: 'Starter',
        status: 'ACTIVE',
        startDate: new Date(),
        maxEvents: 5,
        maxStaff: 5,
        notes: 'Starter Tier Plan'
      }
    });
    await organizerB.save();

    // 5. Staff under Organizer B
    const staffB = new User({
      name: 'Beta Staff Validator',
      mobile: '7777777772',
      email: 'staffb@gmail.com',
      password: hashedPassword,
      plainPassword: 'admin123',
      role: 'STAFF',
      organizerId: organizerB._id,
      isActive: true
    });
    await staffB.save();

    // 6. Regular Attendee User
    const attendee = new User({
      name: 'Rahul Sharma',
      mobile: '9876543210',
      email: 'attendee@gmail.com',
      password: hashedPassword,
      plainPassword: 'admin123',
      role: 'USER',
      isActive: true
    });
    await attendee.save();

    // 7. Event by Organizer A
    const eventA = new Event({
      title: 'Global Tech Summit 2026',
      description: 'The premier annual gathering of tech innovators and founders.',
      venue: 'Main Auditorium, Cyber City',
      city: 'Mumbai',
      dateTime: new Date(Date.now() + 86400000 * 7),
      registrationStart: new Date(),
      registrationEnd: new Date(Date.now() + 86400000 * 6),
      capacity: 500,
      isFree: true,
      isPaid: false,
      isPublished: true,
      publishingStatus: 'published',
      organizerId: organizerA._id,
      organizerName: organizerA.name,
      organizerEmail: organizerA.email,
      organizerContact: organizerA.mobile,
      passUserLimit: 2,
      tickets: [
        {
          category: 'Standard Pass',
          price: 0,
          limit: 500,
          sold: 1,
          isActive: true
        }
      ]
    });
    await eventA.save();

    // 8. Event by Organizer B
    const eventB = new Event({
      title: 'Beta Music Carnival',
      description: 'Live musical night featuring top indie artists.',
      venue: 'Open Grounds',
      city: 'Delhi',
      dateTime: new Date(Date.now() + 86400000 * 10),
      registrationStart: new Date(),
      registrationEnd: new Date(Date.now() + 86400000 * 9),
      capacity: 300,
      isFree: true,
      isPaid: false,
      isPublished: true,
      publishingStatus: 'published',
      organizerId: organizerB._id,
      organizerName: organizerB.name,
      organizerEmail: organizerB.email,
      organizerContact: organizerB.mobile,
      passUserLimit: 1,
      tickets: [
        {
          category: 'General Admission',
          price: 0,
          limit: 300,
          sold: 0,
          isActive: true
        }
      ]
    });
    await eventB.save();

    // 9. Registration for Attendee on Event A
    const registrationA = new Registration({
      userId: attendee._id,
      eventId: eventA._id,
      ticketType: 'Standard Pass',
      totalAmount: 0,
      hasEntered: false,
      status: 'CONFIRMED',
      registrationId: 'REG-ALPHA-001',
      qrToken: 'QR-TOKEN-ALPHA-001',
      guestCount: 1
    });
    await registrationA.save();

    console.log('Seeding completed successfully!');
    console.log('Users created:');
    console.log('  Admin: admin@gmail.com / admin123');
    console.log('  Organizer A: organizer@gmail.com / admin123');
    console.log('  Staff A: staff@gmail.com / admin123 (Organizer Alpha)');
    console.log('  Organizer B: organizerb@gmail.com / admin123');
    console.log('  Staff B: staffb@gmail.com / admin123 (Organizer Beta)');
    console.log('  Attendee: attendee@gmail.com / admin123');
    console.log('  Pass ID for testing: REG-ALPHA-001 (or QR: QR-TOKEN-ALPHA-001)');

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seed();
