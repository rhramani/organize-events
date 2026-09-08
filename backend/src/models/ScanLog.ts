import mongoose, { Schema, Document } from 'mongoose';

export interface IScanLog extends Document {
  registrationId?: mongoose.Types.ObjectId;
  staffId: mongoose.Types.ObjectId;
  scannedByName?: string;
  organizerId?: mongoose.Types.ObjectId;
  eventId?: mongoose.Types.ObjectId;
  ticketIdentifier?: string;
  attendeeName?: string;
  status: 'SUCCESS' | 'INVALID' | 'ALREADY_USED' | 'DENIED';
  deviceInfo?: string;
  gateName?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ScanLogSchema: Schema = new Schema({
  registrationId: { type: Schema.Types.ObjectId, ref: 'Registration' },
  staffId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  scannedByName: { type: String },
  organizerId: { type: Schema.Types.ObjectId, ref: 'User' },
  eventId: { type: Schema.Types.ObjectId, ref: 'Event' },
  ticketIdentifier: { type: String },
  attendeeName: { type: String },
  status: { 
    type: String, 
    enum: ['SUCCESS', 'INVALID', 'ALREADY_USED', 'DENIED'],
    required: true 
  },
  deviceInfo: { type: String },
  gateName: { type: String },
  notes: { type: String }
}, { timestamps: true });

export default mongoose.model<IScanLog>('ScanLog', ScanLogSchema);

