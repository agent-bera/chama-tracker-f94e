const express = require('express');
const path = require('path');
const store = require('./lib/store');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const members = store.collection('members');
const contributions = store.collection('contributions');
const meetings = store.collection('meetings');

const SEED_MEMBERS = [
  { name: 'Alice Wanjiku', phone: '+254712345678', email: 'alice@example.com' },
  { name: 'Bob Kiplagat', phone: '+254723456789', email: 'bob@example.com' },
  { name: 'Carol Otieno', phone: '+254734567890', email: 'carol@example.com' }
];

const SEED_CONTRIBUTIONS = [
  { member_id: 1, amount: 5000, date: '2025-03-01' },
  { member_id: 2, amount: 3000, date: '2025-03-01' },
  { member_id: 3, amount: 4000, date: '2025-03-01' }
];

const SEED_MEETINGS = [
  { date: '2025-01-15', venue: 'Nairobi Community Hall' },
  { date: '2025-02-12', venue: 'Mombasa Boardroom' },
  { date: '2025-03-10', venue: 'Kisumu Library' }
];

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.get('/api/members', async (req, res) => {
  try {
    const all = await members.list();
    const safe = all.map(({ password, ...rest }) => rest);
    res.json(safe);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.post('/api/members', async (req, res) => {
  try {
    const { name, phone, email } = req.body;
    const created = await members.create({ name, phone, email });
    const { password, ...safe } = created;
    res.status(201).json(safe);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.get('/api/members/:id', async (req, res) => {
  try {
    const item = await members.get(Number(req.params.id));
    if (!item) {
      return res.status(404).json({ error: 'not found' });
    }
    const { password, ...safe } = item;
    res.json(safe);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.put('/api/members/:id', async (req, res) => {
  try {
    const { name, phone, email } = req.body;
    const updated = await members.update(Number(req.params.id), { name, phone, email });
    if (!updated) {
      return res.status(404).json({ error: 'not found' });
    }
    const { password, ...safe } = updated;
    res.json(safe);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.delete('/api/members/:id', async (req, res) => {
  try {
    const removed = await members.remove(Number(req.params.id));
    if (!removed) {
      return res.status(404).json({ error: 'not found' });
    }
    res.status(204).send();
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.get('/api/contributions', async (req, res) => {
  try {
    const all = await contributions.list();
    res.json(all);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.post('/api/contributions', async (req, res) => {
  try {
    const { member_id, amount, date } = req.body;
    const created = await contributions.create({ member_id, amount, date });
    res.status(201).json(created);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.get('/api/contributions/:id', async (req, res) => {
  try {
    const item = await contributions.get(Number(req.params.id));
    if (!item) {
      return res.status(404).json({ error: 'not found' });
    }
    res.json(item);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.get('/api/meetings', async (req, res) => {
  try {
    const all = await meetings.list();
    res.json(all);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.post('/api/meetings', async (req, res) => {
  try {
    const { date, venue } = req.body;
    const created = await meetings.create({ date, venue });
    res.status(201).json(created);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.get('/api/meetings/:id', async (req, res) => {
  try {
    const item = await meetings.get(Number(req.params.id));
    if (!item) {
      return res.status(404).json({ error: 'not found' });
    }
    res.json(item);
  } catch (e) {
    res.status(500).json({ error: 'internal error' });
  }
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'not found' });
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: 'internal error' });
});

async function start() {
  await members.init(SEED_MEMBERS);
  await contributions.init(SEED_CONTRIBUTIONS);
  await meetings.init(SEED_MEETINGS);

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

start();

// Safety net added by Agent Bera: a throwing handler must not kill the app.
process.on('unhandledRejection', (e) => { console.error('[unhandledRejection]', e && e.message); });
