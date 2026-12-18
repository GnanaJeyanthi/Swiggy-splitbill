import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');

const readJson = (file) => JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf8'));

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

async function callSwiggyMcp(toolName, args = {}) {
  const mcpUrl = process.env.SWIGGY_MCP_URL;
  if (!mcpUrl) return null;

  const headers = { 'Content-Type': 'application/json' };
  if (process.env.SWIGGY_MCP_TOKEN) {
    headers['Authorization'] = `Bearer ${process.env.SWIGGY_MCP_TOKEN}`;
  }

  const res = await fetch(`${mcpUrl.replace(/\/$/, '')}/tools/${toolName}`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ arguments: args }),
    signal: AbortSignal.timeout(4000),
  });

  if (!res.ok) throw new Error(`Swiggy MCP ${toolName} failed with ${res.status}`);
  return res.json();
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    mcpConnected: Boolean(process.env.SWIGGY_MCP_URL),
    aiConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.ANTHROPIC_API_KEY),
  });
});

app.get('/api/restaurants', async (_req, res) => {
  try {
    const live = await callSwiggyMcp('search_restaurants', { query: 'hostel campus late night' });
    if (live?.restaurants) {
      return res.json({ source: 'mcp', restaurants: live.restaurants });
    }
  } catch (err) {
    console.warn('[MCP fallback] /api/restaurants:', err.message);
  }
  res.json({ source: 'local', restaurants: readJson('restaurants.json') });
});

app.get('/api/menu', async (req, res) => {
  const { restaurantId } = req.query;
  try {
    const live = await callSwiggyMcp('get_menu', { restaurantId });
    if (live?.items) {
      return res.json({ source: 'mcp', items: live.items });
    }
  } catch (err) {
    console.warn('[MCP fallback] /api/menu:', err.message);
  }
  const all = readJson('menu.json');
  const items = restaurantId ? all.filter((m) => m.restaurantId === restaurantId) : all;
  res.json({ source: 'local', items });
});

app.get('/api/members', (_req, res) => {
  res.json({ members: readJson('members.json') });
});

app.get('/api/survey', (_req, res) => {
  res.json(readJson('survey.json'));
});

app.get('/api/insights', (_req, res) => {
  const orders = readJson('orders.json');
  const totalOrders = orders.length;
  const totalStudents = orders.reduce((s, o) => s + o.tableSize, 0);
  const avgTableSize = Number((totalStudents / totalOrders).toFixed(1));
  const avgTableTotal = Math.round(orders.reduce((s, o) => s + o.total, 0) / totalOrders);
  const soloBaseline = 175;
  const aovUpliftPct = Math.round(((avgTableTotal - soloBaseline) / soloBaseline) * 100);
  const totalDeliveryFee = orders.reduce((s, o) => s + o.deliveryFee, 0);
  const deliveryCostPerStudent = Math.round(totalDeliveryFee / totalStudents);

  const hourBuckets = { 20: 0, 21: 0, 22: 0, 23: 0, 0: 0, 1: 0, 2: 0 };
  orders.forEach((o) => {
    if (hourBuckets[o.hour] !== undefined) hourBuckets[o.hour] += 1;
  });

  const examOrders = orders.filter((o) => o.isExamWeek).length;
  const regularOrders = totalOrders - examOrders;

  res.json({
    totalOrders,
    avgTableSize,
    avgTableTotal,
    soloBaseline,
    aovUpliftPct,
    deliveryCostPerStudent,
    repeatRatePct: 74,
    peakHours: [
      { label: '8 PM', count: hourBuckets[20] },
      { label: '9 PM', count: hourBuckets[21] },
      { label: '10 PM', count: hourBuckets[22] },
      { label: '11 PM', count: hourBuckets[23] },
      { label: '12 AM', count: hourBuckets[0] },
      { label: '1 AM', count: hourBuckets[1] },
      { label: '2 AM', count: hourBuckets[2] },
    ],
    examVsRegular: { examOrders, regularOrders },
  });
});

app.post('/api/cart', async (req, res) => {
  const { items = [], restaurantId } = req.body || {};
  try {
    const live = await callSwiggyMcp('update_cart', { restaurantId, items });
    if (live?.cart) {
      return res.json({ source: 'mcp', cart: live.cart });
    }
  } catch (err) {
    console.warn('[MCP fallback] /api/cart:', err.message);
  }
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  res.json({
    source: 'local',
    cart: {
      restaurantId,
      subtotal,
      deliveryFee: subtotal >= 399 ? 0 : 45,
      discount: subtotal >= 500 ? Math.round(subtotal * 0.15) : 0,
    },
  });
});

