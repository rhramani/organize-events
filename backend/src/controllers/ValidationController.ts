import { Request, Response } from 'express';
import Registration from '../models/Registration';
import ScanLog from '../models/ScanLog';
import User from '../models/User';
import EventModel from '../models/Event';
import { verifyToken } from '../utils/auth';

export const validateTicket = async (req: Request, res: Response) => {
  try {
    const { qrToken, registrationId, gateName } = req.body;
    const tokenOrId = qrToken || registrationId;

    if (!tokenOrId) {
      return res.status(400).json({ message: 'QR Token or Registration ID is required' });
    }

    // 1. Identify Scanner (Staff / Organizer / Admin)
    const scanner = (req as any).user;
    if (!scanner) {
      return res.status(401).json({ message: 'Authentication required to validate tickets' });
    }

    if (scanner.isActive === false) {
      return res.status(403).json({ 
        status: 'DENIED', 
        message: 'Your account has been deactivated. Validation permissions revoked.' 
      });
    }

    // If STAFF, verify parent organizer is active
    let staffOrganizerId = '';
    if (scanner.role === 'STAFF') {
      if (!scanner.organizerId) {
        return res.status(403).json({ 
          status: 'DENIED', 
          message: 'Staff account is not linked to any organizer.' 
        });
      }
      staffOrganizerId = String(scanner.organizerId._id || scanner.organizerId);

      const parentOrg = await User.findById(staffOrganizerId);
      if (!parentOrg || parentOrg.isActive === false) {
        return res.status(403).json({
          status: 'DENIED',
          message: 'Your organization account is inactive. Ticket validation is temporarily disabled.'
        });
      }
      if (parentOrg.subscription?.status && parentOrg.subscription.status !== 'ACTIVE') {
        return res.status(403).json({
          status: 'DENIED',
          message: 'Your organization subscription is inactive. Ticket validation is disabled.'
        });
      }
    } else if (scanner.role === 'ORGANIZER') {
      staffOrganizerId = String(scanner._id || scanner.id);
      if (scanner.subscription?.status && scanner.subscription.status !== 'ACTIVE') {
        return res.status(403).json({
          status: 'DENIED',
          message: 'Your organization subscription is inactive. Ticket validation is disabled.'
        });
      }
    }

    // 2. Decode Token and Find Ticket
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

    const registration = await Registration.findOne(query)
      .populate('userId')
      .populate('eventId');

    if (!registration) {
      try {
        const invalidLog = new ScanLog({
          staffId: scanner._id,
          scannedByName: scanner.name || 'Gate Validator',
          status: 'INVALID',
          gateName: gateName || 'Main Gate',
          ticketIdentifier: tokenOrId,
          deviceInfo: req.headers['user-agent'],
          notes: 'Ticket not found or invalid QR token'
        });
        await invalidLog.save();
      } catch (e) {
        console.warn('Error saving invalid scan log:', e);
      }

      return res.status(404).json({ status: 'INVALID', message: 'Ticket not found or Invalid QR Code' });
    }

    const attendeeName = (registration.userId as any)?.name || 'Attendee';
    const event = registration.eventId as any;
    const eventTitle = event?.title || 'Event Pass';
    const eventOrgId = String(event?.organizerId?._id || event?.organizerId || '');

    // 3. Strict Organizer Isolation Enforcement
    // A staff member or organizer of Org A must not validate tickets for Org B
    if (scanner.role === 'STAFF' || scanner.role === 'ORGANIZER') {
      if (eventOrgId && staffOrganizerId && eventOrgId !== staffOrganizerId) {
        try {
          const deniedLog = new ScanLog({
            registrationId: registration._id,
            staffId: scanner._id,
            scannedByName: scanner.name || 'Gate Validator',
            organizerId: eventOrgId,
            eventId: event?._id,
            ticketIdentifier: registration.registrationId,
            attendeeName,
            status: 'DENIED',
            gateName: gateName || 'Main Gate',
            deviceInfo: req.headers['user-agent'],
            notes: `Cross-organizer mismatch: Staff belongs to org ${staffOrganizerId}, but event belongs to org ${eventOrgId}`
          });
          await deniedLog.save();
        } catch (logErr) {
          console.warn('Error saving denied scan log:', logErr);
        }

        return res.status(403).json({
          status: 'DENIED',
          message: 'Access Denied: This ticket belongs to an event hosted by another organization. You are not authorized to validate this ticket.',
          attendeeName,
          eventName: eventTitle,
          tokenOrId
        });
      }
    }

    // 4. Check If Already Used
    if (registration.hasEntered) {
      try {
        const log = new ScanLog({
          registrationId: registration._id,
          staffId: scanner._id,
          scannedByName: scanner.name || 'Gate Validator',
          organizerId: eventOrgId || undefined,
          eventId: event?._id,
          ticketIdentifier: registration.registrationId,
          attendeeName,
          status: 'ALREADY_USED',
          gateName: gateName || 'Main Gate',
          deviceInfo: req.headers['user-agent'],
          notes: registration.entryTimestamp ? `Already scanned previously on ${new Date(registration.entryTimestamp).toLocaleString()}` : 'Already scanned previously'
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

    // 5. Successful Entry Validation
    registration.hasEntered = true;
    registration.entryTimestamp = new Date();
    await registration.save();

    try {
      const log = new ScanLog({
        registrationId: registration._id,
        staffId: scanner._id,
        scannedByName: scanner.name || 'Gate Validator',
        organizerId: eventOrgId || undefined,
        eventId: event?._id,
        ticketIdentifier: registration.registrationId,
        attendeeName,
        status: 'SUCCESS',
        gateName: gateName || 'Main Gate',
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
      },
      scannedBy: scanner.name
    });

  } catch (error: any) {
    console.error('Validation Error:', error);
    res.status(500).json({ message: 'Internal error', error: error?.message });
  }
};

export const resetTicketStatus = async (req: Request, res: Response) => {
  try {
    const { tokenOrId } = req.body;
    const scanner = (req as any).user;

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

    const registration = await Registration.findOne(query).populate('eventId');
    if (!registration) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Verify Organizer Isolation if not admin
    if (scanner && scanner.role !== 'ADMIN') {
      const event = registration.eventId as any;
      const eventOrgId = String(event?.organizerId?._id || event?.organizerId || '');
      const userOrgId = scanner.role === 'STAFF' ? String(scanner.organizerId) : String(scanner._id);
      if (eventOrgId && userOrgId && eventOrgId !== userOrgId) {
        return res.status(403).json({ message: 'Unauthorized to reset ticket for another organization' });
      }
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
    const user = (req as any).user;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({ message: 'Search query is required' });
    }

    // Determine Organizer Scope Isolation
    let organizerEventIds: any[] | null = null;
    if (user && user.role === 'ORGANIZER') {
      const events = await EventModel.find({ organizerId: user._id }, '_id');
      organizerEventIds = events.map(e => e._id);
    } else if (user && user.role === 'STAFF') {
      if (!user.organizerId) {
        return res.json([]);
      }
      const events = await EventModel.find({ organizerId: user.organizerId }, '_id');
      organizerEventIds = events.map(e => e._id);
    }

    // Find users matching name, email, or mobile
    const matchedUsers = await User.find({
      $or: [
        { name: new RegExp(query, 'i') },
        { email: new RegExp(query, 'i') },
        { mobile: new RegExp(query, 'i') }
      ]
    }, '_id');

    const matchedUserIds = matchedUsers.map(u => u._id);

    const regFilter: any = {
      $or: [
        { userId: { $in: matchedUserIds } },
        { registrationId: new RegExp(query, 'i') }
      ]
    };

    // If organizer or staff, enforce organizerEventIds filter
    if (organizerEventIds !== null) {
      regFilter.eventId = { $in: organizerEventIds };
    }

    const registrations = await Registration.find(regFilter)
      .populate('userId', 'name email mobile')
      .populate('eventId', 'title dateTime venue organizerId')
      .sort({ createdAt: -1 });

    res.json(registrations);
  } catch (error) {
    console.error('Search Attendees Error:', error);
    res.status(500).json({ message: 'Error searching for attendees' });
  }
};

