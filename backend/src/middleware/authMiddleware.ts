import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/auth';
import User from '../models/User';

export interface AuthRequest extends Request {
  user?: any;
}

export const protect = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const decoded: any = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({ message: 'Not authorized, token expired or invalid' });
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User not found or session revoked' });
    }

    // Check if user account is active
    if (user.isActive === false) {
      return res.status(403).json({ message: 'Your account is deactivated. Access denied.' });
    }

    // If STAFF, verify parent organizer is active
    if (user.role === 'STAFF') {
      if (user.organizerId) {
        const parentOrg = await User.findById(user.organizerId);
        if (!parentOrg || parentOrg.isActive === false) {
          return res.status(403).json({ 
            message: 'Your organization account is inactive. Staff operations are currently disabled.' 
          });
        }
      }
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied: Insufficient permissions' });
    }
    next();
  };
};

