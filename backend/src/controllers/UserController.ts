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
      name, 
      email, 
      mobile, 
      password: hashedPassword, 
      plainPassword: password, 
      role: 'ORGANIZER', 
      isActive: true,
      subscription: {
        plan: 'Starter',
        status: 'ACTIVE',
        startDate: new Date(),
        maxEvents: 10,
        maxStaff: 20,
        notes: 'Direct admin creation'
      }
    });
    await organizer.save();

    res.status(201).json({ message: 'Organizer created successfully', organizer: { name, email, mobile } });
  } catch (error) {
    res.status(500).json({ message: 'Error creating organizer' });
  }
};

// Public registration for companies/organizers discovering the portal (Requires Admin Review)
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
      name, 
      email, 
      mobile, 
      password: hashedPassword, 
      plainPassword: password, 
      role: 'ORGANIZER', 
      status: 'PENDING',
      isActive: true,
      subscription: {
        plan: 'Starter',
        status: 'ACTIVE',
        startDate: new Date(),
        maxEvents: 10,
        maxStaff: 20,
        notes: 'Public registration application'
      }
    });
    await organizer.save();

    // 1. Immediately notify Super Admin(s) added in the database of the new organizer application
    try {
      const adminUsers = await User.find({ role: 'ADMIN' });
      const adminEmails = new Set<string>();
      for (const aUser of adminUsers) {
        if (aUser.email && aUser.email.trim() !== '') {
          adminEmails.add(aUser.email.trim());
        }
      }

      console.log(`[Organizer Registration] Admin recipient emails found in DB: ${Array.from(adminEmails).join(', ')}`);

      if (adminEmails.size > 0) {
        const mailer = await getTransporter();
        const senderFrom = process.env.SMTP_USER ? `"Eventora Portal" <${process.env.SMTP_USER}>` : '"Eventora Portal" <kurminfotech1@gmail.com>';

        for (const targetAdminEmail of adminEmails) {
          console.log(`📧 Dispatching new organizer request notification to Admin email: ${targetAdminEmail}`);
          const adminMailRes = await mailer.sendMail({
            from: senderFrom,
            to: targetAdminEmail,
            subject: `🔔 Action Required: New Organizer Registration Request from ${name}`,
            html: `
              <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; background-color: #ffffff; border: 1px solid #eaeaea; border-radius: 16px;">
                <div style="text-align: center; margin-bottom: 20px;">
                  <span style="display: inline-block; background-color: #fef3c7; color: #d97706; font-weight: 700; font-size: 12px; padding: 6px 14px; border-radius: 9999px; border: 1px solid #fde68a;">
                    Action Required • New Registration
                  </span>
                </div>
                <h2 style="color: #0d9488; margin-bottom: 5px; text-align: center;">New Organizer Registration Request</h2>
                <p style="color: #6b7280; font-size: 14px; margin-top: 0; text-align: center;">A new organizer has applied for platform access and is awaiting your review.</p>
                <hr style="border: none; border-top: 1px solid #f3f4f6; margin: 20px 0;" />
                
                <p style="color: #374151; font-size: 15px;">Hello <strong>Admin</strong>,</p>
                <p style="color: #374151; font-size: 15px;">A new organizer registration request has been submitted to your portal. The organizer details are provided below:</p>

                <div style="background-color: #f9fafb; padding: 20px; border-radius: 12px; margin: 20px 0; border: 1px solid #e5e7eb;">
                  <p style="margin: 0 0 10px 0; color: #1f2937; font-size: 14px;"><strong>Company / Organizer Name:</strong> ${name}</p>
                  <p style="margin: 0 0 10px 0; color: #1f2937; font-size: 14px;"><strong>Email Address:</strong> ${email}</p>
                  <p style="margin: 0 0 10px 0; color: #1f2937; font-size: 14px;"><strong>Contact Mobile:</strong> ${mobile}</p>
                  <p style="margin: 0; color: #d97706; font-size: 13px; font-weight: 600;">Status: Pending Review (Login access currently disabled)</p>
                </div>

                <div style="background-color: #eff6ff; border-left: 4px solid #3b82f6; padding: 14px; border-radius: 0 8px 8px 0; margin: 20px 0;">
                  <p style="margin: 0; color: #1e40af; font-size: 13px; line-height: 1.5;">
                    You can inspect and <strong>Approve</strong> or <strong>Reject</strong> this application in the Admin Dashboard. Upon approval, system login credentials will automatically be dispatched to the organizer's registered email address.
                  </p>
                </div>

                <div style="text-align: center; margin: 30px 0;">
                  <a href="http://localhost:3000/dashboard?tab=organizers" style="display: inline-block; background-color: #0d9488; color: #ffffff; font-weight: 700; font-size: 14px; padding: 14px 28px; border-radius: 10px; text-decoration: none; box-shadow: 0 4px 6px -1px rgba(13, 148, 136, 0.2);">
                    Review in Admin Dashboard
                  </a>
                </div>

                <div style="margin-top: 35px; padding-top: 20px; border-top: 1px solid #f3f4f6; text-align: center;">
                  <p style="font-size: 11px; color: #9ca3af;">Eventora Event Management & Ticketing Platform</p>
                </div>
              </div>
            `
          });
          console.log(`✔ Admin notification email sent successfully! MessageId: ${adminMailRes.messageId}`);
        }
      } else {
        console.warn('⚠️ No Admin user found in database to receive organizer registration alert!');
      }
    } catch (adminMailErr) {
      console.error('❌ Failed to dispatch email notification to admin:', adminMailErr);
    }

    // 2. Also send submission acknowledgement email to the organizer
    try {
      const mailer = await getTransporter();
      const mailRes = await mailer.sendMail({
        from: process.env.SMTP_USER ? `"Eventora Portal" <${process.env.SMTP_USER}>` : '"Eventora Portal" <kurminfotech1@gmail.com>',
        to: email,
        subject: '⏳ Organizer Registration Request Received - Pending Approval',
        html: `
          <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; background-color: #ffffff; border: 1px solid #eaeaea; border-radius: 16px;">
            <div style="text-align: center; margin-bottom: 20px;">
              <span style="display: inline-block; background-color: #fef3c7; color: #d97706; font-weight: 700; font-size: 12px; padding: 6px 14px; border-radius: 9999px; border: 1px solid #fde68a;">Under Admin Review</span>
            </div>
            <h2 style="color: #0d9488; margin-bottom: 5px; text-align: center;">Registration Request Submitted</h2>
            <p style="color: #6b7280; font-size: 14px; margin-top: 0; text-align: center;">Eventora Organizer Platform Access</p>
            <hr style="border: none; border-top: 1px solid #f3f4f6; margin: 20px 0;" />
            
            <p style="color: #374151; font-size: 16px;">Hello <strong>${name}</strong>,</p>
            <p style="color: #374151; font-size: 15px;">Thank you for registering to host events on Eventora. Your application has been submitted to the platform administrator for review and verification.</p>
            
            <div style="background-color: #f9fafb; padding: 20px; border-radius: 12px; margin: 25px 0; border: 1px solid #f3f4f6;">
              <p style="margin: 0 0 10px 0; color: #1f2937; font-size: 15px;"><strong>Company / Entity:</strong> ${name}</p>
              <p style="margin: 0 0 10px 0; color: #1f2937; font-size: 15px;"><strong>Registered Email:</strong> ${email}</p>
              <p style="margin: 0; color: #1f2937; font-size: 15px;"><strong>Contact Mobile:</strong> ${mobile}</p>
            </div>

            <div style="background-color: #f8fafc; border-left: 4px solid #0d9488; padding: 14px; border-radius: 0 8px 8px 0; margin: 20px 0;">
              <p style="margin: 0; color: #334155; font-size: 14px; line-height: 1.5;">
                <strong>What happens next?</strong><br />
                Our administrator will review your application details. Once approved, your login credentials will be dispatched to this email address, allowing you to access the organizer dashboard.
              </p>
            </div>

            <div style="margin-top: 35px; padding-top: 20px; border-top: 1px solid #f3f4f6; text-align: center;">
              <p style="font-size: 11px; color: #9ca3af;">Event Registration & Organizer Management Platform</p>
            </div>
          </div>
        `
      });

      const previewUrl = nodemailer.getTestMessageUrl(mailRes);
      if (previewUrl) {
        console.log(`\n=========================================`);
        console.log(`⏳ ORGANIZER REGISTRATION SUBMISSION EMAIL DISPATCHED`);
        console.log(`📧 RECIPIENT: ${email}`);
        console.log(`🌐 Live Preview: ${previewUrl}`);
        console.log(`=========================================\n`);
      }
    } catch (mailErr) {
      console.warn('Failed to send organizer submission confirmation email:', mailErr);
    }

    res.status(201).json({ 
      message: 'Registration request submitted successfully! Your account is pending administrator review. You will receive your login credentials via email once approved.',
      organizer: { name, email, mobile, status: 'PENDING' } 
    });
  } catch (error) {
    console.error('Public organizer signup error:', error);
    res.status(500).json({ message: 'Failed to submit organizer registration.' });
  }
};

