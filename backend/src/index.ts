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

// Connect to Database
connectDB();

app.use(cors());
app.use(express.json());

// Serve uploaded banner files statically
app.use('/uploads', express.static(uploadsDir));

app.use('/api', apiRoutes);

app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'OK', message: 'EventPass API is running (Mongoose)' });
});

app.get('/', (req: Request, res: Response) => {
  res.send('Welcome to EventPass API with Mongoose');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
