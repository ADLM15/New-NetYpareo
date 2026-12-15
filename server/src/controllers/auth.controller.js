import {
  registerUser,
  loginUser,
  signToken,
  getUserById,
} from '../services/auth.service.js';

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.COOKIE_SAMESITE || 'lax',
  maxAge: 8 * 60 * 60 * 1000,
});

export async function register(req, res, next) {
  try {
    const user = await registerUser(req.body);
    res.cookie('token', signToken(user), cookieOptions());
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const user = await loginUser(req.body);
    res.cookie('token', signToken(user), cookieOptions());
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export function logout(req, res) {
  res.clearCookie('token', cookieOptions());
  res.json({ message: 'Déconnecté' });
}

export async function me(req, res, next) {
  try {
    const user = await getUserById(req.user.id);
    if (!user) return res.status(401).json({ error: 'Utilisateur introuvable' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
}