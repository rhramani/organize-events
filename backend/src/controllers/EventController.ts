import { Request, Response } from 'express';
import EventModel from '../models/Event';
import Registration from '../models/Registration';
import User from '../models/User';

// Helper to parse time strings like "19:00" or "07:00 PM" into minutes from midnight
function parseTimeString(timeStr?: string): number | null {
  if (!timeStr || typeof timeStr !== 'string') return null;
  const trimmed = timeStr.trim();
  const match = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return null;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const modifier = match[3]?.toUpperCase();
  if (modifier === 'PM' && hours < 12) hours += 12;
  if (modifier === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

export const createEvent = async (req: Request, res: Response) => {
  try {
    const {
      title,
      category,
      description,
      bannerUrl,
      venue,
      address,
      city,
      state,
      pincode,
      mapLocation,
      startDate,
      startTime,
      endTime,
      dateTime,
      capacity,
      isFree,
      isPaid,
      paymentMethod,
      publishingStatus,
      scheduledPublishTime,
      tickets,
      passUserLimit,
      organizerName,
      organizerContact,
      organizerEmail,
      website,
      socialMedia,
      gallery,
      ageRestriction,
      parkingInfo,
      accessibilityInfo,
      foodBeverageInfo,
      specialInstructions,
      termsAndConditions,
      cancellationPolicy,
      refundPolicy
    } = req.body;

    // 1. Validate required basic fields
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Event title is required.' });
    }

    if (!description || !description.trim()) {
      return res.status(400).json({ message: 'Event description is required.' });
    }

    if (!venue || !venue.trim()) {
      return res.status(400).json({ message: 'Venue name is required.' });
    }

    // 2. Capacity validation
    const numCapacity = Number(capacity);
    if (!capacity || isNaN(numCapacity) || numCapacity <= 0) {
      return res.status(400).json({ message: 'Event capacity must be greater than 0.' });
    }

    // 3. Date and Time resolution & validation
    let resolvedDateTime: Date;
    if (startDate) {
      // Support YYYY-MM-DD or DD/MM/YYYY
      let datePart = startDate.trim();
      if (datePart.includes('/')) {
        const parts = datePart.split('/');
        if (parts.length === 3) {
          // Check if format is DD/MM/YYYY
          if (parts[2].length === 4) {
            datePart = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
          }
        }
      }
      const startMins = parseTimeString(startTime);
      const hours = startMins !== null ? Math.floor(startMins / 60) : 10;
      const mins = startMins !== null ? startMins % 60 : 0;
      resolvedDateTime = new Date(`${datePart}T${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:00`);
      if (isNaN(resolvedDateTime.getTime())) {
        resolvedDateTime = dateTime ? new Date(dateTime) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      }
    } else if (dateTime) {
      resolvedDateTime = new Date(dateTime);
    } else {
      resolvedDateTime = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    }

    // Validate end time must be after start time
    if (startTime && endTime) {
      const sMins = parseTimeString(startTime);
      const eMins = parseTimeString(endTime);
      if (sMins !== null && eMins !== null && eMins <= sMins) {
        return res.status(400).json({ message: 'End time must be after start time.' });
      }
    }

    // 4. Payment & Entry Type Resolution
    let resolvedIsPaid: boolean;
    if (typeof isPaid === 'boolean') {
      resolvedIsPaid = isPaid;
    } else if (typeof isFree === 'boolean') {
      resolvedIsPaid = !isFree;
    } else {
      resolvedIsPaid = false;
    }

    const resolvedPaymentMethod =
      resolvedIsPaid &&
      (paymentMethod === 'offline' || paymentMethod === 'online' || paymentMethod === 'both')
        ? paymentMethod
        : resolvedIsPaid
          ? 'online'
          : undefined;

    const resolvedIsFree = !resolvedIsPaid;

    // 5. Ticket Validation
    const rawTickets = Array.isArray(tickets) ? tickets : [];
    const safeTickets = rawTickets.map((t: any) => {
      const priceVal = resolvedIsPaid ? Number(t.price || 0) : 0;
      const limitVal = Number(t.limit ?? t.capacity ?? numCapacity);
      return {
        category: (t.category || t.name || 'General Admission').trim(),
        price: isNaN(priceVal) ? 0 : priceVal,
        limit: isNaN(limitVal) ? 0 : limitVal,
        sold: Number(t.sold || 0),
        maxPerUser: Number(t.maxPerUser || t.maxTicketsPerUser || 1),
        saleStart: t.saleStart ? new Date(t.saleStart) : undefined,
        saleEnd: t.saleEnd ? new Date(t.saleEnd) : undefined,
        description: t.description || '',
        isActive: t.isActive !== false && t.status !== 'inactive'
      };
    });

    if (safeTickets.length === 0) {
      safeTickets.push({
        category: resolvedIsPaid ? 'General Admission' : 'General Entry',
        price: 0,
        limit: numCapacity,
        sold: 0,
        maxPerUser: 1,
        saleStart: undefined,
        saleEnd: undefined,
        description: '',
        isActive: true
      });
    }

    // Strict validation: ticket price for paid events
    if (resolvedIsPaid) {
      for (const t of safeTickets) {
        if (t.price === undefined || t.price === null || isNaN(t.price) || t.price < 0) {
          return res.status(400).json({ message: 'Ticket price is required for paid events.' });
        }
      }
    }

    // Strict validation: sum of ticket limits must NOT exceed total event capacity
    const allocatedTicketCapacity = safeTickets.reduce((sum, t) => sum + Number(t.limit || 0), 0);
    if (allocatedTicketCapacity > numCapacity) {
      return res.status(400).json({ message: 'Ticket capacity cannot exceed the total event capacity.' });
    }

    // 6. Publishing status resolution
    const resolvedPubStatus = publishingStatus || (req.body.isPublished === false ? 'draft' : 'published');
    let isPublished = false;
    let resolvedScheduledTime: Date | undefined;

    if (resolvedPubStatus === 'published') {
      isPublished = true;
    } else if (resolvedPubStatus === 'scheduled') {
      if (!scheduledPublishTime) {
        return res.status(400).json({ message: 'Invalid publish date.' });
      }
      resolvedScheduledTime = new Date(scheduledPublishTime);
      if (isNaN(resolvedScheduledTime.getTime())) {
        return res.status(400).json({ message: 'Invalid publish date.' });
      }
      isPublished = false;
    } else {
      // draft
      isPublished = false;
    }

    // 7. Organizer & Subscription verification
    let organizerId = (req as any).user?.id || (req as any).user?._id;
    if (!organizerId) {
      const defaultOrg = await User.findOne({ role: 'ORGANIZER' });
      organizerId = defaultOrg?._id;
    }
    if (!organizerId) {
      throw new Error('No compatible organizer profile ID found in authorization or database context.');
    }

    const organizerUser = await User.findById(organizerId);
    if (!organizerUser) {
      return res.status(404).json({ message: 'Organizer profile not found.' });
    }

    if (organizerUser.isActive === false) {
      return res.status(403).json({
        message: 'Your organizer account is inactive. Please contact the administrator.'
      });
    }

    if (organizerUser.subscription?.status && organizerUser.subscription.status !== 'ACTIVE') {
      return res.status(403).json({
        message: 'Your organizer subscription is not active. Please renew your subscription to create new events.'
      });
    }

    if (organizerUser.subscription?.endDate && new Date(organizerUser.subscription.endDate) < new Date()) {
      return res.status(403).json({
        message: 'Your organizer subscription has expired. Please contact the administrator to renew.'
      });
    }

    // Check Max Events limit for plan
    const maxEvents = organizerUser.subscription?.maxEvents ?? 10;
    const existingEventsCount = await EventModel.countDocuments({ organizerId });
    if (existingEventsCount >= maxEvents) {
      return res.status(400).json({
        message: `You have reached the event creation limit (${maxEvents} events maximum) for your ${organizerUser.subscription?.plan || 'Starter'} plan. Please upgrade your subscription.`
      });
    }

    const safePassUserLimit = Math.max(1, Number(passUserLimit || 1));

    const event = new EventModel({
      title: title.trim(),
      category: category || 'Other',
      description: description.trim(),
      bannerUrl: bannerUrl || '',
      venue: venue.trim(),
      address: address || '',
      city: city || '',
      state: state || '',
      pincode: pincode || '',
      mapLocation: mapLocation || '',
      location: [venue, city, state].filter(Boolean).join(', '),
      startDate: startDate || '',
      startTime: startTime || '',
      endTime: endTime || '',
      dateTime: resolvedDateTime,
      capacity: numCapacity,
      isFree: resolvedIsFree,
      isPaid: resolvedIsPaid,
      paymentMethod: resolvedPaymentMethod,
      publishingStatus: resolvedPubStatus,
      scheduledPublishTime: resolvedScheduledTime,
      isPublished,
      organizerId,
      organizerName: organizerName || organizerUser.name || '',
      organizerContact: organizerContact || organizerUser.mobile || '',
      organizerEmail: organizerEmail || organizerUser.email || '',
      website: website || '',
      socialMedia: socialMedia || '',
      gallery: Array.isArray(gallery) ? gallery : [],
      ageRestriction: ageRestriction || '',
      parkingInfo: parkingInfo || '',
      accessibilityInfo: accessibilityInfo || '',
      foodBeverageInfo: foodBeverageInfo || '',
      specialInstructions: specialInstructions || '',
      termsAndConditions: termsAndConditions || '',
      cancellationPolicy: cancellationPolicy || '',
      refundPolicy: refundPolicy || '',
      passUserLimit: safePassUserLimit,
      tickets: safeTickets,
      registrationStart: new Date(),
      registrationEnd: new Date(resolvedDateTime.getTime() + 30 * 24 * 60 * 60 * 1000)
    });

    await event.save();

    res.status(201).json({
      message: 'Event created successfully',
      event
    });
  } catch (error: any) {
    console.error('Create Event Error Stack:', error);
    res.status(500).json({
      message: error.message || 'Error creating event',
      errorDetails: error
    });
  }
};

export const getOrganizerEvents = async (req: Request, res: Response) => {
  try {
    let organizerId = (req as any).user?.id || (req as any).user?._id;
    if (!organizerId) {
      const defaultOrg = await User.findOne({ role: 'ORGANIZER' });
      organizerId = defaultOrg?._id;
    }
    const events = await EventModel.find({ organizerId }).sort({ createdAt: -1 });

    // Enrich each event with total registration counts and exact category-wise ticket distribution from the DB
    const enrichedEvents = await Promise.all(events.map(async (event) => {
      const eventObj = event.toObject();
      const totalRegistered = await Registration.countDocuments({ eventId: event._id, status: 'CONFIRMED' });

      // Get category-wise breakdown directly from DB Registration table
      const categoryBreakdown = await Registration.aggregate([
        { $match: { eventId: event._id, status: 'CONFIRMED' } },
        { $group: { _id: '$ticketType', count: { $sum: 1 } } }
      ]);

      const categoryCounts: { [key: string]: number } = {};
      categoryBreakdown.forEach(item => {
        categoryCounts[item._id] = item.count;
      });

      // Map over event.tickets to ensure the category sold numbers match perfectly
      const enrichedTickets = (eventObj.tickets || []).map((t: any) => ({
        ...t,
        sold: categoryCounts[t.category] || t.sold || 0
      }));

      return {
        ...eventObj,
        totalRegistered,
        ticketsBreakdown: enrichedTickets
      };
    }));

    res.json(enrichedEvents);
  } catch (error) {
    console.error('Enriched events error:', error);
    res.status(500).json({ message: 'Error fetching organizer events' });
  }
};

export const updateEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    let organizerId = (req as any).user?.id || (req as any).user?._id;
    if (!organizerId) {
      const defaultOrg = await User.findOne({ role: 'ORGANIZER' });
      organizerId = defaultOrg?._id;
    }

    // Verify Organizer Active Status & Subscription
    const organizerUser = await User.findById(organizerId);
    if (!organizerUser || organizerUser.isActive === false) {
      return res.status(403).json({
        message: 'Your organizer account is inactive. Please contact the administrator.'
      });
    }
    if (organizerUser.subscription?.status && organizerUser.subscription.status !== 'ACTIVE') {
      return res.status(403).json({
        message: 'Your subscription is not active. Updates to events are currently locked.'
      });
    }

    const existingEvent = await EventModel.findOne({ _id: id, organizerId });
    if (!existingEvent) {
      return res.status(404).json({ message: 'Event not found or unauthorized' });
    }

    const body = { ...req.body };
    delete body.totalRegistered;
    delete body.ticketsBreakdown;

    // Protect existing registrations against dangerous edits
    const confirmedCount = await Registration.countDocuments({ eventId: id, status: 'CONFIRMED' });
    if (body.capacity && Number(body.capacity) < confirmedCount) {
      return res.status(400).json({
        message: `Event capacity cannot be reduced below the number of confirmed registrations (${confirmedCount}).`
      });
    }

    // Ticket capacity validation
    const targetCapacity = Number(body.capacity ?? existingEvent.capacity);
    const targetTickets = body.tickets || existingEvent.tickets || [];
    const totalTicketAllocation = targetTickets.reduce((acc: number, t: any) => acc + Number(t.limit || 0), 0);
    if (totalTicketAllocation > targetCapacity) {
      return res.status(400).json({
        message: 'Ticket capacity cannot exceed the total event capacity.'
      });
    }

    if (body.passUserLimit) {
      body.passUserLimit = Math.max(1, Number(body.passUserLimit));
    }

    // Date/Time resolution if provided
    if (body.startDate && body.startTime) {
      let datePart = body.startDate.trim();
      if (datePart.includes('/')) {
        const parts = datePart.split('/');
        if (parts.length === 3 && parts[2].length === 4) {
          datePart = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
        }
      }
      const startMins = parseTimeString(body.startTime);
      const hours = startMins !== null ? Math.floor(startMins / 60) : 10;
      const mins = startMins !== null ? startMins % 60 : 0;
      const dt = new Date(`${datePart}T${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:00`);
      if (!isNaN(dt.getTime())) {
        body.dateTime = dt;
      }
    }

    if (body.startTime && body.endTime) {
      const sMins = parseTimeString(body.startTime);
      const eMins = parseTimeString(body.endTime);
      if (sMins !== null && eMins !== null && eMins <= sMins) {
        return res.status(400).json({ message: 'End time must be after start time.' });
      }
    }

    const { isPaid, isFree, paymentMethod, publishingStatus } = body;
    let resolvedIsPaid: boolean | undefined;
    if (typeof isPaid === 'boolean') {
      resolvedIsPaid = isPaid;
    } else if (typeof isFree === 'boolean') {
      resolvedIsPaid = !isFree;
    }
    if (resolvedIsPaid !== undefined) {
      body.isPaid = resolvedIsPaid;
      body.isFree = !resolvedIsPaid;
      body.paymentMethod =
        resolvedIsPaid &&
        (paymentMethod === 'offline' || paymentMethod === 'online' || paymentMethod === 'both')
          ? paymentMethod
          : resolvedIsPaid
            ? 'online'
            : undefined;
    }

    if (publishingStatus) {
      if (publishingStatus === 'published') {
        body.isPublished = true;
      } else if (publishingStatus === 'draft') {
        body.isPublished = false;
      } else if (publishingStatus === 'scheduled') {
        body.isPublished = false;
      }
    }

    const updatedEvent = await EventModel.findOneAndUpdate(
      { _id: id, organizerId },
      { $set: body },
      { new: true }
    );

    res.json({ message: 'Event updated successfully', event: updatedEvent });
  } catch (error: any) {
    console.error('Update event error:', error);
    res.status(500).json({ message: 'Error updating event', errorDetails: error });
  }
};

