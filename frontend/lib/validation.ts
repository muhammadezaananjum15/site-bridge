import { z } from 'zod';
import { loginSchema, signupSchema, workspaceActionSchema, reportPdfSchema, whatsappShareSchema } from './schemas.js';

export { loginSchema, signupSchema, workspaceActionSchema, reportPdfSchema, whatsappShareSchema };
export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type WorkspaceActionInput = z.infer<typeof workspaceActionSchema>;
