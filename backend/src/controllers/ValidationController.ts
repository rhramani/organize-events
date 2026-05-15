import { Request, Response } from 'express';
import Registration from '../models/Registration';
import ScanLog from '../models/ScanLog';
import User from '../models/User';
import { verifyToken } from '../utils/auth';

export const validateTicket = async (req: Request, res: Response) => {
  try {
    const { qrToken, registrationId, staffId, gateName } = req.body;
    const tokenOrId = qrToken || registrationId;

    if (!tokenOrId) {
      return res.status(400).json({ message: 'QR Token or Registration ID is required' });
    }

    let regId = '';
    let evtId = '';

    const decoded: any = verifyToken(tokenOrId);
    if (decoded && decoded.registrationId) {
      regId = decoded.registrationId;
      evtId = decoded.eventId;
    } else {
      // If it's a plain string like REG-XXXXXX instead of a signed JWT
      regId = tokenOrId;
    }

    const query: any = { 
      $or: [
        { qrToken: tokenOrId },
        { registrationId: regId || tokenOrId }
      ]
    };

    const registration = await Registration.findOne(query)
      .populate('userId')
      .populate('eventId');

    if (!registration) {
      return res.status(404).json({ status: 'INVALID', message: 'Ticket not found or Invalid QR Code' });
    }

    const attendeeName = (registration.userId as any)?.name || 'Attendee';
    const eventTitle = (registration.eventId as any)?.title || 'Event Pass';

    // Ensure staffId is a valid ObjectId to fulfill Mongoose schema requirements
    let staffIdToUse = staffId;
    if (!staffIdToUse) {
      staffIdToUse = (registration.userId as any)?._id || registration.userId;
    }
    if (!staffIdToUse) {
      const fallbackUser = await User.findOne();
      if (fallbackUser) staffIdToUse = fallbackUser._id;
    }

    if (registration.hasEntered) {
      try {
        const log = new ScanLog({
          registrationId: registration._id,
          staffId: staffIdToUse,
          status: 'ALREADY_USED',
          gateName,
          deviceInfo: req.headers['user-agent']
        });
        await log.save();
      } catch (logErr) {
        console.warn('Non-critical error saving duplicate scan log:', logErr);
      }

      return res.status(400).json({
        status: 'ALREADY_USED',
        message: 'Ticket already used',
        attendeeName,
        entryTime: registration.entryTimestamp,
        tokenOrId
      });
    }

    // Success
    registration.hasEntered = true;
    registration.entryTimestamp = new Date();
    await registration.save();

    try {
      const log = new ScanLog({
        registrationId: registration._id,
        staffId: staffIdToUse,
        status: 'SUCCESS',
        gateName,
        deviceInfo: req.headers['user-agent']
      });
      await log.save();
    } catch (logErr) {
      console.warn('Non-critical error saving success scan log:', logErr);
    }

    res.json({
      status: 'SUCCESS',
      message: 'Entry Allowed',
      attendeeName,
      eventName: eventTitle,
      ticketType: registration.ticketType || 'GENERAL',
      registration: {
        userName: attendeeName,
        ticketType: registration.ticketType || 'GENERAL',
        registrationId: registration.registrationId
      }
    });

  } catch (error: any) {
    console.error('Validation Error:', error);
    res.status(500).json({ message: 'Internal error', error: error?.message });
  }
};

export const resetTicketStatus = async (req: Request, res: Response) => {
  try {
    const { tokenOrId } = req.body;
    if (!tokenOrId) {
      return res.status(400).json({ message: 'Token or ID required' });
    }

    let regId = '';
    const decoded: any = verifyToken(tokenOrId);
    if (decoded && decoded.registrationId) {
      regId = decoded.registrationId;
    } else {
      regId = tokenOrId;
    }

    const query: any = { 
      $or: [
        { qrToken: tokenOrId },
        { registrationId: regId || tokenOrId }
      ]
    };

    const registration = await Registration.findOne(query);
    if (!registration) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    registration.hasEntered = false;
    await registration.save();

    res.json({ success: true, message: 'Pass entry status has been reset successfully for demo testing!' });
  } catch (error: any) {
    res.status(500).json({ message: 'Internal error during reset' });
  }
};

export const searchAttendees = async (req: Request, res: Response) => {
  try {
    const { query } = req.query;
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ message: 'Search query is required' });
    }

    // Find users matching name or email
    const users = await User.find({
      $or: [
        { name: new RegExp(query, 'i') },
        { email: new RegExp(query, 'i') },
        { mobile: new RegExp(query, 'i') }
      ]
    }, '_id');

    const userIds = users.map(u => u._id);

    // Find registrations for these users or matching registrationId directly
    const registrations = await Registration.find({
      $or: [
        { userId: { $in: userIds } },
        { registrationId: new RegExp(query, 'i') }
      ]
    })
    .populate('userId', 'name email mobile')
    .populate('eventId', 'title dateTime venue')
    .sort({ createdAt: -1 });

    res.json(registrations);
  } catch (error) {
    console.error('Search Attendees Error:', error);
    res.status(500).json({ message: 'Error searching for attendees' });
  }
};
