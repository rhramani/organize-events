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

    // 2. Check Password (supports bcrypt hash, stored encrypted password, or plain password)
    let isMatch = false;
    if (user.password) {
      if (user.password.startsWith('$2a$') || user.password.startsWith('$2b$')) {
        isMatch = await bcrypt.compare(password, user.password);
      } else {
        isMatch = user.password === password;
      }
    }
    if (!isMatch && user.plainPassword) {
      isMatch = user.plainPassword === password;
    }
    
    // For this simulation, if password is 'admin123' and no password is set, allow it.
    const isDemoAdmin = password === 'admin123' && !user.password;

    if (!isMatch && !isDemoAdmin) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check user active status
    if (user.isActive === false) {
      return res.status(403).json({ 
        message: 'Your account has been deactivated by the administrator. Access denied.' 
      });
    }

    // Check organizer registration approval status
    if (user.status === 'PENDING') {
      return res.status(403).json({ 
        message: 'Your registration request is currently under review by the administrator. You will be able to log in once your account is approved.' 
      });
    }

    if (user.status === 'REJECTED') {
      return res.status(403).json({ 
        message: 'Your organizer registration request has been rejected by the administrator. Access denied.' 
      });
    }

    // If STAFF, ensure parent organizer is active
    let organizationName = '';
    if (user.role === 'STAFF') {
      if (user.organizerId) {
        const parentOrg = await User.findById(user.organizerId);
        if (!parentOrg || parentOrg.isActive === false) {
          return res.status(403).json({
            message: 'Your organization account is inactive. Staff members cannot log in at this time.'
          });
        }
        if (parentOrg.subscription?.status && parentOrg.subscription.status !== 'ACTIVE') {
          return res.status(403).json({
            message: 'Your organization subscription is inactive. Staff members cannot log in at this time.'
          });
        }
        organizationName = parentOrg.name;
      }
    }

    // 3. Generate Token
    const token = generateToken({ id: user._id, role: user.role });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        isActive: user.isActive ?? true,
        organizerId: user.organizerId,
        organizationName,
        subscription: user.subscription || {
          plan: 'Starter',
          status: 'ACTIVE',
          maxEvents: 10,
          maxStaff: 20
        }
      }
    });

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
