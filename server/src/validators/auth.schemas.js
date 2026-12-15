import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Nom trop court').max(60),
  email: z.string().trim().email('Email invalide').toLowerCase(),
  password: z.string().min(8, '8 caractères minimum').max(72),
  role: z.enum(['STUDENT', 'ORGANIZER']).default('STUDENT'),
  inviteCode: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Email invalide').toLowerCase(),
  password: z.string().min(1, 'Mot de passe requis'),
});