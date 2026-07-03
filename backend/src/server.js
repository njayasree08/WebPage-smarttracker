import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import initSqlJs from 'sql.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const isProduction = process.env.NODE_ENV === 'production';
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET && isProduction) {
  throw new Error('JWT_SECRET environment variable is required in production.');
}

const effectiveJwtSecret = JWT_SECRET || 'dev-secret-change-me';
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin not allowed by CORS.'));
  },
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));

// ── SQLite setup ──────────────────────────────────────────────────────────────
let db;
const DB_PATH = './expense-tracker.db';

async function initDatabase() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    db = new SQL.Database(fs.readFileSync(DB_PATH));
    console.log('SQLite database loaded from disk.');
  } else {
    db = new SQL.Database();
    console.log('New SQLite database created in memory.');
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      date TEXT NOT NULL,
      merchant TEXT NOT NULL,
      category TEXT NOT NULL,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'INR',
      description TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Add currency column if missing (migration for existing DBs)
  try {
    db.run(`ALTER TABLE transactions ADD COLUMN currency TEXT NOT NULL DEFAULT 'INR'`);
  } catch (_) { /* column already exists */ }

  db.run(`
    CREATE TABLE IF NOT EXISTS trips (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      destination TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      budget REAL NOT NULL DEFAULT 0,
      spent REAL NOT NULL DEFAULT 0,
      purpose TEXT,
      policy TEXT,
      approver TEXT,
      notes TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  saveDatabase();
}

function saveDatabase() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

// ── Seed helpers ──────────────────────────────────────────────────────────────
function seedTransactionsForUser(userId) {
  const now = new Date().toISOString();
  const txns = [
    { date:'2026-06-28', merchant:'Swiggy Food Delivery',    category:'Food',          type:'expense', amount:450,   currency:'INR', description:'Dinner order - Biryani' },
    { date:'2026-06-27', merchant:'Reliance Fresh',          category:'Groceries',     type:'expense', amount:1850,  currency:'INR', description:'Weekly groceries' },
    { date:'2026-06-26', merchant:'Ola Cab',                 category:'Travel',        type:'expense', amount:320,   currency:'INR', description:'Airport to home' },
    { date:'2026-06-25', merchant:'Monthly Salary',          category:'Salary',        type:'income',  amount:85000, currency:'INR', description:'June 2026 Salary Credit' },
    { date:'2026-06-24', merchant:'BookMyShow',              category:'Entertainment', type:'expense', amount:600,   currency:'INR', description:'Movie tickets for 2' },
    { date:'2026-06-23', merchant:'Apollo Pharmacy',         category:'Healthcare',    type:'expense', amount:890,   currency:'INR', description:'Monthly medicines' },
    { date:'2026-06-22', merchant:'Airtel Prepaid',          category:'Utilities',     type:'expense', amount:599,   currency:'INR', description:'Mobile recharge' },
    { date:'2026-06-20', merchant:'Zomato Pro Subscription', category:'Subscriptions', type:'expense', amount:299,   currency:'INR', description:'Monthly subscription' },
    { date:'2026-06-18', merchant:'Myntra Fashion',          category:'Shopping',      type:'expense', amount:2450,  currency:'INR', description:'Casual wear' },
    { date:'2026-06-15', merchant:'Freelance Project',       category:'Freelance',     type:'income',  amount:15000, currency:'INR', description:'Website design project' },
    { date:'2026-06-12', merchant:'Indian Oil Petrol Pump',  category:'Fuel',          type:'expense', amount:3200,  currency:'INR', description:'Full tank petrol' },
    { date:'2026-06-10', merchant:'Café Coffee Day',         category:'Food',          type:'expense', amount:380,   currency:'INR', description:'Coffee with friends' },
    { date:'2026-06-08', merchant:'Mumbai Local Train',      category:'Travel',        type:'expense', amount:150,   currency:'INR', description:'Monthly pass' },
    { date:'2026-06-05', merchant:'Amazon India',            category:'Shopping',      type:'expense', amount:4500,  currency:'INR', description:'Electronics accessories' },
    { date:'2026-06-02', merchant:'Rent Payment',            category:'Rent',          type:'expense', amount:18000, currency:'INR', description:'June 2026 apartment rent' },
  ];
  txns.forEach(tx => {
    db.run(
      'INSERT INTO transactions (id,user_id,date,merchant,category,type,amount,currency,description,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)',
      [randomUUID(), userId, tx.date, tx.merchant, tx.category, tx.type, tx.amount, tx.currency, tx.description, now]
    );
  });
}

function seedTripsForUser(userId) {
  const now = new Date().toISOString();
  const trips = [
    {
      title:'Mumbai Client Visit', destination:'Mumbai',
      start_date:'2026-07-10', end_date:'2026-07-14',
      status:'approved', budget:35000, spent:22400,
      purpose:'Client Meeting', policy:'Standard',
      approver:'Ramesh K.', notes:'Hotel booked',
    },
    {
      title:'Delhi Conference', destination:'Delhi',
      start_date:'2026-07-20', end_date:'2026-07-22',
      status:'pending', budget:18000, spent:0,
      purpose:'Conference', policy:'Basic',
      approver:'Pending', notes:'',
    },
    {
      title:'Bengaluru Workshop', destination:'Bengaluru',
      start_date:'2026-08-05', end_date:'2026-08-06',
      status:'approved', budget:12000, spent:8500,
      purpose:'Workshop', policy:'Standard',
      approver:'Priya S.', notes:'',
    },
  ];
  trips.forEach(t => {
    db.run(
      'INSERT INTO trips (id,user_id,title,destination,start_date,end_date,status,budget,spent,purpose,policy,approver,notes,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
      [randomUUID(), userId, t.title, t.destination, t.start_date, t.end_date, t.status, t.budget, t.spent, t.purpose, t.policy, t.approver, t.notes, now]
    );
  });
}

// ── Utilities ─────────────────────────────────────────────────────────────────
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function sanitizeUser(u) {
  return { id: u.id, name: u.name, email: u.email, createdAt: u.created_at };
}
function createToken(u) {
  return jwt.sign({ sub: u.id, email: u.email }, effectiveJwtSecret, { expiresIn: '7d' });
}
function authenticateToken(req, res, next) {
  const header = req.headers.authorization || '';
  const token  = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Authentication token missing.' });
  try {
    req.user = jwt.verify(token, effectiveJwtSecret);
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

// ── Health ────────────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// ── Download DB (authenticated) ───────────────────────────────────────────────
app.get('/api/db/download', authenticateToken, (req, res) => {
  if (!fs.existsSync(DB_PATH)) return res.status(404).json({ message: 'Database file not found.' });
  return res.sendFile(path.resolve(DB_PATH));
});

// ── Download empty/cleared DB (authenticated) ─────────────────────────────────
app.get('/api/db/download-empty', authenticateToken, asyncHandler(async (req, res) => {
  const SQL = await initSqlJs();
  const tmpDb = new SQL.Database();

  // Create schema without seeding transactions/trips so it's a cleared dataset
  tmpDb.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);

  tmpDb.run(`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      date TEXT NOT NULL,
      merchant TEXT NOT NULL,
      category TEXT NOT NULL,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'INR',
      description TEXT,
      created_at TEXT NOT NULL
    )
  `);

  tmpDb.run(`
    CREATE TABLE IF NOT EXISTS trips (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      destination TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      budget REAL NOT NULL DEFAULT 0,
      spent REAL NOT NULL DEFAULT 0,
      purpose TEXT,
      policy TEXT,
      approver TEXT,
      notes TEXT,
      created_at TEXT NOT NULL
    )
  `);

  const data = tmpDb.export();
  const buffer = Buffer.from(data);
  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader('Content-Disposition', 'attachment; filename="expense-tracker-empty.db"');
  return res.send(buffer);
}));

// ── Auth: Signup ──────────────────────────────────────────────────────────────
app.post('/api/auth/signup', asyncHandler(async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password)
    return res.status(400).json({ message: 'Name, email and password are required.' });
  if (typeof name !== 'string' || name.trim().length < 2)
    return res.status(400).json({ message: 'Name must be at least 2 characters long.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ message: 'Please provide a valid email address.' });
  if (typeof password !== 'string' || password.length < 8)
    return res.status(400).json({ message: 'Password must be at least 8 characters long.' });

  const existing = db.exec('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);
  if (existing.length > 0 && existing[0].values.length > 0)
    return res.status(409).json({ message: 'An account with this email already exists.' });

  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = {
    id: randomUUID(), name: name.trim(),
    email: email.toLowerCase(), password_hash: passwordHash,
    created_at: new Date().toISOString(),
  };
  db.run('INSERT INTO users (id,name,email,password_hash,created_at) VALUES (?,?,?,?,?)',
    [newUser.id, newUser.name, newUser.email, newUser.password_hash, newUser.created_at]);

  // Seed sample data for every new user
  seedTransactionsForUser(newUser.id);
  seedTripsForUser(newUser.id);
  saveDatabase();

  const token = createToken(newUser);
  return res.status(201).json({ token, user: sanitizeUser(newUser) });
}));

// ── Auth: Login ───────────────────────────────────────────────────────────────
app.post('/api/auth/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password)
    return res.status(400).json({ message: 'Email and password are required.' });

  const result = db.exec('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
  if (result.length === 0 || result[0].values.length === 0)
    return res.status(401).json({ message: 'Invalid email or password.' });

  const row = result[0].values[0];
  const user = { id:row[0], name:row[1], email:row[2], password_hash:row[3], created_at:row[4] };
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return res.status(401).json({ message: 'Invalid email or password.' });

  return res.json({ token: createToken(user), user: sanitizeUser(user) });
}));

// ── Auth: Me ──────────────────────────────────────────────────────────────────
app.get('/api/auth/me', authenticateToken, (req, res) => {
  const result = db.exec('SELECT * FROM users WHERE id = ?', [req.user.sub]);
  if (result.length === 0 || result[0].values.length === 0)
    return res.status(404).json({ message: 'User not found.' });
  const row = result[0].values[0];
  return res.json({ user: sanitizeUser({ id:row[0], name:row[1], email:row[2], created_at:row[4] }) });
});

// ── Transactions CRUD ─────────────────────────────────────────────────────────
app.get('/api/transactions', authenticateToken, (req, res) => {
  let result = db.exec(
    'SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC',
    [req.user.sub]
  );

  if (result.length === 0 || result[0].values.length === 0) {
    seedTransactionsForUser(req.user.sub)
    seedTripsForUser(req.user.sub)
    saveDatabase()

    result = db.exec(
      'SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC',
      [req.user.sub]
    )
  }

  if (result.length === 0) return res.json([])
  const txns = result[0].values.map(row => {
    const rawCurrency = row[7]
    const safeCurrency = (typeof rawCurrency === 'string' && /^[A-Z]{3}$/.test(rawCurrency)) ? rawCurrency : 'INR'
    return {
      id: row[0], userId: row[1], date: row[2], merchant: row[3],
      category: row[4], type: row[5], amount: row[6], currency: safeCurrency,
      description: row[8], createdAt: row[9],
    }
  })
  return res.json(txns)
});

app.post('/api/transactions', authenticateToken, (req, res) => {
  const { date, merchant, category, type, amount, currency, description } = req.body || {};
  const safeCurrency = (typeof currency === 'string' && /^[A-Z]{3}$/.test(currency.toUpperCase())) ? currency.toUpperCase() : 'INR'
  if (!date || !merchant || !category || !type || amount == null)
    return res.status(400).json({ message: 'Date, merchant, category, type, and amount are required.' });
  if (type !== 'income' && type !== 'expense')
    return res.status(400).json({ message: 'Type must be "income" or "expense".' });
  if (typeof amount !== 'number' || amount <= 0)
    return res.status(400).json({ message: 'Amount must be a positive number.' });

  const tx = {
    id: randomUUID(), user_id: req.user.sub, date, merchant, category, type,
    amount, currency: safeCurrency, description: description || '', created_at: new Date().toISOString(),
  };
  db.run(
    'INSERT INTO transactions (id,user_id,date,merchant,category,type,amount,currency,description,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)',
    [tx.id,tx.user_id,tx.date,tx.merchant,tx.category,tx.type,tx.amount,tx.currency,tx.description,tx.created_at]
  );
  saveDatabase();
  return res.status(201).json({ id:tx.id, userId:tx.user_id, date:tx.date, merchant:tx.merchant, category:tx.category, type:tx.type, amount:tx.amount, currency:tx.currency, description:tx.description, createdAt:tx.created_at });
});

app.put('/api/transactions/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const existing = db.exec('SELECT * FROM transactions WHERE id = ? AND user_id = ?', [id, req.user.sub]);
  if (existing.length === 0 || existing[0].values.length === 0)
    return res.status(404).json({ message: 'Transaction not found.' });

  const { date, merchant, category, type, amount, currency, description } = req.body || {};
  const safeCurrency = (currency && typeof currency === 'string' && /^[A-Z]{3}$/.test(currency.toUpperCase())) ? currency.toUpperCase() : undefined
  const updates = []; const values = [];
  if (date        !== undefined) { updates.push('date = ?');        values.push(date);        }
  if (merchant    !== undefined) { updates.push('merchant = ?');    values.push(merchant);    }
  if (category    !== undefined) { updates.push('category = ?');    values.push(category);    }
  if (type        !== undefined) { updates.push('type = ?');        values.push(type);        }
  if (amount      !== undefined) { updates.push('amount = ?');      values.push(amount);      }
  if (safeCurrency !== undefined) { updates.push('currency = ?');    values.push(safeCurrency);    }
  if (description !== undefined) { updates.push('description = ?'); values.push(description); }
  if (updates.length === 0) return res.status(400).json({ message: 'No fields to update.' });

  values.push(id, req.user.sub);
  db.run(`UPDATE transactions SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`, values);
  saveDatabase();

  const r = db.exec('SELECT * FROM transactions WHERE id = ?', [id]);
  const row = r[0].values[0];
  return res.json({ id:row[0], userId:row[1], date:row[2], merchant:row[3], category:row[4], type:row[5], amount:row[6], currency:row[7] || 'INR', description:row[8], createdAt:row[9] });
});

app.delete('/api/transactions/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const existing = db.exec('SELECT id FROM transactions WHERE id = ? AND user_id = ?', [id, req.user.sub]);
  if (existing.length === 0 || existing[0].values.length === 0)
    return res.status(404).json({ message: 'Transaction not found.' });
  db.run('DELETE FROM transactions WHERE id = ? AND user_id = ?', [id, req.user.sub]);
  saveDatabase();
  return res.json({ message: 'Transaction deleted successfully.' });
});

// ── Trips CRUD ────────────────────────────────────────────────────────────────
function rowToTrip(row) {
  return {
    id:row[0], userId:row[1], title:row[2], destination:row[3],
    startDate:row[4], endDate:row[5], status:row[6],
    budget:row[7], spent:row[8], purpose:row[9],
    policy:row[10], approver:row[11], notes:row[12], createdAt:row[13],
  };
}

app.get('/api/trips', authenticateToken, (req, res) => {
  const result = db.exec('SELECT * FROM trips WHERE user_id = ? ORDER BY start_date ASC', [req.user.sub]);
  if (result.length === 0) return res.json([]);
  return res.json(result[0].values.map(rowToTrip));
});

app.post('/api/trips', authenticateToken, (req, res) => {
  const { title, destination, start_date, end_date, status = 'pending', budget = 0, spent = 0, purpose = '', policy = '', approver = '', notes = '' } = req.body || {};
  if (!title || !destination || !start_date || !end_date)
    return res.status(400).json({ message: 'Title, destination, start_date and end_date are required.' });

  const trip = {
    id: randomUUID(), user_id: req.user.sub, title, destination,
    start_date, end_date, status, budget, spent, purpose, policy, approver, notes,
    created_at: new Date().toISOString(),
  };
  db.run(
    'INSERT INTO trips (id,user_id,title,destination,start_date,end_date,status,budget,spent,purpose,policy,approver,notes,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
    [trip.id,trip.user_id,trip.title,trip.destination,trip.start_date,trip.end_date,trip.status,trip.budget,trip.spent,trip.purpose,trip.policy,trip.approver,trip.notes,trip.created_at]
  );
  saveDatabase();
  return res.status(201).json({ id:trip.id, userId:trip.user_id, title:trip.title, destination:trip.destination, startDate:trip.start_date, endDate:trip.end_date, status:trip.status, budget:trip.budget, spent:trip.spent, purpose:trip.purpose, policy:trip.policy, approver:trip.approver, notes:trip.notes, createdAt:trip.created_at });
});

app.put('/api/trips/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const existing = db.exec('SELECT id FROM trips WHERE id = ? AND user_id = ?', [id, req.user.sub]);
  if (existing.length === 0 || existing[0].values.length === 0)
    return res.status(404).json({ message: 'Trip not found.' });

  const fields = ['title','destination','start_date','end_date','status','budget','spent','purpose','policy','approver','notes'];
  const updates = []; const values = [];
  fields.forEach(f => {
    if (req.body[f] !== undefined) { updates.push(`${f} = ?`); values.push(req.body[f]); }
  });
  if (updates.length === 0) return res.status(400).json({ message: 'No fields to update.' });

  values.push(id, req.user.sub);
  db.run(`UPDATE trips SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`, values);
  saveDatabase();

  const r = db.exec('SELECT * FROM trips WHERE id = ?', [id]);
  return res.json(rowToTrip(r[0].values[0]));
});

app.delete('/api/trips/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const existing = db.exec('SELECT id FROM trips WHERE id = ? AND user_id = ?', [id, req.user.sub]);
  if (existing.length === 0 || existing[0].values.length === 0)
    return res.status(404).json({ message: 'Trip not found.' });
  db.run('DELETE FROM trips WHERE id = ? AND user_id = ?', [id, req.user.sub]);
  saveDatabase();
  return res.json({ message: 'Trip deleted successfully.' });
});

// ── Fallback / Error handlers ─────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ message: 'Route not found.' }));
app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  console.error('Unhandled error:', error);
  const statusCode = error.statusCode || error.status || 500;
  const message = statusCode >= 500 ? 'Internal server error.' : (error.message || 'Request failed.');
  return res.status(statusCode).json({ message });
});

// ── Start ─────────────────────────────────────────────────────────────────────
initDatabase().then(() => {
  if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
      console.log(`\n✓ EXPENSION API running on http://localhost:${PORT}`);
      console.log(`  Register a new account to get 15 sample transactions + 3 sample trips.\n`);
    });
  }
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});

export { app };
