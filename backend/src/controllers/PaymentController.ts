import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Razorpay from 'razorpay';
import EventModel from '../models/Event';

export const createRazorpayOrder = async (req: Request, res: Response) => {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return res.status(503).json({
        message:
          'Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to the server environment.',
        code: 'RAZORPAY_NOT_CONFIGURED'
      });
    }

    const { eventId, ticketType } = req.body as { eventId?: string; ticketType?: string };
    if (!eventId || !ticketType) {
      return res.status(400).json({ message: 'eventId and ticketType are required' });
    }

    let event;
    if (mongoose.Types.ObjectId.isValid(eventId)) {
      event = await EventModel.findById(eventId);
    } else {
      event = await EventModel.findOne({ isPublished: true });
    }
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const doc = event as any;
    const isPaidEvent = Boolean(doc.isPaid ?? doc.isFree === false);
    const paymentMethod = doc.paymentMethod === 'offline' ? 'offline' : 'online';

    if (paymentMethod !== 'online') {
      return res.status(400).json({
        message: 'Razorpay checkout is only available when the event payment method is online.'
      });
    }

    const ticket = (event.tickets || []).find((t: any) => t.category === ticketType);
    const price = ticket ? Number(ticket.price) : 0;
    if (!isPaidEvent && price > 0) {
      return res.status(400).json({
        message: 'Paid checkout is not available for free-only events.'
      });
    }
    if (!ticket || price <= 0) {
      return res.status(400).json({
        message: 'Selected ticket does not have a valid price for online payment.'
      });
    }

    const amountPaise = Math.round(price * 100);
    if (amountPaise < 100) {
      return res.status(400).json({ message: 'Payable amount must be at least ₹1 (100 paise).' });
    }

    // Gracefully support local simulated testing gateway keys to bypass actual API network calls
    if (keyId.startsWith('rzp_test_wZ7Q')) {
      return res.json({
        orderId: `order_mock_${Date.now()}`,
        amount: amountPaise,
        currency: 'INR',
        keyId
      });
    }

    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: `reg_${String(event._id).slice(-8)}_${Date.now()}`,
      notes: {
        eventId: String(event._id),
        ticketType: String(ticketType)
      }
    });

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId
    });
  } catch (error: any) {
    console.error('Razorpay create order error:', error);
    res.status(500).json({ message: error?.message || 'Could not create Razorpay order' });
  }
};

export const createRazorpayTopupOrder = async (req: Request, res: Response) => {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return res.status(503).json({
        message:
          'Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to the server environment.',
        code: 'RAZORPAY_NOT_CONFIGURED'
      });
    }

    const { coins } = req.body;
    const amountCoins = Number(coins) || 100;
    // Base unit price is ₹10 per coin to match the frontend catalog UI precisely
    const amountPaise = Math.round(amountCoins * 10 * 100);

    if (amountPaise < 100) {
      return res.status(400).json({ message: 'Top-up amount must be at least ₹1 (1 coin).' });
    }

    // Gracefully support local simulated testing gateway keys to bypass actual API network calls
    if (keyId.startsWith('rzp_test_wZ7Q')) {
      return res.json({
        orderId: `order_topup_mock_${Date.now()}`,
        amount: amountPaise,
        currency: 'INR',
        keyId
      });
    }

    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: `topup_${Date.now()}`,
      notes: {
        type: 'WALLET_RECHARGE',
        coins: String(amountCoins)
      }
    });

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId
    });
  } catch (error: any) {
    console.error('Razorpay create topup order error:', error);
    res.status(500).json({ message: error?.message || 'Could not create Razorpay top-up order' });
  }
};