// Admin Approves Organizer Request & Dispatches Credentials
export const approveOrganizer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const organizer = await User.findById(id);

    if (!organizer) {
      return res.status(404).json({ message: 'Organizer not found' });
    }

    if (organizer.role !== 'ORGANIZER') {
      return res.status(400).json({ message: 'Target user is not an organizer' });
    }

    organizer.status = 'APPROVED';
    organizer.approvedAt = new Date();
    organizer.rejectionReason = undefined;
    await organizer.save();

    // Send the plaintext credentials securely to the registered organizer email
    if (organizer.email) {
      try {
        const mailer = await getTransporter();
        const mailRes = await mailer.sendMail({
          from: '"Eventora Portal" <kurminfotech1@gmail.com>',
          to: organizer.email,
          subject: '🎉 Organizer Account Approved - Login Credentials',
          html: `
            <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; background-color: #ffffff; border: 1px solid #eaeaea; border-radius: 16px;">
              <div style="text-align: center; margin-bottom: 20px;">
                <span style="display: inline-block; background-color: #ecfdf5; color: #059669; font-weight: 700; font-size: 12px; padding: 6px 14px; border-radius: 9999px; border: 1px solid #a7f3d0;">Application Approved</span>
              </div>
              <h2 style="color: #0d9488; margin-bottom: 5px; text-align: center;">Welcome to Eventora Portal</h2>
              <p style="color: #6b7280; font-size: 14px; margin-top: 0; text-align: center;">Your organizer application has been reviewed and approved!</p>
              <hr style="border: none; border-top: 1px solid #f3f4f6; margin: 20px 0;" />
              
              <p style="color: #374151; font-size: 16px;">Hello <strong>${organizer.name}</strong>,</p>
              <p style="color: #374151; font-size: 15px;">Great news! The platform administrator has approved your organizer registration. Your organizer dashboard is now fully activated.</p>
              <p style="color: #374151; font-size: 15px;">You can now log in to the portal using your credentials below:</p>
              
              <div style="background-color: #f9fafb; padding: 20px; border-radius: 12px; margin: 25px 0; border: 1px solid #e5e7eb;">
                <p style="margin: 0 0 10px 0; color: #1f2937; font-size: 15px;"><strong>Login Identifier / Email:</strong> ${organizer.email}</p>
                <p style="margin: 0 0 10px 0; color: #1f2937; font-size: 15px;"><strong>Registered Mobile:</strong> ${organizer.mobile}</p>
                <p style="margin: 0; color: #1f2937; font-size: 15px;"><strong>Password:</strong> ${organizer.plainPassword || '••••••••'}</p>
              </div>

              <div style="text-align: center; margin: 30px 0;">
                <a href="http://localhost:3000/login" style="display: inline-block; background-color: #0d9488; color: #ffffff; font-weight: 700; font-size: 15px; padding: 14px 28px; border-radius: 10px; text-decoration: none; box-shadow: 0 4px 6px -1px rgba(13, 148, 136, 0.2);">
                  Login to Organizer Dashboard
                </a>
              </div>

              <p style="color: #4b5563; font-size: 14px;">
                You can now publish events, monitor active attendees, and issue digital event passes directly from your workspace.
              </p>
              
              <div style="margin-top: 35px; padding-top: 20px; border-top: 1px solid #f3f4f6; text-align: center;">
                <p style="font-size: 11px; color: #9ca3af;">Event Registration & Organizer Platform</p>
              </div>
            </div>
          `
        });

        const previewUrl = nodemailer.getTestMessageUrl(mailRes);
        if (previewUrl) {
          console.log(`\n=========================================`);
          console.log(`🎉 ORGANIZER CREDENTIALS EMAIL DISPATCHED (APPROVED)`);
          console.log(`📧 RECIPIENT: ${organizer.email}`);
          console.log(`🌐 Live Preview: ${previewUrl}`);
          console.log(`=========================================\n`);
        }
      } catch (mailErr) {
        console.warn('Failed to send organizer approval credentials email:', mailErr);
      }
    }

    const orgObj = organizer.toObject();
    delete (orgObj as any).password;
    res.json({ 
      message: 'Organizer approved successfully! Login credentials have been dispatched to their registered email.', 
      user: orgObj 
    });
  } catch (error) {
    console.error('Error approving organizer:', error);
    res.status(500).json({ message: 'Error approving organizer' });
  }
};