export const deleteEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    let organizerId = (req as any).user?.id || (req as any).user?._id;
    if (!organizerId) {
      const defaultOrg = await User.findOne({ role: 'ORGANIZER' });
      organizerId = defaultOrg?._id;
    }

    // Verify Organizer Active Status
    const organizerUser = await User.findById(organizerId);
    if (!organizerUser || organizerUser.isActive === false) {
      return res.status(403).json({
        message: 'Your organizer account is inactive. Please contact the administrator.'
      });
    }

    const deletedEvent = await EventModel.findOneAndDelete({ _id: id, organizerId });

    if (!deletedEvent) {
      return res.status(404).json({ message: 'Event not found or unauthorized' });
    }

    await Registration.deleteMany({ eventId: id });

    res.json({ message: 'Event deleted successfully' });
  } catch (error: any) {
    console.error('Delete event error:', error);
    res.status(500).json({ message: 'Error deleting event', errorDetails: error });
  }
};

export const getOrganizerRegistrations = async (req: Request, res: Response) => {
  try {
    let organizerId = (req as any).user?.id || (req as any).user?._id;
    if (!organizerId) {
      const defaultOrg = await User.findOne({ role: 'ORGANIZER' });
      organizerId = defaultOrg?._id;
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const search = (req.query.search as string) || '';
    const eventId = (req.query.eventId as string) || 'ALL';
    const status = (req.query.status as string) || 'ALL';

    // Find all events of this organizer for filtering and cross-referencing
    const organizerEvents = await EventModel.find({ organizerId }, '_id title');
    const organizerEventIds = organizerEvents.map(e => e._id);

    // Build query
    const query: any = { eventId: { $in: organizerEventIds } };

    if (eventId !== 'ALL') {
      query.eventId = eventId;
    }

    if (status === 'CHECKED_IN') {
      query.hasEntered = true;
    } else if (status === 'CONFIRMED') {
      query.hasEntered = { $ne: true };
    }

    // Search logic (requires population or aggregation if searching across related models)
    // For simplicity, we'll fetch then filter or use $lookup if needed.
    // However, basic registrationId search is direct.
    if (search) {
      // If search is provided, we might need a more complex query.
      // But for high-performance pagination, we should ideally use aggregation or search indexes.
      // For now, let's allow searching by registrationId directly.
      query.$or = [
        { registrationId: { $regex: search, $options: 'i' } }
      ];
    }

    // Get counts for dashboard stats
    const totalCount = await Registration.countDocuments(query);
    const checkedInCount = await Registration.countDocuments({ ...query, hasEntered: true });
    const pendingCount = totalCount - checkedInCount;

    const registrations = await Registration.find(query)
      .populate('userId', 'name email mobile')
      .populate('eventId', 'title passUserLimit')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      registrations,
      totalPages: Math.ceil(totalCount / limit),
      currentPage: page,
      totalCount,
      checkedInCount,
      pendingCount
    });
  } catch (error) {
    console.error('Error fetching organizer registrations:', error);
    res.status(500).json({ message: 'Error retrieving registered attendees' });
  }
};

