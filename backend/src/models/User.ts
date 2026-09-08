import mongoose, { Schema, Document } from 'mongoose';

export interface ISubscription {
  plan: string;
  status: 'ACTIVE' | 'INACTIVE' | 'EXPIRED';
  startDate?: Date;
  endDate?: Date;
  maxEvents?: number;
  maxStaff?: number;
  notes?: string;
}

export interface IUser extends Document {
  email?: string;
  mobile: string;
  name: string;
  password?: string;
  plainPassword?: string;
  role?: 'ADMIN' | 'ORGANIZER' | 'STAFF' | 'USER';
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
  approvedAt?: Date;
  rejectedAt?: Date;
  city?: string;
  gender?: string;
  isActive?: boolean;
  organizerId?: mongoose.Types.ObjectId;
  subscription?: ISubscription;
  walletCoins?: number;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema({
  email: { type: String, unique: true, sparse: true },
  mobile: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  password: { type: String },
  plainPassword: { type: String },
  role: { 
    type: String, 
    enum: ['ADMIN', 'ORGANIZER', 'STAFF', 'USER'],
    default: 'ORGANIZER'
  },
  status: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'REJECTED'],
    default: 'APPROVED'
  },
  rejectionReason: { type: String },
  approvedAt: { type: Date },
  rejectedAt: { type: Date },
  city: { type: String },
  gender: { type: String },
  isActive: { type: Boolean, default: true },
  organizerId: { type: Schema.Types.ObjectId, ref: 'User' },
  subscription: {
    plan: { type: String, default: 'Starter' },
    status: { type: String, enum: ['ACTIVE', 'INACTIVE', 'EXPIRED'], default: 'ACTIVE' },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date },
    maxEvents: { type: Number, default: 10 },
    maxStaff: { type: Number, default: 20 },
    notes: { type: String, default: '' }
  },
  walletCoins: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model<IUser>('User', UserSchema);

