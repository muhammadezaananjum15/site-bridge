import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128).refine(value => new TextEncoder().encode(value).length <= 72, 'Password must be 72 UTF-8 bytes or fewer.'),
});

export const signupSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128).refine(value => new TextEncoder().encode(value).length <= 72, 'Password must be 72 UTF-8 bytes or fewer.'),
  name: z.string().trim().min(2).max(80),
  role: z.enum(['contractor', 'labor']),
  contractorType: z.enum(['local', 'company']).optional(),
  laborType: z.enum(['local', 'company']).optional(),
  companyName: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(30).optional(),
  city: z.string().trim().max(100).optional(),
  trade: z.string().trim().max(100).optional(),
}).superRefine((value, context) => {
  if (value.role === 'contractor' && value.contractorType === 'company' && (value.companyName?.length ?? 0) < 2) {
    context.addIssue({ code: 'custom', path: ['companyName'], message: 'Enter the company name.' });
  }
  if (value.role === 'labor' && value.laborType === 'company' && (value.companyName?.length ?? 0) < 2) {
    context.addIssue({ code: 'custom', path: ['companyName'], message: 'Enter the affiliated company name.' });
  }
});

const safeText = z.string().trim().min(1).max(180);
const siteLogSchema = z.object({
  projectName: safeText,
  date: z.iso.date(),
  period: z.enum(['daily', 'weekly', 'monthly', 'yearly']),
  summary: z.string().trim().min(3).max(1000),
  workersPresent: z.number().int().min(0).max(1000),
  materials: z.string().trim().max(500),
});
const jobPostingSchema = z.object({
  title: safeText,
  trade: safeText,
  location: safeText,
  openings: z.number().int().min(1).max(100),
  description: z.string().trim().min(10).max(1500),
});
export const workspaceActionSchema = z.union([
  z.object({ action: z.enum(['note', 'attendance', 'application']), value: z.string().trim().min(1).max(500) }),
  z.object({ action: z.literal('site-log'), log: siteLogSchema }),
  z.object({ action: z.literal('job-post'), job: jobPostingSchema }),
  z.object({ action: z.literal('job-apply'), jobId: z.string().min(1).max(100), note: z.string().trim().max(500).optional() }),
]);

export const assistantSchema = z.object({
  message: z.string().trim().min(1, 'Enter a question.').max(1200, 'Keep your question under 1,200 characters.'),
});
export const reportPdfSchema = z.object({
  logId: z.string().trim().min(1).max(100),
  period: z.enum(['daily', 'weekly', 'monthly', 'yearly']),
});
export const whatsappShareSchema = reportPdfSchema.extend({
  recipient: z.string().trim().max(32).regex(/^\+?[0-9\s()-]*$/).optional(),
});