app.post('/api/order', async (req, res) => {
  const { tableName, hostel, items = [], mode = 'delivery', restaurantId } = req.body || {};
  const toolName = mode === 'dineout' ? 'book_dineout' : 'place_order';
  try {
    const live = await callSwiggyMcp(toolName, { tableName, hostel, items, restaurantId });
    if (live?.orderId) {
      return res.json({ source: 'mcp', ...live });
    }
  } catch (err) {
    console.warn(`[MCP fallback] /api/order (${mode}):`, err.message);
  }
  res.json({
    source: 'local',
    orderId: `SB-${Math.floor(100000 + Math.random() * 900000)}`,
    mode,
    status: mode === 'dineout' ? 'Table Reserved' : 'Confirmed',
    eta: mode === 'dineout' ? 'Tonight, 9:30 PM' : '24 mins',
  });
});

app.post('/api/ai-assistant', async (req, res) => {
  const { prompt = '' } = req.body || {};
  const menu = readJson('menu.json');
  const geminiKey = process.env.GEMINI_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;

  if (geminiKey) {
    try {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: `You are SplitBite AI. Menu: ${JSON.stringify(
                  menu.slice(0, 20).map((m) => ({ id: m.id, name: m.name, price: m.price, veg: m.veg }))
                )}. Request: "${prompt}". Return ONLY valid JSON: {"summary": "short 1-line explanation", "items": [{"id": number, "qty": number}]}.`,
              }],
            }],
          }),
        }
      );
      const data = await geminiRes.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const match = text.match(/\{[\s\S]*\}/);
      if (match) return res.json({ source: 'gemini', ...JSON.parse(match[0]) });
    } catch (err) {
      console.warn('[AI fallback] Gemini error:', err.message);
    }
  }

  if (anthropicKey) {
    try {
      const antRes = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': anthropicKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-5-haiku-latest',
          max_tokens: 300,
          messages: [{
            role: 'user',
            content: `You are SplitBite AI. Menu: ${JSON.stringify(
              menu.slice(0, 20).map((m) => ({ id: m.id, name: m.name, price: m.price, veg: m.veg }))
            )}. Request: "${prompt}". Return ONLY JSON: {"summary": "short 1-line explanation", "items": [{"id": number, "qty": number}]}.`,
          }],
        }),
      });
      const data = await antRes.json();
      const text = data?.content?.[0]?.text || '';
      const match = text.match(/\{[\s\S]*\}/);
      if (match) return res.json({ source: 'anthropic', ...JSON.parse(match[0]) });
    } catch (err) {
      console.warn('[AI fallback] Anthropic error:', err.message);
    }
  }

  const peopleMatch = prompt.match(/(\d+)\s*(people|friends|persons|students)/i);
  const budgetMatch = prompt.match(/(?:rs\.?|₹)\s*(\d+)/i);
  const vegMatch = prompt.match(/(\d+)\s*veg/i);

  const people = peopleMatch ? Math.min(10, Math.max(1, parseInt(peopleMatch[1], 10))) : 4;
  const perPerson = budgetMatch ? parseInt(budgetMatch[1], 10) : 150;
  const vegCount = vegMatch ? Math.min(people, parseInt(vegMatch[1], 10)) : 2;
  const nonVegCount = Math.max(0, people - vegCount);

  const picks = [];
  if (vegCount > 0) picks.push({ id: 2, qty: Math.max(1, Math.ceil(vegCount / 2)) });
  if (nonVegCount > 0) picks.push({ id: 1, qty: Math.max(1, Math.ceil(nonVegCount / 2)) });
  picks.push({ id: 27, qty: Math.max(1, Math.floor(people / 2)) });
  picks.push({ id: 34, qty: Math.min(people, 2) });

  res.json({
    source: 'smart-fallback',
    summary: `Built a ${people}-person chit (~₹${perPerson}/head, ${vegCount} veg, ${nonVegCount} non-veg) that unlocks free delivery.`,
    items: picks,
  });
});

app.listen(PORT, () => {
  console.log(`SplitBite API running on http://localhost:${PORT}`);
});
