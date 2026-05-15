import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  email?: string;
  mobile: string;
  name: string;
  password?: string;
  role: 'SUPER_ADMIN' | 'ORGANIZER' | 'STAFF' | 'USER';
  city?: string;
  gender?: string;
  walletCoins?: number;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema({
  email: { type: String, unique: true, sparse: true },
  mobile: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  password: { type: String },
  role: { 
    type: String, 
    enum: ['SUPER_ADMIN', 'ORGANIZER', 'STAFF', 'USER'], 
    default: 'USER' 
  },
  city: { type: String },
  gender: { type: String },
  walletCoins: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model<IUser>('User', UserSchema);
