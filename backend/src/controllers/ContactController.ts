import { Request, Response } from 'express';
import nodemailer from 'nodemailer';
import UserModel from '../models/User';

export const submitContactForm = async (req: Request, res: Response) => {
  try {
    const { name, email, mobile, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required' });
    }

    // Find super admin email
    const superAdmin = await UserModel.findOne({ role: 'SUPER_ADMIN' });
    const targetEmail = superAdmin?.email || process.env.SMTP_USER || 'kurminfotech1@gmail.com';

    // Configure nodemailer transporter
    const transporter = nodemailer.createTransport({
      service: process.env.SMTP_SERVICE || 'gmail',
      auth: {
        user: process.env.SMTP_USER || 'kurminfotech1@gmail.com',
        pass: process.env.SMTP_PASS || 'xfsdsgbuhjvcjgxy'
      }
    });

    const mailOptions = {
      from: process.env.SMTP_USER || 'kurminfotech1@gmail.com',
      to: targetEmail,
      subject: `New Contact Request from ${name} via EventPass`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
          <div style="background-color: #025864; color: white; padding: 20px; text-align: center;">
            <h2 style="margin: 0;">New Contact Submission</h2>
            <p style="margin: 5px 0 0; opacity: 0.9; font-size: 12px;">EventPass Landing Portal</p>
          </div>
          <div style="padding: 20px; background-color: #f8fafc; color: #0f172a;">
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Mobile:</strong> ${mobile || 'N/A'}</p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 15px 0;" />
            <p><strong>Message:</strong></p>
            <p style="background: white; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; white-space: pre-wrap;">${message}</p>
          </div>
          <div style="background-color: #f1f5f9; padding: 10px; text-align: center; font-size: 10px; color: #64748b;">
            This notification was automatically dispatched to the Super Admin via EventPass Platform.
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);

    res.status(200).json({ success: true, message: 'Message sent successfully to Super Admin!' });
  } catch (error: any) {
    console.error('Contact email error:', error);
    res.status(500).json({ success: false, message: 'Failed to dispatch email notification', error: error?.message });
  }
};
