import { describe, it, expect } from 'vitest';
import {
  MAX_QTY,
  addMemberSafe,
  calculateSharesPaise,
  clampQty,
  formatTimer,
} from '../src/data/tableState.js';

const SAMPLE_MENU = [
  { id: 1, name: 'Chicken Dum Biryani', price: 189 },
  { id: 2, name: 'Paneer Tikka Biryani', price: 169 },
  { id: 3, name: 'Masala Fries', price: 89 },
];

function makeMembers(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: `m${i + 1}`,
    name: `Student ${i + 1}`,
    cap: 150 + (i % 3) * 50,
    cart: { [(i % 3) + 1]: 1 },
  }));
}

describe('SplitBite integer-paise split calculator', () => {
  for (const count of [1, 2, 5, 12]) {
    for (const mode of ['equal', 'itemized', 'cap']) {
      it(`sums exactly to totalPaise for ${count} members (${mode})`, () => {
        const members = makeMembers(count);
        const { sharesPaise, totalPaise } = calculateSharesPaise(
          members,
          SAMPLE_MENU,
          45,
          67,
          mode
        );
        const sum = Object.values(sharesPaise).reduce((a, b) => a + b, 0);
        expect(sum).toBe(totalPaise);
        Object.values(sharesPaise).forEach((v) => {
          expect(Number.isNaN(v)).toBe(false);
          expect(v).toBeGreaterThanOrEqual(0);
        });
      });
    }
  }

  it('handles empty cart without NaN or negative values', () => {
    const members = [{ id: 'a', name: 'A', cap: 200, cart: {} }];
    const { sharesPaise, totalPaise } = calculateSharesPaise(members, SAMPLE_MENU, 45, 0, 'equal');
    expect(totalPaise).toBe(0);
    expect(sharesPaise.a).toBe(0);
  });
});

describe('Quantity, member validation & timer', () => {
  it('clamps quantity between 0 and MAX_QTY', () => {
    expect(clampQty(-3)).toBe(0);
    expect(clampQty(5)).toBe(5);
    expect(clampQty(99)).toBe(MAX_QTY);
    expect(clampQty(NaN)).toBe(0);
  });

  it('rejects empty and duplicate member names', () => {
    const base = [{ id: 'priya', name: 'Priya', cap: 200, cart: {} }];
    expect(addMemberSafe(base, '').ok).toBe(false);
    expect(addMemberSafe(base, '  priya ').ok).toBe(false);
    expect(addMemberSafe(base, 'Kabir').ok).toBe(true);
  });

  it('formats countdown timer cleanly', () => {
    expect(formatTimer(900)).toBe('15:00');
    expect(formatTimer(65)).toBe('01:05');
    expect(formatTimer(0)).toBe('00:00');
    expect(formatTimer(-10)).toBe('00:00');
  });
});
