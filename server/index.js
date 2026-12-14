require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const User = require('./models/User');
const BANK = require('./data/bank.json');

const { MONGODB_URI, JWT_SECRET, PORT = 4000 } = process.env;
if (!MONGODB_URI || !JWT_SECRET) throw new Error('Set MONGODB_URI and JWT_SECRET');

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, '../client')));
app.use('/api', rateLimit({ windowMs: 60_000, limit: 120 }));
const authLimit = rateLimit({ windowMs: 15 * 60_000, limit: 20 });

const fail = (res, status, error) => res.status(status).json({ error });
const pub = u => ({ name: u.name, xp: u.xp, coins: u.coins, best: u.best });
const session = u => ({ user: pub(u), token: jwt.sign({ id: u.id }, JWT_SECRET, { expiresIn: '7d' }) });

app.post('/api/register', authLimit, async (req, res) => {
  const { name, email, password } = req.body || {};
  if (![name, email, password].every(v => typeof v === 'string') || !/^\w{3,20}$/.test(name) ||
      !/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || password.length > 72)
    return fail(res, 400, 'Use a 3–20 character username, a valid email and an 8+ character password.');
  try {
    res.json(session(await User.create({ name, email, password: await bcrypt.hash(password, 12) })));
  } catch (e) {
    if (e.code === 11000) return fail(res, 409, 'That username or email is already registered.');
    throw e;
  }
});

app.post('/api/login', authLimit, async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') return fail(res, 400, 'Enter email and password.');
  const u = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!u || !(await bcrypt.compare(password, u.password))) return fail(res, 401, 'Wrong email or password.');
  res.json(session(u));
});

app.get('/api/leaderboard', async (req, res) => {
  res.json(await User.find().sort({ xp: -1 }).limit(10).select('name xp -_id'));
});

// Everything below needs a valid token.
app.use('/api', async (req, res, next) => {
  try {
    const { id } = jwt.verify((req.headers.authorization || '').slice(7), JWT_SECRET);
    req.user = await User.findById(id);
  } catch { req.user = null; }
  if (!req.user) return fail(res, 401, 'Please log in.');
  next();
});

app.get('/api/me', (req, res) => res.json(pub(req.user)));

app.post('/api/run', async (req, res) => {
  const { subject, diff } = req.body || {};
  if (!Object.hasOwn(BANK, subject) || ![0, 1, 2, 3].includes(diff)) return fail(res, 400, 'Pick a subject and difficulty.');
  req.user.run = { subject, diff, floor: 0, check: 0, streak: 0, asked: 0, current: null, bonus: false };
  await req.user.save();
  res.json({ ok: true });
});

app.post('/api/question', async (req, res) => {
  const run = req.user.run;
  if (!run || run.floor >= 10) return fail(res, 409, 'Start a new adventure.');
  // An unanswered question is returned again, so players cannot skip or reset the timer.
  if (!run.current) {
    const list = BANK[run.subject];
    const index = (run.diff * 2 + run.asked) % list.length;
    const options = list[index].split(';').slice(1, 5).sort(() => Math.random() - 0.5);
    const seconds = run.floor === 9 ? 15 : 25;
    run.current = { index, options, seconds, deadline: Date.now() + seconds * 1000 };
    run.asked++;
    req.user.markModified('run');
    await req.user.save();
  }
  const { index, options, deadline } = run.current;
  res.json({ q: BANK[run.subject][index].split(';')[0], options, asked: run.asked, boss: run.floor === 9,
    seconds: Math.max(1, Math.ceil((deadline - Date.now()) / 1000)) });
});

app.post('/api/answer', async (req, res) => {
  // Atomically claim the question so it cannot be scored twice.
  const u = await User.findOneAndUpdate({ _id: req.user._id, 'run.current.options': { $exists: true } },
    { $set: { 'run.current': null } });
  if (!u) return fail(res, 409, 'There is no open question.');
  const run = u.run;
  const { index, deadline } = run.current;
  const parts = BANK[run.subject][index].split(';');
  const late = Date.now() > deadline + 2000; // small network allowance
  const ok = !late && req.body?.choice === parts[1];
  let msg, reached = false;
  if (ok) {
    run.streak++;
    const bonus = run.streak % 3 ? 0 : 15;
    const xp = (10 + run.diff * 5) * (run.floor === 9 ? 2 : 1) + bonus;
    u.xp += xp; u.coins += 5; run.floor++;
    msg = `Correct! +${xp} XP.`;
    if (run.floor === 5 && run.check < 5) { run.check = 5; run.bonus = reached = true; msg += ' Checkpoint saved.'; }
    if (run.floor === 10) {
      const gift = 50 + Math.floor(Math.random() * 101);
      u.coins += gift; msg += ` Summit reached! Mystery box: ${gift} coins.`;
    }
  } else {
    run.streak = 0;
    run.floor = Math.max(run.check, run.floor - 1);
    msg = late || req.body?.choice === null ? 'Time ran out.' : 'Not quite.';
  }
  run.current = null;
  u.best = Math.max(u.best, run.floor);
  u.markModified('run');
  await u.save();
  res.json({ right: parts[1], msg: `${msg} ${parts[5]}`, floor: run.floor, reached, user: pub(u) });
});

app.post('/api/bubbles', async (req, res) => {
  const won = Math.min(40, Math.max(0, Math.floor(Number(req.body?.score) || 0)));
  const u = await User.findOneAndUpdate({ _id: req.user._id, 'run.bonus': true },
    { $set: { 'run.bonus': false }, $inc: { coins: won } }, { new: true });
  if (!u) return fail(res, 409, 'No reward to claim.');
  res.json({ won, user: pub(u) });
});

app.use((err, req, res, next) => { console.error(err); fail(res, err.status || 500, 'Something went wrong.'); });

mongoose.connect(MONGODB_URI).then(() => app.listen(PORT, () => console.log(`http://localhost:${PORT}`)));
