import { Request, Response } from 'express';
import User from '../models/User';
import EventModel from '../models/Event';
import Registration from '../models/Registration';
import ScanLog from '../models/ScanLog';

export const getAdminStats = async (req: Request, res: Response) => {
  try {
    const totalOrganizers = await User.countDocuments({ role: 'ORGANIZER' });
    const pendingOrganizers = await User.countDocuments({ role: 'ORGANIZER', status: 'PENDING' });
    const activeEvents = await EventModel.countDocuments({ isPublished: true });
    const totalRegistrations = await Registration.countDocuments({ status: 'CONFIRMED' });
    const attendedRegistrations = await Registration.countDocuments({ hasEntered: true });
    
    const validationRate = totalRegistrations > 0 
      ? Math.round((attendedRegistrations / totalRegistrations) * 100) 
      : 0;

    // Last 7 days registration trends for chart
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const trends = await Registration.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo }, status: 'CONFIRMED' } },
      {
        $group: {
          _id: { $dateToString: { format: "%H:00", date: "$createdAt" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Format trends for frontend (Recharts)
    const chartData = trends.map(t => ({
      name: t._id,
      value: t.count
    }));

    res.json({
      totalOrganizers,
      pendingOrganizers,
      activeEvents,
      totalRegistrations,
      validationRate: `${validationRate}%`,
      trends: chartData
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ message: 'Error fetching admin stats' });
  }
};

export const getOrganizerStats = async (req: Request, res: Response) => {
  try {
    const organizerId = (req as any).user?.id || (req as any).user?._id;
    const events = await EventModel.find({ organizerId });
    const eventIds = events.map(e => e._id);

    const activeEvents = events.filter(e => e.isPublished).length;
    const totalRegistrations = await Registration.countDocuments({ eventId: { $in: eventIds }, status: 'CONFIRMED' });
    const attendedRegistrations = await Registration.countDocuments({ eventId: { $in: eventIds }, hasEntered: true });
    
    const validationRate = totalRegistrations > 0 
      ? Math.round((attendedRegistrations / totalRegistrations) * 100) 
      : 0;

    // Scan activity for reports
    const recentScans = await Registration.find({ eventId: { $in: eventIds }, hasEntered: true })
      .sort({ entryTimestamp: -1 })
      .limit(10)
      .populate('userId', 'name')
      .populate('eventId', 'title');

    res.json({
      activeEvents,
      totalRegistrations,
      validationRate: `${validationRate}%`,
      recentScans: recentScans.map(s => ({
        user: (s.userId as any)?.name || 'Unknown',
        event: (s.eventId as any)?.title || 'Unknown Event',
        time: s.entryTimestamp,
        id: s.registrationId
      }))
    });
  } catch (error) {
    console.error('Organizer stats error:', error);
    res.status(500).json({ message: 'Error fetching organizer stats' });
  }
};

export const getGlobalStats = async (req: Request, res: Response) => {
  try {
    const totalEvents = await EventModel.countDocuments({ isPublished: true });
    const totalUsers = await User.countDocuments();
    const totalRegistrations = await Registration.countDocuments({ status: 'CONFIRMED' });
    
    // Check-ins today
    const startOfToday = new Date();
    startOfToday.setHours(0,0,0,0);
    const entrancesToday = await Registration.countDocuments({ 
      hasEntered: true, 
      entryTimestamp: { $gte: startOfToday } 
    });

    res.json({
      totalEvents,
      totalUsers,
      totalRegistrations,
      entrancesToday,
      sponsors: [],
      features: [
        { title: "Smart Gate Tracking", desc: "Monitor entry flow across multiple entrances in real-time with zero latency." },
        { title: "Secure Passports", desc: "Signed JWT-based QR codes prevent fraud and duplicate entries effortlessly." },
        { title: "Dynamic Branding", desc: "Customizable interfaces that adapt to your event's unique visual identity." }
      ],
      hero: {
        badge: "Next Generation Event Management",
        title: "Simplify Your Event Experience",
        description: "The all-in-one platform for registration, secure QR ticketing, and real-time gate validation. Built for scale, designed for excellence."
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching global stats' });
  }
};

export const getStaffScans = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { organizerId, eventId, status, limit = 100 } = req.query;

    const query: any = {};

    // Strict Isolation by Role
    if (user.role === 'STAFF') {
      if (user.organizerId) {
        query.organizerId = user.organizerId;
      } else {
        query.staffId = user._id;
      }
    } else if (user.role === 'ORGANIZER') {
      query.organizerId = user._id || user.id;
    } else if (user.role === 'ADMIN') {
      if (organizerId && organizerId !== 'ALL') {
        query.organizerId = organizerId;
      }
    }

    if (eventId && eventId !== 'ALL') {
      query.eventId = eventId;
    }

    if (status && status !== 'ALL') {
      query.status = status;
    }

    const scans = await ScanLog.find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .populate('staffId', 'name email role')
      .populate('organizerId', 'name email')
      .populate('eventId', 'title venue location')
      .populate({
        path: 'registrationId',
        populate: [
          { path: 'userId', select: 'name email mobile' },
          { path: 'eventId', select: 'title' }
        ]
      });

    const formatted = scans.map(s => {
      const reg = s.registrationId as any;
      const staff = s.staffId as any;
      const org = s.organizerId as any;
      const evt = s.eventId as any;

      const userName = s.attendeeName || reg?.userId?.name || 'Guest Attendee';
      const eventTitle = evt?.title || reg?.eventId?.title || 'Event Pass';
      const ticketId = s.ticketIdentifier || reg?.registrationId || '—';
      const ticketType = reg?.ticketType || 'General Pass';
      const staffName = s.scannedByName || staff?.name || 'Gate Validator';
      const staffEmail = staff?.email || '';
      const organizerName = org?.name || 'Organizer';

      let statusLabel = 'Denied';
      if (s.status === 'SUCCESS') statusLabel = 'Success';
      else if (s.status === 'ALREADY_USED') statusLabel = 'Already Used';
      else if (s.status === 'INVALID') statusLabel = 'Invalid Pass';

      return {
        _id: s._id,
        id: ticketId,
        ticket: ticketType,
        time: s.createdAt,
        status: statusLabel,
        rawStatus: s.status,
        user: userName,
        userEmail: reg?.userId?.email || '',
        userMobile: reg?.userId?.mobile || '',
        event: eventTitle,
        scannedBy: staffName,
        scannedByName: staffName,
        scannedByEmail: staffEmail,
        organizer: organizerName,
        organizerName: organizerName,
        gateName: s.gateName || 'Main Gate',
        notes: s.notes
      };
    });

    res.json(formatted);
  } catch (error) {
    console.error('Staff scans error:', error);
    res.status(500).json({ message: 'Error fetching staff scans' });
  }
};

