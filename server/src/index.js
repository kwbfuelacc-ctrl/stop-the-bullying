import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { pool } from './db.js';
import { authenticate, errorHandler, notFound } from './middleware.js';
import { credentials, profileInput, incidentInput, incidentPatch, evidenceInput, reportInput, reportPatch } from './validation.js';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to at least 32 characters');
}
const app = express();
app.disable('x-powered-by');
app.use(helmet());
const origins = (process.env.CORS_ORIGINS || 'http://localhost:8081').split(',').map(x => x.trim());
app.use(cors({ origin(origin, cb) {
  if (!origin || origins.includes(origin)) return cb(null, true);
  return cb(new Error('Origin not allowed'));
}}));
app.use(express.json({ limit: '32kb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false }));
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false });

function asyncRoute(fn) { return (req, res, next) => Promise.resolve(fn(req,res,next)).catch(next); }
function issueToken(user) {
  return jwt.sign({ email: user.email }, process.env.JWT_SECRET, { subject: user.id, expiresIn: process.env.JWT_EXPIRES_IN || '2h', issuer: 'stop-the-bullying-api', audience: 'stop-the-bullying-app' });
}
const authOpts = { issuer: 'stop-the-bullying-api', audience: 'stop-the-bullying-app' };

app.get('/health', (_req,res) => res.json({ ok: true }));
app.post('/auth/register', authLimiter, asyncRoute(async (req,res) => {
  const input = credentials.parse(req.body);
  const passwordHash = await bcrypt.hash(input.password, 12);
  try {
    const result = await pool.query('INSERT INTO users(email,password_hash) VALUES($1,$2) RETURNING id,email,created_at', [input.email,passwordHash]);
    const user = result.rows[0];
    res.status(201).json({ user, token: issueToken(user) });
  } catch (e) {
    if (e.code === '23505') return res.status(409).json({ error: 'An account with that email already exists' });
    throw e;
  }
}));
app.post('/auth/login', authLimiter, asyncRoute(async (req,res) => {
  const input = credentials.parse(req.body);
  const result = await pool.query('SELECT id,email,password_hash,created_at FROM users WHERE email=$1', [input.email]);
  const user = result.rows[0];
  if (!user || !(await bcrypt.compare(input.password,user.password_hash))) return res.status(401).json({ error: 'Email or password is incorrect' });
  delete user.password_hash;
  res.json({ user, token: issueToken(user) });
}));
app.use((req,res,next) => {
  if (req.path.startsWith('/auth/') || req.path === '/health') return next();
  return authenticate(req,res,next);
});
app.get('/me', asyncRoute(async (req,res) => {
  const r = await pool.query('SELECT id,email,created_at FROM users WHERE id=$1', [req.userId]);
  if (!r.rowCount) return res.status(404).json({ error: 'Account not found' });
  res.json({ user: r.rows[0] });
}));

// Profiles are private bookmarks. No identity matching or verification is performed.
app.get('/profiles', asyncRoute(async (req,res) => {
  const r = await pool.query('SELECT * FROM profiles WHERE user_id=$1 ORDER BY created_at DESC', [req.userId]);
  res.json({ items: r.rows });
}));
app.post('/profiles', asyncRoute(async (req,res) => {
  const x = profileInput.parse(req.body);
  const r = await pool.query(
    'INSERT INTO profiles(user_id,platform,profile_url,display_label,notes) VALUES($1,$2,$3,$4,$5) RETURNING *',
    [req.userId,x.platform,x.profile_url,x.display_label,x.notes]);
  res.status(201).json({ item: r.rows[0] });
}));
app.delete('/profiles/:id', asyncRoute(async (req,res) => {
  const id = z.string().uuid().parse(req.params.id);
  const r = await pool.query('DELETE FROM profiles WHERE id=$1 AND user_id=$2 RETURNING id', [id,req.userId]);
  if (!r.rowCount) return res.status(404).json({ error: 'Profile not found' });
  res.status(204).end();
}));

app.get('/incidents', asyncRoute(async (req,res) => {
  const r = await pool.query('SELECT * FROM incidents WHERE user_id=$1 ORDER BY created_at DESC', [req.userId]);
  res.json({ items: r.rows });
}));
app.post('/incidents', asyncRoute(async (req,res) => {
  const x = incidentInput.parse(req.body);
  const r = await pool.query(
    'INSERT INTO incidents(user_id,title,description,occurred_at) VALUES($1,$2,$3,$4) RETURNING *',
    [req.userId,x.title,x.description,x.occurred_at || null]);
  res.status(201).json({ item: r.rows[0] });
}));
app.patch('/incidents/:id', asyncRoute(async (req,res) => {
  const id = z.string().uuid().parse(req.params.id), x = incidentPatch.parse(req.body);
  const r = await pool.query('UPDATE incidents SET status=$1,updated_at=NOW() WHERE id=$2 AND user_id=$3 RETURNING *', [x.status,id,req.userId]);
  if (!r.rowCount) return res.status(404).json({ error: 'Incident not found' });
  res.json({ item: r.rows[0] });
}));

app.get('/evidence', asyncRoute(async (req,res) => {
  const r = await pool.query('SELECT * FROM evidence WHERE user_id=$1 ORDER BY created_at DESC', [req.userId]);
  res.json({ items: r.rows });
}));
app.post('/evidence', asyncRoute(async (req,res) => {
  const x = evidenceInput.parse(req.body);
  if (x.incident_id) {
    const owned = await pool.query('SELECT id FROM incidents WHERE id=$1 AND user_id=$2', [x.incident_id,req.userId]);
    if (!owned.rowCount) return res.status(400).json({ error: 'Incident not found in your account' });
  }
  const r = await pool.query(
    'INSERT INTO evidence(user_id,incident_id,evidence_type,description,source_url,file_name,captured_at) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *',
    [req.userId,x.incident_id || null,x.evidence_type,x.description,x.source_url || null,x.file_name || null,x.captured_at || null]);
  res.status(201).json({ item: r.rows[0] });
}));

app.get('/reports', asyncRoute(async (req,res) => {
  const r = await pool.query('SELECT * FROM reports WHERE user_id=$1 ORDER BY created_at DESC', [req.userId]);
  res.json({ items: r.rows });
}));
app.post('/reports', asyncRoute(async (req,res) => {
  const x = reportInput.parse(req.body);
  if (x.incident_id) {
    const owned = await pool.query('SELECT id FROM incidents WHERE id=$1 AND user_id=$2', [x.incident_id,req.userId]);
    if (!owned.rowCount) return res.status(400).json({ error: 'Incident not found in your account' });
  }
  const r = await pool.query(
    'INSERT INTO reports(user_id,incident_id,platform,draft_text) VALUES($1,$2,$3,$4) RETURNING *',
    [req.userId,x.incident_id || null,x.platform,x.draft_text]);
  res.status(201).json({ item: r.rows[0] });
}));
app.patch('/reports/:id', asyncRoute(async (req,res) => {
  const id = z.string().uuid().parse(req.params.id), x = reportPatch.parse(req.body);
  const r = await pool.query('UPDATE reports SET status=$1,updated_at=NOW() WHERE id=$2 AND user_id=$3 RETURNING *', [x.status,id,req.userId]);
  if (!r.rowCount) return res.status(404).json({ error: 'Report not found' });
  res.json({ item: r.rows[0] });
}));

app.use(notFound);
app.use(errorHandler);
const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`STOP THE BULLYING API listening on ${port}`));
