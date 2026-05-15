import mongoose, { Schema, Document } from 'mongoose';

export interface IRegistration extends Document {
  userId: mongoose.Types.ObjectId;
  eventId: mongoose.Types.ObjectId;
  ticketType: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  paymentId?: string;
  qrToken: string;
  registrationId: string;
  hasEntered: boolean;
  entryTimestamp?: Date;
  accompanyingUsers?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const RegistrationSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
  ticketType: { 
    type: String, 
    default: 'GENERAL' 
  },
  status: { 
    type: String, 
    enum: ['PENDING', 'CONFIRMED', 'CANCELLED'], 
    default: 'PENDING' 
  },
  paymentId: { type: String },
  qrToken: { type: String, required: true, unique: true },
  registrationId: { type: String, required: true, unique: true },
  hasEntered: { type: Boolean, default: false },
  entryTimestamp: { type: Date },
  accompanyingUsers: [{ type: String }]
}, { timestamps: true });

export default mongoose.model<IRegistration>('Registration', RegistrationSchema);
