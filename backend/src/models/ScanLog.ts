import mongoose, { Schema, Document } from 'mongoose';

export interface IScanLog extends Document {
  registrationId: mongoose.Types.ObjectId;
  staffId: mongoose.Types.ObjectId;
  status: 'SUCCESS' | 'INVALID' | 'ALREADY_USED';
  deviceInfo?: string;
  gateName?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ScanLogSchema: Schema = new Schema({
  registrationId: { type: Schema.Types.ObjectId, ref: 'Registration', required: true },
  staffId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, required: true },
  deviceInfo: { type: String },
  gateName: { type: String }
}, { timestamps: true });

export default mongoose.model<IScanLog>('ScanLog', ScanLogSchema);
