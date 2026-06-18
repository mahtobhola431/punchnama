import { z } from 'zod';

export const registerSchema = z.object({
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers, underscores'),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  role: z.enum(['INFLUENCER', 'WRITER']),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export const projectSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(10).max(2000),
  category: z.string().min(1),
  audienceType: z.string().min(1),
  tone: z.string().min(1),
  deadline: z.string().datetime(),
  budget: z.number().min(0),
  confidentiality: z.enum(['PRIVATE', 'INVITE_ONLY']).optional(),
});

export const updateProjectSchema = projectSchema.partial().extend({
  status: z.enum(['OPEN', 'IN_PROGRESS', 'CLOSED', 'ARCHIVED']).optional(),
});

export const inviteWriterSchema = z.object({
  emailOrUsername: z.string().min(1),
});

export const suggestionSchema = z.object({
  content: z.string().min(10).max(5000),
});

export const reviewSuggestionSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
});

export const commentSchema = z.object({
  text: z.string().min(1).max(1000),
});

export const scriptSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(10).max(2000),
  category: z.string().min(1),
  tags: z.array(z.string()).max(10).optional(),
  price: z.number().min(0),
  licenseType: z.enum(['EXCLUSIVE', 'NON_EXCLUSIVE']),
  contentKey: z.string().min(1),
  previewText: z.string().min(10).max(500),
});

export const updateScriptSchema = scriptSchema.partial();

export const verifyPaymentSchema = z.object({
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});
