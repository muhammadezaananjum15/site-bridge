/**
 * SiteLog Model
 * Records daily construction activities, workers present, materials consumed, conditions, and delays.
 */

import mongoose from 'mongoose';

const SiteLogSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    contractorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
      index: true,
    },
    period: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'yearly'],
      default: 'daily',
    },
    summary: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    workersPresent: {
      type: Number,
      min: 0,
      default: 0,
    },
    materials: [
      {
        type: String,
        trim: true,
      },
    ],
    conditions: {
      type: String,
      trim: true,
      maxlength: 180,
      default: '',
    },
    safetyNotes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

SiteLogSchema.index({ projectId: 1, date: -1 });

export const SiteLog = mongoose.models.SiteLog || mongoose.model('SiteLog', SiteLogSchema, 'siteLogs');
export default SiteLog;
