import { z } from 'zod';

export const createSessionSchema = z
  .object({
    title: z.string().trim().min(2, 'Titre trop court').max(120),
    startsAt: z.coerce.date(),
    endsAt: z.coerce.date(),
  })
  .refine((d) => d.endsAt > d.startsAt, {
    message: 'La fin doit être après le début',
    path: ['endsAt'],
  });

export const signSchema = z.object({
  token: z.string().min(10, 'QR code invalide'),
});