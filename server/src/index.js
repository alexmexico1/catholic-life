import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import pg from 'pg';
import jwt from 'jsonwebtoken';
import communityRouter from './community-routes.js';
import paymentRouter from './payment-routes.js';
import crypto from 'node:crypto';
import { promisify } from 'node:util';
const scrypt = promisify(crypto.scrypt);
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { Pool } = pg;
const app = express();
const PORT = Number(process.env.PORT || 4000);
const JWT_SECRET = process.env.JWT_SECRET;

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required. Configure server/.env');
}
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must contain at least 32 characters.');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'true'
    ? { rejectUnauthorized: true }
    : undefined
});

app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);

    const allowed = (process.env.APP_ORIGIN || '')
      .split(',')
      .map(value => value.trim())
      .filter(Boolean);

    const localDevelopment =
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

    if (localDevelopment || allowed.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Origin is not allowed by CORS.'));
  }
}));
app.use(express.json({ limit: '7mb', verify(req, _res, buffer) { req.rawBody = Buffer.from(buffer); } }));

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false
});

// Separate protection for password login.
// Successful logins do not consume the failed-attempt allowance.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    error: 'Too many unsuccessful login attempts. Please wait 15 minutes before trying again.'
  }
});

const hash = value =>
  crypto.createHash('sha256').update(value).digest('hex');

function normalisePhone(value) {
  if (typeof value !== 'string') return null;
  const phone = value.replace(/[\s()-]/g, '');
  return /^\+[1-9]\d{7,14}$/.test(phone) ? phone : null;
}

