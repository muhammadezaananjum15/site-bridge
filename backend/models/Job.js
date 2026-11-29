/**
 * Job and Application Models
 * Coordinates recruitment of skilled trades (masons, electricians, carpenters, plumbers, steel fixers).
 */

import mongoose from 'mongoose';

const JobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    trade: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      index: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
      index: true,
    },
    openings: {
      type: Number,
      min: 1,
      default: 1,
    },
    dailyWage: {
      type: Number,
      min: 0,
      default: 0,
    },
    isUrgent: {
      type: Boolean,
      default: false,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1500,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },
    contractorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    contractorName: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

JobSchema.index({ contractorId: 1, status: 1, createdAt: -1 });

export const Job = mongoose.models.Job || mongoose.model('Job', JobSchema, 'jobs');

const ApplicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true,
    },
    contractorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    laborId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    status: {
      type: String,
      enum: ['submitted', 'shortlisted', 'accepted', 'rejected'],
      default: 'submitted',
      index: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

ApplicationSchema.index({ jobId: 1, laborId: 1 }, { unique: true });

export const Application = mongoose.models.Application || mongoose.model('Application', ApplicationSchema, 'applications');
export default Job;
