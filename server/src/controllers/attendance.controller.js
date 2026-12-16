import { signAttendance, listMyAttendances } from '../services/session.service.js';

export async function sign(req, res, next) {
  try {
    const result = await signAttendance(req.user.id, req.body.token);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function mine(req, res, next) {
  try {
    res.json({ attendances: await listMyAttendances(req.user.id) });
  } catch (err) {
    next(err);
  }
}