import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import { generateToken } from '../utils/auth';

export const login = async (req: Request, res: Response) => {
  try {
    const { email, mobile, password } = req.body;

    if ((!email && !mobile) || !password) {
      return res.status(400).json({ message: 'Credentials are required' });
    }

    // 1. Find User by email or mobile
    const query = email ? { email } : { mobile };
    const user = await User.findOne(query);

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // 2. Check Password
    // For demo/seeding, we might have plain text or hashed. 
    // In production, always use bcrypt.
    const isMatch = await bcrypt.compare(password, user.password || '');
    
    // For this simulation, if password is 'admin123' and no password is set, allow it.
    const isDemoAdmin = password === 'admin123' && !user.password;

    if (!isMatch && !isDemoAdmin) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // 3. Generate Token
    const token = generateToken({ id: user._id, role: user.role });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletCoins: user.walletCoins ?? 0
      }
    });

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
