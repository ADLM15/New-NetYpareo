import { beforeEach, afterAll } from 'vitest';
import { prisma } from '../lib/prisma.js';

if (!process.env.DATABASE_URL?.includes('test')) {
  throw new Error('Les tests doivent utiliser une base de test (TEST_DATABASE_URL manquante ?)');
}

beforeEach(async () => {
  await prisma.attendance.deleteMany();
  await prisma.courseSession.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});