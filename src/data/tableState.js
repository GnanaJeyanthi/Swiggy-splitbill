export const MAX_QTY = 10;

export const INITIAL_MEMBERS = [
  { id: 'priya', name: 'Priya', initials: 'PR', veg: true, cap: 200, cart: { 2: 1 }, paid: true, adjusted: false },
  { id: 'ravi', name: 'Ravi', initials: 'RV', veg: false, cap: 220, cart: { 1: 1, 7: 1 }, paid: true, adjusted: false },
  { id: 'meera', name: 'Meera', initials: 'MR', veg: true, cap: 150, cart: { 27: 1 }, paid: false, adjusted: false },
  { id: 'arjun', name: 'Arjun', initials: 'AJ', veg: false, cap: 250, cart: { 23: 1, 34: 1 }, paid: false, adjusted: false },
];

export const rs = (n) => `₹${Math.round(Number.isFinite(n) ? n : 0)}`;

export function clampQty(q) {
  const num = Number(q);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(MAX_QTY, Math.floor(num)));
}

export function getMemberItemTotal(member, menu) {
  if (!member?.cart) return 0;
  return Object.entries(member.cart).reduce((sum, [id, qty]) => {
    const item = menu.find((m) => String(m.id) === String(id));
    return sum + (item ? item.price * clampQty(qty) : 0);
  }, 0);
}

export function getTableSubtotal(members, menu) {
  return members.reduce((sum, m) => sum + getMemberItemTotal(m, menu), 0);
}

/**
 * Computes exact integer-paise shares for every member so that
 * sum(shares) === netTotalPaise with zero lost or duplicated rupees.
 */
export function calculateSharesPaise(members, menu, deliveryFee = 0, discount = 0, splitMode = 'itemized') {
  if (!members.length) return { sharesPaise: {}, totalPaise: 0 };

  const subtotal = getTableSubtotal(members, menu);
  if (subtotal <= 0) {
    const zeroMap = {};
    members.forEach((m) => { zeroMap[m.id] = 0; });
    return { sharesPaise: zeroMap, totalPaise: 0 };
  }

  const netRupees = Math.max(0, subtotal + deliveryFee - discount);
  const totalPaise = Math.round(netRupees * 100);

  let weights;
  if (splitMode === 'equal') {
    weights = members.map(() => 1);
  } else if (splitMode === 'cap') {
    const capSum = members.reduce((s, m) => s + Math.max(0, m.cap || 0), 0);
    weights = capSum > 0 ? members.map((m) => Math.max(0, m.cap || 0)) : members.map(() => 1);
  } else {
    // itemized: pay for what you ate + proportional delivery/discount
    weights = members.map((m) => getMemberItemTotal(m, menu));
  }

  const weightSum = weights.reduce((s, w) => s + w, 0) || members.length;

  const raw = weights.map((w, idx) => {
    const exact = (totalPaise * w) / weightSum;
    const floored = Math.floor(exact);
    return { id: members[idx].id, floored, rem: exact - floored };
  });

  let remainder = totalPaise - raw.reduce((s, r) => s + r.floored, 0);
  const sortedByRem = [...raw].sort((a, b) => b.rem - a.rem);
  for (let i = 0; i < sortedByRem.length && remainder > 0; i += 1) {
    sortedByRem[i].floored += 1;
    remainder -= 1;
  }

  const sharesPaise = {};
  raw.forEach((r) => {
    sharesPaise[r.id] = Math.max(0, r.floored);
  });

  return { sharesPaise, totalPaise };
}

export function getMemberShare(member, members, menu, deliveryFee, discount, splitMode = 'itemized') {
  const { sharesPaise } = calculateSharesPaise(members, menu, deliveryFee, discount, splitMode);
  return (sharesPaise[member.id] || 0) / 100;
}

export function formatTimer(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function addMemberSafe(members, name, veg = true, cap = 200) {
  const clean = String(name || '').trim();
  if (!clean) return { ok: false, error: 'Member name cannot be empty.', members };
  if (members.some((m) => m.name.toLowerCase() === clean.toLowerCase())) {
    return { ok: false, error: `${clean} is already at the table.`, members };
  }
  const id = clean.toLowerCase().replace(/[^a-z0-9]/g, '') || `m${Date.now()}`;
  const initials = clean.slice(0, 2).toUpperCase();
  const next = [...members, { id, name: clean, initials, veg, cap: Math.max(50, cap), cart: {}, paid: false, adjusted: false }];
  return { ok: true, members: next };
}
