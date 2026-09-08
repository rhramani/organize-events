import mongoose, { Schema, Document } from 'mongoose';

export interface ITicketType {
  category: string;
  price: number;
  limit: number;
  sold: number;
  maxPerUser?: number;
  saleStart?: Date;
  saleEnd?: Date;
  description?: string;
  isActive?: boolean;
}

export interface IEvent extends Document {
  title: string;
  category?: 'Religious' | 'Cultural' | 'Music' | 'Sports' | 'Education' | 'Business' | 'Community' | 'Other' | string;
  description: string;
  bannerUrl?: string;
  venue: string;
  location?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  mapLocation?: string;
  startDate?: string;
  startTime?: string;
  endTime?: string;
  dateTime: Date;
  capacity: number;
  registrationStart: Date;
  registrationEnd: Date;
  isFree: boolean;
  /** True when attendees must pay; when true, paymentMethod indicates how payment is collected */
  isPaid: boolean;
  paymentMethod?: 'offline' | 'online' | 'both';
  publishingStatus?: 'draft' | 'published' | 'scheduled';
  scheduledPublishTime?: Date;
  isPublished: boolean;
  organizerId: mongoose.Types.ObjectId;
  organizerName?: string;
  organizerContact?: string;
  organizerEmail?: string;
  website?: string;
  socialMedia?: string;
  gallery?: string[];
  ageRestriction?: string;
  parkingInfo?: string;
  accessibilityInfo?: string;
  foodBeverageInfo?: string;
  specialInstructions?: string;
  termsAndConditions?: string;
  cancellationPolicy?: string;
  refundPolicy?: string;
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
  sold: { type: Number, default: 0 },
  maxPerUser: { type: Number, default: 1 },
  saleStart: { type: Date },
  saleEnd: { type: Date },
  description: { type: String, default: '' },
  isActive: { type: Boolean, default: true }
});

const EventSchema: Schema = new Schema({
  title: { type: String, required: true },
  category: {
    type: String,
    enum: ['Religious', 'Cultural', 'Music', 'Sports', 'Education', 'Business', 'Community', 'Other'],
    default: 'Other'
  },
  description: { type: String, required: true },
  bannerUrl: { type: String, default: '' },
  venue: { type: String, required: true },
  location: { type: String, default: '' },
  address: { type: String, default: '' },
  city: { type: String, default: '' },
  state: { type: String, default: '' },
  pincode: { type: String, default: '' },
  mapLocation: { type: String, default: '' },
  startDate: { type: String },
  startTime: { type: String },
  endTime: { type: String },
  dateTime: { type: Date, required: true },
  capacity: { type: Number, required: true },
  registrationStart: { type: Date, default: Date.now },
  registrationEnd: { type: Date, default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
  isFree: { type: Boolean, default: true },
  isPaid: { type: Boolean, default: false },
  paymentMethod: {
    type: String,
    enum: ['offline', 'online', 'both'],
    required: false
  },
  publishingStatus: {
    type: String,
    enum: ['draft', 'published', 'scheduled'],
    default: 'published'
  },
  scheduledPublishTime: { type: Date },
  isPublished: { type: Boolean, default: false },
  organizerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  organizerName: { type: String, default: '' },
  organizerContact: { type: String, default: '' },
  organizerEmail: { type: String, default: '' },
  website: { type: String, default: '' },
  socialMedia: { type: String, default: '' },
  gallery: [{ type: String }],
  ageRestriction: { type: String, default: '' },
  parkingInfo: { type: String, default: '' },
  accessibilityInfo: { type: String, default: '' },
  foodBeverageInfo: { type: String, default: '' },
  specialInstructions: { type: String, default: '' },
  termsAndConditions: { type: String, default: '' },
  cancellationPolicy: { type: String, default: '' },
  refundPolicy: { type: String, default: '' },
  passUserLimit: { type: Number, default: 1 },
  tickets: [TicketTypeSchema]
}, { timestamps: true });

export default mongoose.model<IEvent>('Event', EventSchema);