// Admin Rejects Organizer Request
export const rejectOrganizer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const organizer = await User.findById(id);

    if (!organizer) {
      return res.status(404).json({ message: 'Organizer not found' });
    }

    if (organizer.role !== 'ORGANIZER') {
      return res.status(400).json({ message: 'Target user is not an organizer' });
    }

    organizer.status = 'REJECTED';
    organizer.rejectedAt = new Date();
    organizer.rejectionReason = reason || 'Registration criteria not met at this time';
    await organizer.save();

    // Send rejection notification email
    if (organizer.email) {
      try {
        const mailer = await getTransporter();
        const mailRes = await mailer.sendMail({
          from: '"Eventora Portal" <kurminfotech1@gmail.com>',
          to: organizer.email,
          subject: 'Update Regarding Your Organizer Registration Request',
          html: `
            <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; background-color: #ffffff; border: 1px solid #eaeaea; border-radius: 16px;">
              <h2 style="color: #e11d48; margin-bottom: 5px;">Registration Request Update</h2>
              <p style="color: #6b7280; font-size: 14px; margin-top: 0;">Eventora Portal Organizer Application</p>
              <hr style="border: none; border-top: 1px solid #f3f4f6; margin: 20px 0;" />
              
              <p style="color: #374151; font-size: 16px;">Hello <strong>${organizer.name}</strong>,</p>
              <p style="color: #374151; font-size: 15px;">Thank you for your interest in hosting events on Eventora. After reviewing your registration submission, we regret to inform you that your application was not approved at this time.</p>
              
              <div style="background-color: #fff1f2; padding: 18px; border-radius: 12px; margin: 20px 0; border: 1px solid #ffe4e6;">
                <p style="margin: 0; color: #9f1239; font-size: 14px;"><strong>Reviewer Feedback:</strong> ${organizer.rejectionReason}</p>
              </div>

              <p style="color: #4b5563; font-size: 14px;">
                If you believe this decision was made in error or have additional business documentation to provide, please reach out to our platform support team.
              </p>
              
              <div style="margin-top: 35px; padding-top: 20px; border-top: 1px solid #f3f4f6; text-align: center;">
                <p style="font-size: 11px; color: #9ca3af;">Event Registration & Organizer Platform</p>
              </div>
            </div>
          `
        });

        const previewUrl = nodemailer.getTestMessageUrl(mailRes);
        if (previewUrl) {
          console.log(`\n=========================================`);
          console.log(`🚫 ORGANIZER REJECTION EMAIL DISPATCHED`);
          console.log(`📧 RECIPIENT: ${organizer.email}`);
          console.log(`🌐 Live Preview: ${previewUrl}`);
          console.log(`=========================================\n`);
        }
      } catch (mailErr) {
        console.warn('Failed to send rejection email:', mailErr);
      }
    }

    const orgObj = organizer.toObject();
    delete (orgObj as any).password;
    res.json({ 
      message: 'Organizer registration request rejected.', 
      user: orgObj 
    });
  } catch (error) {
    console.error('Error rejecting organizer:', error);
    res.status(500).json({ message: 'Error rejecting organizer' });
  }
};