async function sendSms(phone, message) {
  const apiKey = process.env.AFRICASTALKING_API_KEY;
  const username = process.env.AFRICASTALKING_USERNAME || 'sandbox';
  const baseUrl = (
    process.env.AFRICASTALKING_BASE_URL ||
    'https://api.sandbox.africastalking.com'
  ).replace(/\/+$/, '');

  if (!apiKey) {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[DEVELOPMENT OTP] ${phone}: ${message}`);
      return;
    }
    throw new Error("Africa's Talking API key is not configured.");
  }

  const body = new URLSearchParams({
    username,
    to: phone,
    message
  });

  const response = await fetch(
    `${baseUrl}/version1/messaging`,
    {
      method: 'POST',
      headers: {
        apiKey,
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body
    }
  );

  const responseText = await response.text();
  let result;

  try {
    result = JSON.parse(responseText);
  } catch {
    console.error("Africa's Talking returned an invalid response.");
    throw new Error('SMS provider returned an invalid response.');
  }

  if (!response.ok) {
    console.error("Africa's Talking request failed:", response.status);
    throw new Error('SMS provider rejected the verification request.');
  }

  const recipients = result?.SMSMessageData?.Recipients || [];

  if (!recipients.length) {
    console.error("Africa's Talking returned no recipient status.");
    throw new Error('SMS provider did not confirm the message request.');
  }

  const accepted = recipients.some(
    recipient => [100, 101, 102].includes(Number(recipient.statusCode))
  );

  if (!accepted) {
    console.error(
      "Africa's Talking SMS status:",
      recipients.map(r => ({
        statusCode: r.statusCode,
        status: r.status
      }))
    );
    throw new Error('Africa\'s Talking did not accept the verification SMS.');
  }

  console.log("Africa's Talking accepted the sandbox SMS request.");
}

function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Please sign in again.' });
  }
}

app.use('/api/community', communityRouter(pool, authenticate));
app.use('/api/payments', paymentRouter(pool));

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'Catholic Life API', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'unavailable', database: 'disconnected' });
  }
});

async function makePasswordHash(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await scrypt(password, salt, 64);
  return `${salt}:${Buffer.from(derived).toString('hex')}`;
}

async function verifyPassword(password, stored) {
  if (typeof stored !== 'string' || !stored.includes(':')) return false;
  const [salt, savedHex] = stored.split(':');
  const derived = Buffer.from(await scrypt(password, salt, 64));
  const saved = Buffer.from(savedHex, 'hex');
  return saved.length === derived.length && crypto.timingSafeEqual(saved, derived);
}

function issueToken(user) {
  return jwt.sign({ userId: user.id, phone: user.phone }, JWT_SECRET, { expiresIn: '30d' });
}

app.post('/api/auth/register', otpLimiter, async (req, res) => {
  try {
    const fullName = String(req.body?.full_name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const country = String(req.body?.country || '').trim();
    const phone = normalisePhone(req.body?.phone);
    const profilePhoto = req.body?.profile_photo || null;
    if (fullName.length < 2 || fullName.length > 120) return res.status(400).json({ error: 'Enter your full name.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) return res.status(400).json({ error: 'Enter a valid email address.' });
    if (password.length < 8 || password.length > 200) return res.status(400).json({ error: 'Password must contain at least 8 characters.' });
    if (!country || country.length > 100 || !phone) return res.status(400).json({ error: 'Select your country and enter a valid international phone number.' });
    if (profilePhoto && (typeof profilePhoto !== 'string' || profilePhoto.length > 5_000_000 || !profilePhoto.startsWith('data:image/'))) return res.status(400).json({ error: 'Profile photo is too large or has an unsupported format. Choose a smaller image.' });
    const passwordHash = await makePasswordHash(password);
    const result = await pool.query(
      `INSERT INTO users(phone, full_name, email, country, password_hash, profile_photo)
       VALUES($1,$2,$3,$4,$5,$6)
       RETURNING id, phone, full_name, email, country, profile_photo`,
      [phone, fullName, email, country, passwordHash, profilePhoto]
    );
    const user = result.rows[0];
    await pool.query('INSERT INTO user_preferences(user_id) VALUES($1) ON CONFLICT(user_id) DO NOTHING', [user.id]);
    res.status(201).json({ message: 'Account created.', token: issueToken(user), user });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'An account with this email address or phone number already exists. Please log in instead.' });
    console.error('Account registration failed:', error.message);
    res.status(500).json({ error: 'Account registration failed. Check the server configuration and try again.' });
  }
});

app.post('/api/auth/login', loginLimiter, async (req, res) => {
  try {
    const rawIdentifier =
      typeof req.body?.identifier === 'string'
        ? req.body.identifier.trim()
        : typeof req.body?.email === 'string'
          ? req.body.email.trim()
          : '';

    const password = String(req.body?.password || '');

    if (!rawIdentifier || !password) {
      return res.status(400).json({
        error: 'Enter your email address or phone number and password.'
      });
    }

    const isPhone = rawIdentifier.startsWith('+');
    const phone = isPhone ? normalisePhone(rawIdentifier) : null;
    const email = isPhone ? null : rawIdentifier.toLowerCase();

    if (isPhone && !phone) {
      return res.status(400).json({
        error: 'Enter a valid international phone number.'
      });
    }

    if (!isPhone && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255)) {
      return res.status(400).json({
        error: 'Enter a valid email address or international phone number.'
      });
    }

    const result = await pool.query(
      `SELECT id, phone, full_name, email, country, password_hash
       FROM users
       WHERE ($1::text IS NOT NULL AND email = $1)
          OR ($2::text IS NOT NULL AND phone = $2)
       LIMIT 1`,
      [email, phone]
    );

    const user = result.rows[0];

    if (!user || !(await verifyPassword(password, user.password_hash))) {
      return res.status(401).json({
        error: 'Email address or password is incorrect.'
      });
    }

    delete user.password_hash;
    res.json({ message: 'Signed in.', token: issueToken(user), user });
  } catch (error) {
    console.error('Sign-in failed:', error.message);
    res.status(500).json({ error: 'Sign-in could not be completed.' });
  }
});

app.post('/api/auth/request-otp', otpLimiter, async (req, res) => {
  try {
    const phone = normalisePhone(req.body?.phone);
    if (!phone) {
      return res.status(400).json({
        error: 'Enter a valid phone number with country code, e.g. +2348012345678.'
      });
    }

    const recent = await pool.query(
      `SELECT COUNT(*)::int AS count FROM otp_codes
       WHERE phone = $1 AND created_at > NOW() - INTERVAL '15 minutes'`,
      [phone]
    );

    if (recent.rows[0].count >= 3) {
      return res.status(429).json({ error: 'Too many codes requested. Try again later.' });
    }

    const code = crypto.randomInt(100000, 1000000).toString();

    await pool.query(
      `INSERT INTO otp_codes(phone, code_hash, expires_at)
       VALUES($1, $2, NOW() + INTERVAL '5 minutes')`,
      [phone, hash(code)]
    );

    await sendSms(phone, `Your Catholic Life verification code is ${code}. It expires in 5 minutes.`);

    res.json({ message: 'Verification code sent. Check your phone.' });
  } catch (error) {
    console.error('OTP request failed:', error.message);
    res.status(500).json({ error: 'Could not send verification code.' });
  }
});

app.post('/api/auth/verify-otp', otpLimiter, async (req, res) => {
  const phone = normalisePhone(req.body?.phone);
  const code = String(req.body?.code || '').trim();

  if (!phone || !/^\d{6}$/.test(code)) {
    return res.status(400).json({ error: 'Enter your phone number and six-digit code.' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const result = await client.query(
      `SELECT * FROM otp_codes
       WHERE phone = $1 AND consumed_at IS NULL
       ORDER BY created_at DESC
       LIMIT 1 FOR UPDATE`,
      [phone]
    );

    const record = result.rows[0];

    if (!record || new Date(record.expires_at) < new Date() || record.attempts >= 5) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Code expired or invalid. Request a new code.' });
    }

    if (record.code_hash !== hash(code)) {
      await client.query(
        'UPDATE otp_codes SET attempts = attempts + 1 WHERE id = $1',
        [record.id]
      );
      await client.query('COMMIT');
      return res.status(400).json({ error: 'Incorrect verification code.' });
    }

    await client.query(
      'UPDATE otp_codes SET consumed_at = NOW() WHERE id = $1',
      [record.id]
    );

    const userResult = await client.query(
      `INSERT INTO users(phone, phone_verified_at)
       VALUES($1, NOW())
       ON CONFLICT(phone) DO UPDATE
       SET phone_verified_at = NOW(), updated_at = NOW()
       RETURNING id, phone, full_name, email, country`,
      [phone]
    );

    const user = userResult.rows[0];

    await client.query(
      `INSERT INTO user_preferences(user_id)
       VALUES($1) ON CONFLICT(user_id) DO NOTHING`,
      [user.id]
    );

    await client.query('COMMIT');

    const token = jwt.sign(
      { userId: user.id, phone: user.phone },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({ message: 'Phone verified.', token, user });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('OTP verification failed:', error.message);
    res.status(500).json({ error: 'Verification could not be completed.' });
  } finally {
    client.release();
  }
});

app.get('/api/me', authenticate, async (req, res) => {
  const result = await pool.query(
    `SELECT id, phone, full_name, email, country, phone_verified_at, created_at
     FROM users WHERE id = $1`,
    [req.user.userId]
  );

  if (!result.rowCount) return res.status(404).json({ error: 'Account not found.' });
  res.json({ user: result.rows[0] });
});

app.patch('/api/me', authenticate, async (req, res) => {
  const { full_name, email, country } = req.body || {};

  if (full_name !== undefined &&
      (typeof full_name !== 'string' || full_name.length > 120)) {
    return res.status(400).json({ error: 'Invalid full name.' });
  }
  if (email !== undefined &&
      (typeof email !== 'string' || email.length > 255)) {
    return res.status(400).json({ error: 'Invalid email.' });
  }
  if (country !== undefined &&
      (typeof country !== 'string' || country.length > 100)) {
    return res.status(400).json({ error: 'Invalid country.' });
  }

  const result = await pool.query(
    `UPDATE users SET
       full_name = COALESCE($1, full_name),
       email = COALESCE($2, email),
       country = COALESCE($3, country),
       updated_at = NOW()
     WHERE id = $4
     RETURNING id, phone, full_name, email, country`,
    [full_name ?? null, email ?? null, country ?? null, req.user.userId]
  );

  res.json({ user: result.rows[0] });
});


app.get('/api/me/preferences', authenticate, async (req, res) => {
  try {
    await pool.query(
      'INSERT INTO user_preferences(user_id) VALUES($1) ON CONFLICT(user_id) DO NOTHING',
      [req.user.userId]
    );

    const result = await pool.query(
      `SELECT daily_reminder, morning_prayer, evening_prayer,
              community_updates, language
       FROM user_preferences WHERE user_id = $1`,
      [req.user.userId]
    );

    res.json({ preferences: result.rows[0] });
  } catch (error) {
    console.error('Preference retrieval failed:', error.message);
    res.status(500).json({ error: 'Could not load preferences.' });
  }
});

app.patch('/api/me/preferences', authenticate, async (req, res) => {
  const allowed = [
    'daily_reminder',
    'morning_prayer',
    'evening_prayer',
    'community_updates',
    'language'
  ];

  const body = req.body || {};
  const updates = {};

  for (const key of allowed) {
    if (body[key] !== undefined) updates[key] = body[key];
  }

  for (const key of allowed.slice(0, 4)) {
    if (updates[key] !== undefined && typeof updates[key] !== 'boolean') {
      return res.status(400).json({ error: `Invalid ${key} preference.` });
    }
  }

  if (updates.language !== undefined &&
      (typeof updates.language !== 'string' ||
       !['en', 'fr', 'es'].includes(updates.language))) {
    return res.status(400).json({ error: 'Unsupported language.' });
  }

  try {
    await pool.query(
      'INSERT INTO user_preferences(user_id) VALUES($1) ON CONFLICT(user_id) DO NOTHING',
      [req.user.userId]
    );

    const columns = {
      daily_reminder: 'daily_reminder',
      morning_prayer: 'morning_prayer',
      evening_prayer: 'evening_prayer',
      community_updates: 'community_updates',
      language: 'language'
    };

    for (const [key, value] of Object.entries(updates)) {
      await pool.query(
        `UPDATE user_preferences
         SET ${columns[key]} = $1, updated_at = NOW()
         WHERE user_id = $2`,
        [value, req.user.userId]
      );
    }

    const result = await pool.query(
      `SELECT daily_reminder, morning_prayer, evening_prayer,
              community_updates, language
       FROM user_preferences WHERE user_id = $1`,
      [req.user.userId]
    );

    res.json({ preferences: result.rows[0] });
  } catch (error) {
    console.error('Preference update failed:', error.message);
    res.status(500).json({ error: 'Could not save preferences.' });
  }
});


// Persistent novena progress
app.get('/api/me/novena-progress', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT novena_key, start_date, completed_days
       FROM novena_progress
       WHERE user_id = $1
       ORDER BY novena_key`,
      [req.user.userId]
    );
    res.json({ progress: result.rows });
  } catch (error) {
    console.error('Novena progress retrieval failed:', error.message);
    res.status(500).json({ error: 'Could not load novena progress.' });
  }
});

