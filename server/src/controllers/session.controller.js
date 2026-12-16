import {
  createSession,
  listSessions,
  getSessionDetail,
  generateQr,
  exportAttendanceCsv,
} from '../services/session.service.js';

export async function create(req, res, next) {
  try {
    const session = await createSession(req.user.id, req.body);
    res.status(201).json({ session });
  } catch (err) {
    next(err);
  }
}

export async function list(req, res, next) {
  try {
    res.json({ sessions: await listSessions(req.user.id) });
  } catch (err) {
    next(err);
  }
}

export async function detail(req, res, next) {
  try {
    res.json({ session: await getSessionDetail(req.params.id, req.user.id) });
  } catch (err) {
    next(err);
  }
}

export async function qr(req, res, next) {
  try {
    res.json(await generateQr(req.params.id, req.user.id));
  } catch (err) {
    next(err);
  }
}

export async function exportCsv(req, res, next) {
  try {
    const { csv } = await exportAttendanceCsv(req.params.id, req.user.id);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="presences.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
}