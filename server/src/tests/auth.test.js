import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../app.js';

const student = {
  name: 'Etudiant',
  email: 'etudiant@test.fr',
  password: 'Motdepasse123',
};

describe('Authentification', () => {
  it('inscrit un étudiant et pose le cookie', async () => {
    const res = await request(app).post('/api/auth/register').send(student);
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('STUDENT');
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.headers['set-cookie']).toBeDefined();
  });

  it('refuse un email déjà utilisé (409)', async () => {
    await request(app).post('/api/auth/register').send(student);
    const res = await request(app).post('/api/auth/register').send(student);
    expect(res.status).toBe(409);
  });

  it('refuse un mot de passe trop court (400)', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...student, password: '123' });
    expect(res.status).toBe(400);
  });

  it('refuse un formateur sans code d’invitation (403)', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...student, role: 'ORGANIZER' });
    expect(res.status).toBe(403);
  });

  it('refuse un mauvais mot de passe (401)', async () => {
    await request(app).post('/api/auth/register').send(student);
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: student.email, password: 'mauvais-mot-de-passe' });
    expect(res.status).toBe(401);
  });

  it('refuse /me sans être connecté (401)', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('renvoie l’utilisateur sur /me quand on est connecté', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send(student);
    const res = await agent.get('/api/auth/me');
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(student.email);
  });
});