// Organizer creates Staff
export const createStaff = async (req: Request, res: Response) => {
  try {
    const organizerId = (req as any).user?._id || (req as any).user?.id;
    const requestingUser = (req as any).user;

    if (!organizerId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (requestingUser.isActive === false) {
      return res.status(403).json({ message: 'Your organizer account is inactive. Cannot create staff members.' });
    }

    if (requestingUser.subscription?.status && requestingUser.subscription.status !== 'ACTIVE') {
      return res.status(403).json({ message: 'Your organization subscription is not active. Cannot create staff members.' });
    }

    const maxStaff = requestingUser.subscription?.maxStaff ?? 20;
    const existingStaffCount = await User.countDocuments({ role: 'STAFF', organizerId });
    if (existingStaffCount >= maxStaff) {
      return res.status(400).json({ 
        message: `Staff member limit reached (${maxStaff} maximum on ${requestingUser.subscription?.plan || 'Starter'} plan). Contact administrator to expand limit.` 
      });
    }

    const { name, email, mobile, password } = req.body;
    
    const existing = await User.findOne({ $or: [{ email }, { mobile }] });
    if (existing) return res.status(400).json({ message: 'A user with this email or mobile already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const staff = new User({
      name, 
      email, 
      mobile, 
      password: hashedPassword, 
      plainPassword: password, 
      role: 'STAFF',
      organizerId,
      isActive: true
    });
    await staff.save();

    // Send the plaintext credentials securely to the registered staff email
    try {
      const mailer = await getTransporter();
      const mailRes = await mailer.sendMail({
        from: '"Eventora Portal" <kurminfotech1@gmail.com>',
        to: email,
        subject: '🔐 Gate Validator Access Credentials',
        html: `
          <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; background-color: #ffffff; border: 1px solid #eaeaea; border-radius: 16px;">
            <h2 style="color: #0d9488; margin-bottom: 5px;">Staff Account Provisioned</h2>
            <p style="color: #6b7280; font-size: 14px; margin-top: 0;">You have been authorized as an Event Gate Validator for <strong>${requestingUser.name}</strong></p>
            <hr style="border: none; border-top: 1px solid #f3f4f6; margin: 20px 0;" />
            
            <p style="color: #374151; font-size: 16px;">Hello <strong>${name}</strong>,</p>
            <p style="color: #374151; font-size: 15px;">Your organizer team has authorized your account credentials. You can now access the staff portal to scan digital QR tickets natively:</p>
            
            <div style="background-color: #f9fafb; padding: 20px; border-radius: 12px; margin: 25px 0; border: 1px solid #f3f4f6;">
              <p style="margin: 0 0 10px 0; color: #1f2937; font-size: 15px;"><strong>Organization:</strong> ${requestingUser.name}</p>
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

    res.status(201).json({ 
      message: 'Staff created successfully. Credentials dispatched to email.', 
      staff: { id: staff._id, name, email, mobile, organizerId, isActive: true } 
    });
  } catch (error) {
    console.error('Error creating staff:', error);
    res.status(500).json({ message: 'Error creating staff' });
  }
};

// List Users by Role and Status (Strictly Isolated by Organizer)
export const getUsersByRole = async (req: Request, res: Response) => {
  try {
    const requestingUser = (req as any).user;
    const { role, search, status, organizerId } = req.query;
    const filter: any = {};

    // Strict Organizer-level isolation
    if (requestingUser.role === 'ORGANIZER') {
      filter.organizerId = requestingUser._id || requestingUser.id;
      filter.role = 'STAFF';
    } else if (requestingUser.role === 'STAFF') {
      filter.organizerId = requestingUser.organizerId;
      filter.role = 'STAFF';
    } else {
      // ADMIN
      if (role && role !== 'ALL') {
        filter.role = role;
      }
      if (status && status !== 'ALL') {
        filter.status = status;
      }
      if (organizerId && organizerId !== 'ALL') {
        filter.organizerId = organizerId;
      }
    }

    if (search && typeof search === 'string' && search.trim() !== '') {
      const regex = { $regex: search.trim(), $options: 'i' };
      filter.$or = [
        { name: regex },
        { email: regex },
        { mobile: regex },
        { city: regex }
      ];
    }

    const users = await User.find(filter)
      .populate('organizerId', 'name email mobile isActive subscription')
      .sort({ createdAt: -1 })
      .select('-password');

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users' });
  }
};

// Admin creates any role user (ADMIN, ORGANIZER, STAFF)
export const createUser = async (req: Request, res: Response) => {
  try {
    const { name, email, mobile, password, role, city, gender, organizerId, subscription, isActive } = req.body;
    if (!name || !mobile || !password) {
      return res.status(400).json({ message: 'Name, mobile, and password are required' });
    }

    const assignedRole = role || 'ORGANIZER';
    if (!['ADMIN', 'ORGANIZER', 'STAFF'].includes(assignedRole)) {
      return res.status(400).json({ message: 'Invalid role specified' });
    }

    const orConditions: any[] = [{ mobile }];
    if (email) orConditions.push({ email });
    const existing = await User.findOne({ $or: orConditions });
    if (existing) return res.status(400).json({ message: 'A user with this email or mobile already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      name,
      email: email || undefined,
      mobile,
      password: hashedPassword,
      plainPassword: password,
      role: assignedRole,
      city: city || undefined,
      gender: gender || undefined,
      isActive: isActive !== undefined ? isActive : true,
      organizerId: assignedRole === 'STAFF' ? (organizerId || undefined) : undefined,
      subscription: assignedRole === 'ORGANIZER' ? (subscription || {
        plan: 'Starter',
        status: 'ACTIVE',
        startDate: new Date(),
        maxEvents: 10,
        maxStaff: 20
      }) : undefined
    });
    await user.save();

    // If email is provided, send credentials notification
    if (email) {
      try {
        const mailer = await getTransporter();
        const roleTitle = assignedRole === 'ADMIN' ? 'Super Admin' : assignedRole === 'ORGANIZER' ? 'Organizer' : 'Gate Validator Staff';
        await mailer.sendMail({
          from: '"Eventora Portal" <kurminfotech1@gmail.com>',
          to: email,
          subject: `🔐 Your Eventora Account Credentials (${roleTitle})`,
          html: `
            <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; background-color: #ffffff; border: 1px solid #eaeaea; border-radius: 16px;">
              <h2 style="color: #0d9488; margin-bottom: 5px;">Welcome to Eventora Portal</h2>
              <p style="color: #6b7280; font-size: 14px; margin-top: 0;">Your account has been provisioned as <strong>${roleTitle}</strong></p>
              <hr style="border: none; border-top: 1px solid #f3f4f6; margin: 20px 0;" />
              <p style="color: #374151; font-size: 16px;">Hello <strong>${name}</strong>,</p>
              <p style="color: #374151; font-size: 15px;">Your credentials have been provisioned by the platform administrator:</p>
              <div style="background-color: #f9fafb; padding: 20px; border-radius: 12px; margin: 25px 0; border: 1px solid #f3f4f6;">
                <p style="margin: 0 0 10px 0; color: #1f2937; font-size: 15px;"><strong>Role:</strong> ${assignedRole}</p>
                <p style="margin: 0 0 10px 0; color: #1f2937; font-size: 15px;"><strong>Login Email:</strong> ${email}</p>
                <p style="margin: 0 0 10px 0; color: #1f2937; font-size: 15px;"><strong>Mobile:</strong> ${mobile}</p>
                <p style="margin: 0; color: #1f2937; font-size: 15px;"><strong>Password:</strong> ${password}</p>
              </div>
            </div>
          `
        });
      } catch (mailErr) {
        console.warn('Failed to send user creation email:', mailErr);
      }
    }

    const userObj = user.toObject();
    delete (userObj as any).password;
    res.status(201).json({ message: `${assignedRole} user created successfully`, user: userObj });
  } catch (error) {
    console.error('Error in createUser:', error);
    res.status(500).json({ message: 'Error creating user' });
  }
};

// Get single User by ID
export const getUserById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).populate('organizerId', 'name email mobile').select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user' });
  }
};

// Update User details
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, email, mobile, password, role, city, gender, isActive, organizerId, subscription } = req.body;

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (mobile !== undefined) updateData.mobile = mobile;
    if (city !== undefined) updateData.city = city;
    if (gender !== undefined) updateData.gender = gender;
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);
    if (organizerId !== undefined) updateData.organizerId = organizerId;
    if (subscription !== undefined) updateData.subscription = subscription;
    if (role && ['ADMIN', 'ORGANIZER', 'STAFF'].includes(role)) {
      updateData.role = role;
    }

    if (password && password.trim() !== '') {
      updateData.password = await bcrypt.hash(password, 10);
      updateData.plainPassword = password;
    }

    const updatedUser = await User.findByIdAndUpdate(id, { $set: updateData }, { new: true })
      .populate('organizerId', 'name email mobile')
      .select('-password');
    if (!updatedUser) return res.status(404).json({ message: 'User not found' });

    res.json({ message: 'User updated successfully', user: updatedUser });
  } catch (error) {
    res.status(500).json({ message: 'Error updating user details' });
  }
};

// Admin: Toggle Organizer Account Active / Inactive Status
export const toggleOrganizerStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const organizer = await User.findById(id);
    if (!organizer) return res.status(404).json({ message: 'Organizer not found' });
    if (organizer.role !== 'ORGANIZER') {
      return res.status(400).json({ message: 'Target user is not an organizer' });
    }

    const newStatus = typeof isActive === 'boolean' ? isActive : !organizer.isActive;
    organizer.isActive = newStatus;
    await organizer.save();

    res.json({
      message: `Organizer account set to ${newStatus ? 'ACTIVE' : 'INACTIVE'} successfully. All associated staff members will immediately follow this state.`,
      organizer: {
        id: organizer._id,
        name: organizer.name,
        isActive: organizer.isActive,
        subscription: organizer.subscription
      }
    });
  } catch (error) {
    console.error('Error in toggleOrganizerStatus:', error);
    res.status(500).json({ message: 'Failed to update organizer active status' });
  }
};

// Admin: Manage & Control Organizer Subscription
export const updateOrganizerSubscription = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { plan, status, endDate, maxEvents, maxStaff, notes, isActive } = req.body;

    const organizer = await User.findById(id);
    if (!organizer) return res.status(404).json({ message: 'Organizer not found' });
    if (organizer.role !== 'ORGANIZER') {
      return res.status(400).json({ message: 'Target user is not an organizer' });
    }

    const sub = organizer.subscription || {
      plan: 'Starter',
      status: 'ACTIVE',
      startDate: new Date(),
      maxEvents: 10,
      maxStaff: 20
    };

    if (plan !== undefined) sub.plan = plan;
    if (status !== undefined) sub.status = status;
    if (endDate !== undefined) sub.endDate = endDate ? new Date(endDate) : undefined;
    if (maxEvents !== undefined) sub.maxEvents = Number(maxEvents);
    if (maxStaff !== undefined) sub.maxStaff = Number(maxStaff);
    if (notes !== undefined) sub.notes = notes;

    organizer.subscription = sub;
    if (typeof isActive === 'boolean') {
      organizer.isActive = isActive;
    }
    await organizer.save();

    res.json({
      message: 'Organizer subscription updated successfully',
      organizer: {
        id: organizer._id,
        name: organizer.name,
        isActive: organizer.isActive,
        subscription: organizer.subscription
      }
    });
  } catch (error) {
    console.error('Error in updateOrganizerSubscription:', error);
    res.status(500).json({ message: 'Failed to update organizer subscription' });
  }
};

// Delete User
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const currentUserId = (req as any).user?.id;
    if (currentUserId && currentUserId === id) {
      return res.status(400).json({ message: 'You cannot delete your own active account.' });
    }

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

    const { name, email, mobile, password, city, gender } = req.body;
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (mobile !== undefined) updateData.mobile = mobile;
    if (city !== undefined) updateData.city = city;
    if (gender !== undefined) updateData.gender = gender;

    if (password && password.trim() !== '') {
      updateData.password = await bcrypt.hash(password, 10);
      updateData.plainPassword = password;
    }

    const updatedUser = await User.findByIdAndUpdate(userId, { $set: updateData }, { new: true }).select('-password');
    if (!updatedUser) return res.status(404).json({ message: 'User not found' });

    res.json({ 
      message: 'Profile updated successfully', 
      user: updatedUser 
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating profile details' });
  }
};
