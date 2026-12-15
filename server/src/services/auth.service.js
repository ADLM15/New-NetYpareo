import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';

const httpError = (status, message) =>
  Object.assign(new Error(message), { status });

const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
});

export async function registerUser({ name, email, password, role, inviteCode }) {
  if (role === 'ORGANIZER' && inviteCode !== process.env.ORGANIZER_INVITE_CODE) {
    throw httpError(403, "Code d'invitation formateur invalide");
  }
  const passwordHash = await bcrypt.hash(password, 12);
  try {
    const user = await prisma.user.create({
      data: { name, email, passwordHash, role },
    });
    return publicUser(user);
  } catch (err) {
    if (err.code === 'P2002') throw httpError(409, 'Cet email est déjà utilisé');
    throw err;
  }
}

export async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  const valid = user && (await bcrypt.compare(password, user.passwordHash));
  if (!valid) throw httpError(401, 'Email ou mot de passe incorrect');
  return publicUser(user);
}

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '8h',
  });
}

export async function getUserById(id) {
  const user = await prisma.user.findUnique({ where: { id } });
  return user ? publicUser(user) : null;
}