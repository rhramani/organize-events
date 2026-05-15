import mongoose, { Schema, Document } from 'mongoose';

export interface IOtpVerification extends Document {
  email: string;
  otp: string;
  createdAt: Date;
}

const OtpVerificationSchema: Schema = new Schema({
  email: { type: String, required: true, index: true },
  otp: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: 600 } // TTL index automatically deletes Har document after 10 minutes (600 seconds)
});

export default mongoose.model<IOtpVerification>('OtpVerification', OtpVerificationSchema);