export const exportRegistrationsToCSV = async (req: Request, res: Response) => {
  try {
    let organizerId = (req as any).user?.id || (req as any).user?._id;
    if (!organizerId) {
      const defaultOrg = await User.findOne({ role: 'ORGANIZER' });
      organizerId = defaultOrg?._id;
    }

    const { eventId } = req.query;
    const query: any = {};
    
    // If eventId is provided, filter by it, otherwise get all registrations for organizer's events
    if (eventId) {
      query.eventId = eventId;
    } else {
      const events = await EventModel.find({ organizerId }, '_id');
      query.eventId = { $in: events.map(e => e._id) };
    }

    const registrations = await Registration.find(query)
      .populate('userId', 'name email mobile')
      .populate('eventId', 'title');

    // Generate CSV Header
    let csv = 'Registration ID,Attendee Name,Email,Mobile,Event,Ticket Type,Status,Entered,Entry Time\n';

    // Add Rows
    registrations.forEach((reg: any) => {
      const user = reg.userId || {};
      const event = reg.eventId || {};
      const entryTime = reg.entryTimestamp ? new Date(reg.entryTimestamp).toLocaleString() : 'N/A';
      
      const row = [
        reg.registrationId,
        `"${user.name || 'N/A'}"`,
        user.email || 'N/A',
        user.mobile || 'N/A',
        `"${event.title || 'N/A'}"`,
        reg.ticketType,
        reg.status,
        reg.hasEntered ? 'Yes' : 'No',
        `"${entryTime}"`
      ].join(',');
      
      csv += row + '\n';
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=registrations-${Date.now()}.csv`);
    res.status(200).send(csv);

  } catch (error) {
    console.error('CSV Export Error:', error);
    res.status(500).json({ message: 'Failed to generate CSV export' });
  }
};

export const rechargeWalletCoins = async (req: Request, res: Response) => {
  return res.status(410).json({
    message: 'The wallet top-up system has been removed. Organizer accounts and quotas are now managed via the subscription system.'
  });
};
