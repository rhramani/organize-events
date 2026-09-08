import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import connectDB from './config/db';
import apiRoutes from './routes/api';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Ensure uploads directory exists securely
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

import User from './models/User';

// Connect to Database
connectDB().then(async () => {
  try {
    await User.updateMany({ isActive: { $exists: false } }, { $set: { isActive: true } });
    await User.updateMany(
      { role: 'ORGANIZER', subscription: { $exists: false } },
      {
        $set: {
          subscription: {
            plan: 'Starter',
            status: 'ACTIVE',
            startDate: new Date(),
            maxEvents: 15,
            maxStaff: 20,
            notes: 'Auto-initialized system subscription'
          }
        }
      }
    );
    const primaryOrg = await User.findOne({ role: 'ORGANIZER' });
    if (primaryOrg) {
      await User.updateMany(
        { role: 'STAFF', organizerId: { $exists: false } },
        { $set: { organizerId: primaryOrg._id } }
      );
    }
  } catch (err) {
    console.warn('Subscription default setup notice:', err);
  }
});

app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
}));
app.use(express.json());

// Serve uploaded banner files statically
app.use('/uploads', express.static(uploadsDir));

app.use('/api', apiRoutes);

app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'OK', message: 'Eventora API is running (Mongoose)' });
});

app.get('/', (req: Request, res: Response) => {
  res.send('Welcome to Eventora API with Mongoose');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
