import { Router } from 'express';
import EventModel from '../models/Event';
import { registerForEvent, getRegistrationDetails, getMyRegistrations, sendOtpForRegistration } from '../controllers/RegistrationController';

import { validateTicket, resetTicketStatus, searchAttendees } from '../controllers/ValidationController';
import { login } from '../controllers/AuthController';
import { createOrganizer, createStaff, getUsersByRole, updateUser, deleteUser, getProfile, updateProfile, registerPublicOrganizer } from '../controllers/UserController';
import { getAdminStats, getOrganizerStats, getGlobalStats, getStaffScans } from '../controllers/StatsController';
import { createEvent, getOrganizerEvents, updateEvent, deleteEvent, getOrganizerRegistrations, rechargeWalletCoins, exportRegistrationsToCSV } from '../controllers/EventController';
import { submitContactForm } from '../controllers/ContactController';
import { createRazorpayOrder, createRazorpayTopupOrder } from '../controllers/PaymentController';
import { protect, authorize } from '../middleware/authMiddleware';
import multer from 'multer';
import path from 'path';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'banner-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

const router = Router();

// Auth Routes
router.post('/login', login);
router.post('/contact', submitContactForm);
router.get('/stats/global', getGlobalStats);

// User Management (Protected)
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/admin/organizers', protect, authorize('SUPER_ADMIN'), createOrganizer);
router.post('/organizer/staff', protect, authorize('ORGANIZER'), createStaff);
router.get('/users', protect, authorize('SUPER_ADMIN', 'ORGANIZER'), getUsersByRole);
router.put('/users/:id', protect, authorize('SUPER_ADMIN', 'ORGANIZER'), updateUser);
router.delete('/users/:id', protect, authorize('SUPER_ADMIN', 'ORGANIZER'), deleteUser);
router.get('/admin/stats', protect, authorize('SUPER_ADMIN'), getAdminStats);
router.get('/organizer/stats', protect, authorize('ORGANIZER'), getOrganizerStats);
router.get('/staff/scans', protect, getStaffScans);

// Registration Routes
router.post('/payments/razorpay/create-order', createRazorpayOrder);
router.post('/send-otp', sendOtpForRegistration);
router.post('/register', registerForEvent);
router.get('/registration/:id', getRegistrationDetails);
router.get('/my-registrations/:email', getMyRegistrations);

// Gate Validation Route
router.get('/validate/search', protect, authorize('ORGANIZER', 'STAFF', 'SUPER_ADMIN'), searchAttendees);
router.post('/validate', validateTicket);
router.post('/validate/reset', resetTicketStatus);

// Event Management
router.get('/organizer/registrations/export', protect, authorize('ORGANIZER'), exportRegistrationsToCSV);
router.get('/events', async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 9;
    const skip = (page - 1) * limit;
    const search = (req.query.search as string) || '';

    const query: any = { isPublished: true };
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { venue: { $regex: search, $options: 'i' } }
      ];
    }

    const totalCount = await EventModel.countDocuments(query);
    const events = await EventModel.find(query)
      .populate('organizerId', 'name')
      .sort({ dateTime: 1 })
      .skip(skip)
      .limit(limit);

    res.json({
      events,
      totalPages: Math.ceil(totalCount / limit),
      currentPage: page,
      totalCount
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching events' });
  }
});

router.get('/events/:id', async (req, res) => {
  try {
    const event = await EventModel.findById(req.params.id).populate('organizerId', 'name');
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching event' });
  }
});

router.post('/organizer/register', registerPublicOrganizer);
router.post('/organizer/events', protect, authorize('ORGANIZER'), createEvent);
router.get('/organizer/my-events', protect, authorize('ORGANIZER'), getOrganizerEvents);
router.put('/organizer/events/:id', protect, authorize('ORGANIZER'), updateEvent);
router.delete('/organizer/events/:id', protect, authorize('ORGANIZER'), deleteEvent);
router.get('/organizer/registrations', protect, authorize('ORGANIZER'), getOrganizerRegistrations);
router.post('/payments/razorpay/create-topup-order', protect, authorize('ORGANIZER'), createRazorpayTopupOrder);
router.post('/organizer/wallet/recharge', protect, authorize('ORGANIZER'), rechargeWalletCoins);

// Image Upload Endpoint
router.post('/upload', upload.single('banner'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No image file provided' });
  }
  const fileUrl = `http://localhost:5000/uploads/${req.file.filename}`;
  res.json({ url: fileUrl });
});

export default router;