app.put('/api/me/novena-progress/:novenaKey', authenticate, async (req, res) => {
  const key = req.params.novenaKey;
  const days = req.body?.completed_days;
  const startDate = req.body?.start_date;

  if (!/^[a-z0-9-]{2,100}$/.test(key)) {
    return res.status(400).json({ error: 'Invalid novena identifier.' });
  }
  if (!Array.isArray(days) ||
      days.some(day => !Number.isInteger(day) || day < 1 || day > 9) ||
      new Set(days).size !== days.length) {
    return res.status(400).json({ error: 'Completed days must be unique values from 1 to 9.' });
  }
  if (startDate !== undefined &&
      (typeof startDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(startDate))) {
    return res.status(400).json({ error: 'Invalid novena start date.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO novena_progress
         (user_id, novena_key, start_date, completed_days, updated_at)
       VALUES ($1, $2, COALESCE($3::date, CURRENT_DATE), $4::integer[], NOW())
       ON CONFLICT (user_id, novena_key)
       DO UPDATE SET
         completed_days = EXCLUDED.completed_days,
         start_date = COALESCE($3::date, novena_progress.start_date),
         updated_at = NOW()
       RETURNING novena_key, start_date, completed_days`,
      [req.user.userId, key, startDate || null, days]
    );
    res.json({ progress: result.rows[0] });
  } catch (error) {
    console.error('Novena progress update failed:', error.message);
    res.status(500).json({ error: 'Could not save novena progress.' });
  }
});

// Persistent daily prayer completion
app.get('/api/me/prayer-progress', authenticate, async (req, res) => {
  const date = req.query.date;
  if (date !== undefined &&
      (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date))) {
    return res.status(400).json({ error: 'Invalid prayer date.' });
  }

  try {
    const result = await pool.query(
      `SELECT prayer_key, completed_on
       FROM prayer_progress
       WHERE user_id = $1
         AND completed_on = COALESCE($2::date, CURRENT_DATE)
       ORDER BY prayer_key`,
      [req.user.userId, date || null]
    );
    res.json({ completed: result.rows });
  } catch (error) {
    console.error('Prayer progress retrieval failed:', error.message);
    res.status(500).json({ error: 'Could not load prayer progress.' });
  }
});

app.put('/api/me/prayer-progress/:prayerKey', authenticate, async (req, res) => {
  const key = req.params.prayerKey;
  const completed = req.body?.completed;
  const date = req.body?.completed_on;

  if (!['morning', 'afternoon', 'evening', 'night'].includes(key)) {
    return res.status(400).json({ error: 'Invalid daily prayer period.' });
  }
  if (typeof completed !== 'boolean') {
    return res.status(400).json({ error: 'A completed boolean is required.' });
  }
  if (date !== undefined &&
      (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date))) {
    return res.status(400).json({ error: 'Invalid prayer date.' });
  }

  try {
    if (completed) {
      await pool.query(
        `INSERT INTO prayer_progress (user_id, prayer_key, completed_on)
         VALUES ($1, $2, COALESCE($3::date, CURRENT_DATE))
         ON CONFLICT (user_id, prayer_key, completed_on) DO NOTHING`,
        [req.user.userId, key, date || null]
      );
    } else {
      await pool.query(
        `DELETE FROM prayer_progress
         WHERE user_id = $1 AND prayer_key = $2
           AND completed_on = COALESCE($3::date, CURRENT_DATE)`,
        [req.user.userId, key, date || null]
      );
    }
    res.json({ prayer_key: key, completed, completed_on: date || null });
  } catch (error) {
    console.error('Prayer progress update failed:', error.message);
    res.status(500).json({ error: 'Could not save prayer progress.' });
  }
});

// Community intentions: only approved requests appear in the public feed.
app.get('/api/intentions', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, category,
              CASE WHEN is_anonymous THEN 'Anonymous'
                   ELSE COALESCE(display_name, 'A fellow Catholic') END AS name,
              message, is_anonymous AS anonymous, prayer_count AS prayers,
              created_at
       FROM prayer_intentions
       WHERE moderation_status = 'approved'
       ORDER BY created_at DESC
       LIMIT 100`
    );
    res.json({ intentions: result.rows });
  } catch (error) {
    console.error('Community intentions retrieval failed:', error.message);
    res.status(500).json({ error: 'Could not load prayer intentions.' });
  }
});

app.post('/api/intentions', authenticate, async (req, res) => {
  const category = req.body?.category;
  const message = req.body?.message;
  const anonymous = req.body?.anonymous !== false;
  const name = req.body?.name;

  const allowedCategories = [
    'Family', 'Health', 'Employment', 'Thanksgiving',
    'Guidance', 'Other'
  ];

  if (typeof category !== 'string' || !allowedCategories.includes(category)) {
    return res.status(400).json({ error: 'Choose a valid intention category.' });
  }
  if (typeof message !== 'string' ||
      message.trim().length < 10 || message.trim().length > 1000) {
    return res.status(400).json({ error: 'Your intention must contain 10 to 1000 characters.' });
  }
  if (!anonymous && name !== undefined &&
      (typeof name !== 'string' || name.trim().length > 120)) {
    return res.status(400).json({ error: 'Invalid display name.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO prayer_intentions
         (user_id, category, display_name, message, is_anonymous, moderation_status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING id, category, message, is_anonymous AS anonymous,
                 moderation_status, created_at`,
      [
        req.user.userId,
        category,
        anonymous ? null : (name?.trim() || 'A fellow Catholic'),
        message.trim(),
        anonymous
      ]
    );
    res.status(201).json({
      intention: result.rows[0],
      message: 'Your prayer intention has been submitted for review.'
    });
  } catch (error) {
    console.error('Intention submission failed:', error.message);
    res.status(500).json({ error: 'Could not submit your prayer intention.' });
  }
});

app.post('/api/intentions/:id/pray', authenticate, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Invalid intention.' });
  }

  const db = await pool.connect();
  try {
    await db.query('BEGIN');
    const intention = await db.query(
      `SELECT id FROM prayer_intentions
       WHERE id = $1 AND moderation_status = 'approved'
       FOR UPDATE`,
      [id]
    );
    if (!intention.rowCount) {
      await db.query('ROLLBACK');
      return res.status(404).json({ error: 'This intention is not available.' });
    }

    const inserted = await db.query(
      `INSERT INTO intention_prayers (intention_id, user_id)
       VALUES ($1, $2)
       ON CONFLICT (intention_id, user_id) DO NOTHING
       RETURNING id`,
      [id, req.user.userId]
    );

    if (inserted.rowCount) {
      await db.query(
        'UPDATE prayer_intentions SET prayer_count = prayer_count + 1 WHERE id = $1',
        [id]
      );
    }

    const count = await db.query(
      'SELECT prayer_count FROM prayer_intentions WHERE id = $1',
      [id]
    );
    await db.query('COMMIT');
    res.json({
      prayed: true,
      already_prayed: !inserted.rowCount,
      prayers: count.rows[0].prayer_count
    });
  } catch (error) {
    await db.query('ROLLBACK');
    console.error('Prayer acknowledgement failed:', error.message);
    res.status(500).json({ error: 'Could not record your prayer.' });
  } finally {
    db.release();
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Unexpected server error.' });
});

async function start() {
  const thisFile = fileURLToPath(import.meta.url);
  const schemaPath = path.resolve(path.dirname(thisFile), '../sql/schema.sql');
  const schema = await fs.readFile(schemaPath, 'utf8');

  await pool.query(schema);

  app.listen(PORT, () => {
    console.log(`Catholic Life API running at http://localhost:${PORT}`);
  });
}

start().catch(error => {
  console.error('Server startup failed:', error.message);
  process.exit(1);
});
