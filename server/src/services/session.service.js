import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';

const QR_TTL_SECONDS = 45;

const httpError = (status, message) =>
  Object.assign(new Error(message), { status });

const qrKey = (session) => `${process.env.JWT_SECRET}:${session.qrSecret}`;

export function createSession(organizerId, { title, startsAt, endsAt }) {
  return prisma.courseSession.create({
    data: {
      title,
      startsAt,
      endsAt,
      organizerId,
      qrSecret: crypto.randomBytes(32).toString('hex'),
    },
    select: { id: true, title: true, startsAt: true, endsAt: true },
  });
}

export function listSessions(organizerId) {
  return prisma.courseSession.findMany({
    where: { organizerId },
    orderBy: { startsAt: 'desc' },
    select: {
      id: true,
      title: true,
      startsAt: true,
      endsAt: true,
      _count: { select: { attendances: true } },
    },
  });
}

async function getOwnedSession(id, organizerId) {
  const session = await prisma.courseSession.findUnique({ where: { id } });
  if (!session || session.organizerId !== organizerId) {
    throw httpError(404, 'Session introuvable');
  }
  return session;
}

export async function getSessionDetail(id, organizerId) {
  const session = await getOwnedSession(id, organizerId);
  const attendances = await prisma.attendance.findMany({
    where: { sessionId: id },
    orderBy: { signedAt: 'asc' },
    select: {
      id: true,
      signedAt: true,
      student: { select: { id: true, name: true, email: true } },
    },
  });
  return {
    id: session.id,
    title: session.title,
    startsAt: session.startsAt,
    endsAt: session.endsAt,
    attendances,
  };
}

export async function generateQr(id, organizerId) {
  const session = await getOwnedSession(id, organizerId);
  if (new Date() > session.endsAt) throw httpError(400, 'Session terminée');
  const token = jwt.sign({ sid: session.id }, qrKey(session), {
    algorithm: 'HS256',
    expiresIn: QR_TTL_SECONDS,
  });
  const url = `${process.env.CLIENT_URL}/sign?token=${token}`;
  return { token, url, expiresIn: QR_TTL_SECONDS };
}

export async function signAttendance(studentId, token) {
  const decoded = jwt.decode(token);
  if (!decoded?.sid) throw httpError(400, 'QR code invalide');

  const session = await prisma.courseSession.findUnique({
    where: { id: decoded.sid },
  });
  if (!session) throw httpError(400, 'QR code invalide');

  try {
    jwt.verify(token, qrKey(session), { algorithms: ['HS256'] });
  } catch {
    throw httpError(400, 'QR code expiré ou invalide, rescannez-le');
  }

  const now = new Date();
  if (now < session.startsAt || now > session.endsAt) {
    throw httpError(400, "La session n'est pas ouverte");
  }

  try {
    const attendance = await prisma.attendance.create({
      data: { studentId, sessionId: session.id },
    });
    return { sessionTitle: session.title, signedAt: attendance.signedAt };
  } catch (err) {
    if (err.code === 'P2002') {
      throw httpError(409, 'Présence déjà enregistrée');
    }
    throw err;
  }
}

export function listMyAttendances(studentId) {
  return prisma.attendance.findMany({
    where: { studentId },
    orderBy: { signedAt: 'desc' },
    select: {
      id: true,
      signedAt: true,
      session: { select: { id: true, title: true, startsAt: true } },
    },
  });
}

const csvCell = (value) => {
  let s = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function exportAttendanceCsv(id, organizerId) {
  const session = await getSessionDetail(id, organizerId);
  const rows = [['Nom', 'Email', 'Heure de signature']];
  for (const a of session.attendances) {
    rows.push([a.student.name, a.student.email, a.signedAt.toISOString()]);
  }
  const csv =
    '\uFEFF' + rows.map((r) => r.map(csvCell).join(';')).join('\r\n');
  return { csv };
}