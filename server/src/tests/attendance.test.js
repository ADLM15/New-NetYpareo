import { describe, it, expect } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../app.js';
import { prisma } from '../lib/prisma.js';

async function makeUser(role, email) {
  const agent = request.agent(app);
  const body = { name: 'User', email, password: 'Motdepasse123', role };
  if (role === 'ORGANIZER') body.inviteCode = process.env.ORGANIZER_INVITE_CODE;
  await agent.post('/api/auth/register').send(body);
  return agent;
}

async function makeSession(organizer) {
  const res = await organizer.post('/api/sessions').send({
    title: 'Cours de test',
    startsAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    endsAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  });
  return res.body.session;
}

describe('Sessions et présences', () => {
  it('interdit à un étudiant de créer une session (403)', async () => {
    const stu = await makeUser('STUDENT', 'stu@test.fr');
    const res = await stu.post('/api/sessions').send({
      title: 'Cours',
      startsAt: new Date().toISOString(),
      endsAt: new Date(Date.now() + 3600000).toISOString(),
    });
    expect(res.status).toBe(403);
  });

  it('refuse une session dont la fin précède le début (400)', async () => {
    const org = await makeUser('ORGANIZER', 'org@test.fr');
    const res = await org.post('/api/sessions').send({
      title: 'Cours',
      startsAt: new Date(Date.now() + 3600000).toISOString(),
      endsAt: new Date().toISOString(),
    });
    expect(res.status).toBe(400);
  });

  it('enregistre une présence puis refuse la double signature (409)', async () => {
    const org = await makeUser('ORGANIZER', 'org@test.fr');
    const stu = await makeUser('STUDENT', 'stu@test.fr');
    const session = await makeSession(org);
    const { body: qr } = await org.get(`/api/sessions/${session.id}/qr`);

    const first = await stu.post('/api/attendance').send({ token: qr.token });
    expect(first.status).toBe(201);

    const second = await stu.post('/api/attendance').send({ token: qr.token });
    expect(second.status).toBe(409);

    const detail = await org.get(`/api/sessions/${session.id}`);
    expect(detail.body.session.attendances).toHaveLength(1);
  });

  it('refuse un QR code expiré (400)', async () => {
    const org = await makeUser('ORGANIZER', 'org@test.fr');
    const stu = await makeUser('STUDENT', 'stu@test.fr');
    const session = await makeSession(org);
    const full = await prisma.courseSession.findUnique({ where: { id: session.id } });

    const expired = jwt.sign(
      { sid: session.id },
      `${process.env.JWT_SECRET}:${full.qrSecret}`,
      { algorithm: 'HS256', expiresIn: -10 }
    );
    const res = await stu.post('/api/attendance').send({ token: expired });
    expect(res.status).toBe(400);
  });

  it('refuse un QR code falsifié (400)', async () => {
    const org = await makeUser('ORGANIZER', 'org@test.fr');
    const stu = await makeUser('STUDENT', 'stu@test.fr');
    const session = await makeSession(org);
    const fake = jwt.sign({ sid: session.id }, 'mauvaise-cle', { expiresIn: 45 });
    const res = await stu.post('/api/attendance').send({ token: fake });
    expect(res.status).toBe(400);
  });

  it('empêche un formateur de voir la session d’un autre (404)', async () => {
    const org1 = await makeUser('ORGANIZER', 'org1@test.fr');
    const org2 = await makeUser('ORGANIZER', 'org2@test.fr');
    const session = await makeSession(org1);
    const res = await org2.get(`/api/sessions/${session.id}`);
    expect(res.status).toBe(404);
  });

  it('exporte les présences en CSV', async () => {
    const org = await makeUser('ORGANIZER', 'org@test.fr');
    const stu = await makeUser('STUDENT', 'stu@test.fr');
    const session = await makeSession(org);
    const { body: qr } = await org.get(`/api/sessions/${session.id}/qr`);
    await stu.post('/api/attendance').send({ token: qr.token });

    const res = await org.get(`/api/sessions/${session.id}/export`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text).toContain('stu@test.fr');
  });
});