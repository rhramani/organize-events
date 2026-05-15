import mongoose, { Schema, Document } from 'mongoose';

interface ITicketType {
  category: string;
  price: number;
  limit: number;
  sold: number;
}

export interface IEvent extends Document {
  title: string;
  description: string;
  bannerUrl?: string;
  venue: string;
  location?: string;
  dateTime: Date;
  capacity: number;
  registrationStart: Date;
  registrationEnd: Date;
  isFree: boolean;
  /** True when attendees must pay; when true, paymentMethod indicates how payment is collected */
  isPaid: boolean;
  paymentMethod?: 'offline' | 'online';
  isPublished: boolean;
  organizerId: mongoose.Types.ObjectId;
  passUserLimit: number;
  tickets: ITicketType[];
  createdAt: Date;
  updatedAt: Date;
}

const TicketTypeSchema = new Schema({
  category: {
    type: String,
    required: true,
    default: 'General Admission'
  },
  price: { type: Number, default: 0 },
  limit: { type: Number, required: true },
  sold: { type: Number, default: 0 }
});

const EventSchema: Schema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  bannerUrl: { type: String },
  venue: { type: String, required: true },
  location: { type: String },
  dateTime: { type: Date, required: true },
  capacity: { type: Number, required: true },
  registrationStart: { type: Date, default: Date.now },
  registrationEnd: { type: Date, default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
  isFree: { type: Boolean, default: true },
  isPaid: { type: Boolean, default: false },
  paymentMethod: {
    type: String,
    enum: ['offline', 'online'],
    required: false
  },
  isPublished: { type: Boolean, default: false },
  organizerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  passUserLimit: { type: Number, default: 1 },
  tickets: [TicketTypeSchema]
}, { timestamps: true });

export default mongoose.model<IEvent>('Event', EventSchema);
