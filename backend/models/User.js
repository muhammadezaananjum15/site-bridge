/**
 * User Model
 * Defines authentication accounts, roles (admin, contractor, labor),
 * company details, verification records, and account statuses.
 */

import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
    },
    role: {
      type: String,
      enum: ['admin', 'contractor', 'labor'],
      required: [true, 'User role is required'],
      index: true,
    },
    contractorType: {
      type: String,
      enum: ['local', 'company'],
      default: undefined,
    },
    companyName: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    trade: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 30,
    },
    city: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    verificationStatus: {
      type: String,
      enum: ['unsubmitted', 'pending', 'approved', 'rejected'],
      default: 'unsubmitted',
      index: true,
    },
    verificationMethod: {
      type: String,
      default: null,
    },
    cnicMasked: {
      type: String,
      default: null,
    },
    verificationNote: {
      type: String,
      default: null,
    },
    verificationSubmittedAt: {
      type: Date,
      default: null,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    accountStatus: {
      type: String,
      enum: ['active', 'suspended'],
      default: 'active',
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.passwordHash;
        ret.id = ret._id.toString();
        return ret;
      },
    },
  }
);

export const User = mongoose.models.User || mongoose.model('User', UserSchema, 'users');
export default User;
