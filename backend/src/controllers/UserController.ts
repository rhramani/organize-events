import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import { getTransporter } from './RegistrationController';
import nodemailer from 'nodemailer';

// Super Admin creates Organizers
export const createOrganizer = async (req: Request, res: Response) => {
  try {
    const { name, email, mobile, password } = req.body;
    
    const existing = await User.findOne({ $or: [{ email }, { mobile }] });
    if (existing) return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const organizer = new User({
      name, email, mobile, password: hashedPassword, role: 'ORGANIZER', walletCoins: 0
    });
    await organizer.save();

    res.status(201).json({ message: 'Organizer created successfully', organizer: { name, email, mobile } });
  } catch (error) {
    res.status(500).json({ message: 'Error creating organizer' });
  }
};

// Public registration for companies/organizers discovering the portal
export const registerPublicOrganizer = async (req: Request, res: Response) => {
  try {
    const { name, email, mobile, password } = req.body;
    if (!name || !email || !mobile || !password) {
      return res.status(400).json({ message: 'All fields are mandatory to establish an Organizer profile.' });
    }
    
    const existing = await User.findOne({ $or: [{ email }, { mobile }] });
    if (existing) return res.status(400).json({ message: 'An account with this email or mobile number already exists.' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const organizer = new User({
      name, email, mobile, password: hashedPassword, role: 'ORGANIZER', walletCoins: 0
    });
    await organizer.save();

    // Send the plaintext credentials securely to the registered organizer email
    try {
      const mailer = await getTransporter();
      const mailRes = await mailer.sendMail({
        from: '"Event Registration Portal" <admin@eventpass.pro>',
        to: email,
        subject: '🎉 Organizer Account Access Credentials',
        html: `
          <div style="font-family: 'Inter', Arial, sans-serif; max-w: 600px; margin: 0 auto; padding: 30px; background-color: #ffffff; border: 1px solid #eaeaea; border-radius: 16px;">
            <h2 style="color: #0d9488; margin-bottom: 5px;">Welcome to EventPass Portal</h2>
            <p style="color: #6b7280; font-size: 14px; margin-top: 0;">Your premium organizer workspace is activated</p>
            <hr style="border: none; border-top: 1px solid #f3f4f6; margin: 20px 0;" />
            
            <p style="color: #374151; font-size: 16px;">Hello <strong>${name}</strong>,</p>
            <p style="color: #374151; font-size: 15px;">Your organizer dashboard credentials have been issued successfully. Please keep these credentials secure:</p>
            
            <div style="background-color: #f9fafb; padding: 20px; border-radius: 12px; margin: 25px 0; border: 1px solid #f3f4f6;">
              <p style="margin: 0 0 10px 0; color: #1f2937; font-size: 15px;"><strong>Login Email:</strong> ${email}</p>
              <p style="margin: 0; color: #1f2937; font-size: 15px;"><strong>Password:</strong> ${password}</p>
            </div>

            <p style="color: #4b5563; font-size: 14px;">
              You can now login to publish new events, monitor active pass user counts, and manage live wallet coin subscriptions directly from your dashboard.
            </p>
            
            <div style="margin-top: 35px; padding-top: 20px; border-top: 1px solid #f3f4f6; text-align: center;">
              <p style="font-size: 11px; color: #9ca3af;">Event Registration & Organizer Wallet Ecosystem</p>
            </div>
          </div>
        `
      });

      const previewUrl = nodemailer.getTestMessageUrl(mailRes);
      if (previewUrl) {
        console.log(`\n=========================================`);
        console.log(`🎉 ORGANIZER CREDENTIALS EMAIL DISPATCHED`);
        console.log(`📧 RECIPIENT: ${email}`);
        console.log(`🌐 Live Preview: ${previewUrl}`);
        console.log(`=========================================\n`);
      }
    } catch (mailErr) {
      console.warn('Failed to send organizer registration email:', mailErr);
    }

    res.status(201).json({ 
      message: 'Organizer account created successfully! Please login to access your event dashboard.',
      organizer: { name, email, mobile } 
    });
  } catch (error) {
    console.error('Public organizer signup error:', error);
    res.status(500).json({ message: 'Failed to complete organizer registration.' });
  }
};

// Organizer creates Staff
export const createStaff = async (req: Request, res: Response) => {
  try {
    const { name, email, mobile, password } = req.body;
    
    const existing = await User.findOne({ $or: [{ email }, { mobile }] });
    if (existing) return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const staff = new User({
      name, email, mobile, password: hashedPassword, role: 'STAFF'
    });
    await staff.save();

    // Send the plaintext credentials securely to the registered staff email
    try {
      const mailer = await getTransporter();
      const mailRes = await mailer.sendMail({
        from: '"Event Registration Portal" <admin@eventpass.pro>',
        to: email,
        subject: '🔐 Gate Validator Access Credentials',
        html: `
          <div style="font-family: 'Inter', Arial, sans-serif; max-w: 600px; margin: 0 auto; padding: 30px; background-color: #ffffff; border: 1px solid #eaeaea; border-radius: 16px;">
            <h2 style="color: #0d9488; margin-bottom: 5px;">Staff Account Provisioned</h2>
            <p style="color: #6b7280; font-size: 14px; margin-top: 0;">You have been authorized as an Event Gate Validator</p>
            <hr style="border: none; border-top: 1px solid #f3f4f6; margin: 20px 0;" />
            
            <p style="color: #374151; font-size: 16px;">Hello <strong>${name}</strong>,</p>
            <p style="color: #374151; font-size: 15px;">Your organizer team has authorized your account credentials. You can now access the staff portal to scan digital QR tickets natively:</p>
            
            <div style="background-color: #f9fafb; padding: 20px; border-radius: 12px; margin: 25px 0; border: 1px solid #f3f4f6;">
              <p style="margin: 0 0 10px 0; color: #1f2937; font-size: 15px;"><strong>Login Email:</strong> ${email}</p>
              <p style="margin: 0; color: #1f2937; font-size: 15px;"><strong>Password:</strong> ${password}</p>
            </div>

            <p style="color: #4b5563; font-size: 14px;">
              Please log in through the main Staff Portal interface to commence real-time gate pass validation and tracking logs.
            </p>
            
            <div style="margin-top: 35px; padding-top: 20px; border-top: 1px solid #f3f4f6; text-align: center;">
              <p style="font-size: 11px; color: #9ca3af;">Event Registration & Secure Validator System</p>
            </div>
          </div>
        `
      });

      const previewUrl = nodemailer.getTestMessageUrl(mailRes);
      if (previewUrl) {
        console.log(`\n=========================================`);
        console.log(`🛡️ STAFF VALIDATOR CREDENTIALS DISPATCHED`);
        console.log(`📧 RECIPIENT: ${email}`);
        console.log(`🌐 Live Preview: ${previewUrl}`);
        console.log(`=========================================\n`);
      }
    } catch (mailErr) {
      console.warn('Failed to send staff registration email:', mailErr);
    }

    res.status(201).json({ message: 'Staff created successfully. Credentials dispatched to email.', staff: { name, email, mobile } });
  } catch (error) {
    res.status(500).json({ message: 'Error creating staff' });
  }
};

// List Users by Role
export const getUsersByRole = async (req: Request, res: Response) => {
  try {
    const { role } = req.query;
    const filter: any = role ? { role } : {};
    const users = await User.find(filter).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users' });
  }
};

// Update User details
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, email, mobile, password } = req.body;

    const updateData: any = { name, email, mobile };
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(id, { $set: updateData }, { new: true }).select('-password');
    if (!updatedUser) return res.status(404).json({ message: 'User not found' });

    res.json({ message: 'User updated successfully', user: updatedUser });
  } catch (error) {
    res.status(500).json({ message: 'Error updating user details' });
  }
};

// Delete User
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deletedUser = await User.findByIdAndDelete(id);
    if (!deletedUser) return res.status(404).json({ message: 'User not found' });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user' });
  }
};

// Get Current Logged-in User Profile
export const getProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const user = await User.findById(userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching profile' });
  }
};

// Update Current Logged-in User Profile
export const updateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { name, email, mobile, password } = req.body;
    const updateData: any = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (mobile) updateData.mobile = mobile;

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(userId, { $set: updateData }, { new: true }).select('-password');
    if (!updatedUser) return res.status(404).json({ message: 'User not found' });

    res.json({ 
      message: 'Profile updated successfully', 
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        mobile: updatedUser.mobile,
        role: updatedUser.role
      } 
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating profile details' });
  }
};
