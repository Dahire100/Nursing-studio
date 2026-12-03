import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectMongoAtlas, isDbConnected } from './db';
import { UserModel } from './models/User';
import { ProgressModel } from './models/Progress';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(express.json({ limit: '1mb' }));

// CORS headers for local Vite dev server
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

// Health check
app.get('/api/health', async (_req, res) => {
  await connectMongoAtlas();
  res.json({
    ok: true,
    service: 'nursing-studio-api',
    database: isDbConnected() ? 'connected' : 'not_configured',
  });
});

// Create Account (Sign Up)
app.post('/api/auth/signup', async (req, res) => {
  await connectMongoAtlas();
  if (!isDbConnected()) {
    res.status(503).json({
      error: 'MongoDB Atlas is not connected. Set MONGODB_URI in your .env file.',
    });
    return;
  }

  const { fullName, identifier, password, qualification, institution } = req.body || {};
  const cleanId = typeof identifier === 'string' ? identifier.trim().toLowerCase() : '';
  const cleanName = typeof fullName === 'string' ? fullName.trim() : '';

  if (!cleanName || !cleanId || typeof password !== 'string' || password.length < 4) {
    res.status(400).json({
      error: 'Full name, ID/email, and a password (min 4 characters) are required.',
    });
    return;
  }

  try {
    const existing = await UserModel.findOne({ identifier: cleanId });
    if (existing) {
      res.status(409).json({
        error: 'An account with this ID/Email already exists. Please Sign In instead.',
      });
      return;
    }

    const user = await UserModel.create({
      fullName: cleanName,
      identifier: cleanId,
      passwordHash: hashPassword(password),
      qualification: qualification || 'BSC',
      institution: institution?.trim() || 'Nursing Studio — Clinical Education Center',
    });

    res.status(201).json({
      user: {
        fullName: user.fullName,
        identifier: user.identifier,
        qualification: user.qualification,
        institution: user.institution,
      },
    });
  } catch (err) {
    console.error('[POST /api/auth/signup]', err);
    res.status(500).json({ error: 'Failed to create account in MongoDB Atlas.' });
  }
});

// Sign In
app.post('/api/auth/signin', async (req, res) => {
  await connectMongoAtlas();
  if (!isDbConnected()) {
    res.status(503).json({
      error: 'MongoDB Atlas is not connected. Set MONGODB_URI in your .env file.',
    });
    return;
  }

  const { identifier, password } = req.body || {};
  const cleanId = typeof identifier === 'string' ? identifier.trim().toLowerCase() : '';

  if (!cleanId || typeof password !== 'string') {
    res.status(400).json({ error: 'ID/email and password are required.' });
    return;
  }

  try {
    const user = await UserModel.findOne({ identifier: cleanId });
    if (!user) {
      res.status(404).json({
        error: 'No account found for that ID/Email. Please create an account first.',
      });
      return;
    }

    if (!verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Incorrect password. Please try again.' });
      return;
    }

    res.json({
      user: {
        fullName: user.fullName,
        identifier: user.identifier,
        qualification: user.qualification,
        institution: user.institution,
      },
    });
  } catch (err) {
    console.error('[POST /api/auth/signin]', err);
    res.status(500).json({ error: 'Failed to sign in.' });
  }
});

// Get Student Progress from MongoDB Atlas
app.get('/api/progress/:identifier', async (req, res) => {
  await connectMongoAtlas();
  if (!isDbConnected()) {
    res.status(503).json({ error: 'MongoDB Atlas not configured.' });
    return;
  }

  const cleanId = req.params.identifier.trim().toLowerCase();
  try {
    const doc = await ProgressModel.findOne({ identifier: cleanId });
    if (!doc) {
      res.status(404).json({ error: 'No saved progress found.' });
      return;
    }
    res.json({ progress: doc.progress });
  } catch (err) {
    console.error('[GET /api/progress]', err);
    res.status(500).json({ error: 'Failed to load progress.' });
  }
});

// Save / Upsert Student Progress to MongoDB Atlas
app.put('/api/progress/:identifier', async (req, res) => {
  await connectMongoAtlas();
  if (!isDbConnected()) {
    res.status(503).json({ error: 'MongoDB Atlas not configured.' });
    return;
  }

  const cleanId = req.params.identifier.trim().toLowerCase();
  const { progress } = req.body || {};
  if (!progress || typeof progress !== 'object') {
    res.status(400).json({ error: 'Valid progress payload is required.' });
    return;
  }

  try {
    await ProgressModel.findOneAndUpdate(
      { identifier: cleanId },
      { identifier: cleanId, progress },
      { upsert: true, new: true }
    );
    res.json({ ok: true });
  } catch (err) {
    console.error('[PUT /api/progress]', err);
    res.status(500).json({ error: 'Failed to save progress.' });
  }
});

// Serve built Vite frontend in production when dist/ is present (e.g. Render fullstack deploy)
const distDir = path.resolve(__dirname, '../dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

connectMongoAtlas().then((conn) => {
  if (conn) {
    console.log('[MongoDB Atlas] Connected successfully.');
  } else {
    console.warn(
      '[MongoDB Atlas] Running without DB connection — set MONGODB_URI in .env to enable Atlas persistence.'
    );
  }
  app.listen(PORT, () => {
    console.log(`[Nursing Studio API] Listening on http://localhost:${PORT}`);
  });
});
