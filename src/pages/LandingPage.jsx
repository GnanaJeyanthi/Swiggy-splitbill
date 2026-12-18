import React, { useEffect, useState } from 'react';
import { Play, AlertTriangle } from 'lucide-react';
import { rs } from '../data/tableState';

const CHIT_LINES = [
  { name: 'Priya', dish: 'Paneer Tikka Biryani', price: 169 },
  { name: 'Ravi', dish: 'Chicken Dum Biryani', price: 189 },
  { name: 'Meera', dish: 'Peri Peri Masala Fries', price: 89 },
  { name: 'Arjun', dish: 'Double Egg Cheese Roll', price: 89 },
];

export default function LandingPage({ onNavigate, onStartDemo, survey }) {
  const [visibleLines, setVisibleLines] = useState(2);

  useEffect(() => {
    const timer = setInterval(() => {
      setVisibleLines((n) => (n >= 4 ? 2 : n + 1));
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  const q0 = survey?.questions?.[0];
  const q1 = survey?.questions?.[1];
  const q2 = survey?.questions?.[2];
  const shown = CHIT_LINES.slice(0, visibleLines);
  const total = shown.reduce((s, l) => s + l.price, 0);
  const unlocked = total >= 399;

  return (
    <div className="space-y-8">
      {/* Hero: Notice Board + Pinned Chit */}
      <section className="grid items-center gap-8 pb-6 md:grid-cols-12 md:pb-12">
        <div className="md:col-span-7 space-y-4">
          <p className="text-xs font-bold text-pen">Built for Swiggy Food and Dineout</p>
          <h1 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl">
            {q0?.highlightPct ?? 72}% of hostel students skip ordering because coordinating is a hassle.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-ink-muted md:text-lg">
            SplitBite turns your hostel floor&apos;s notice board into a shared{' '}
            <strong className="text-ink">Table</strong>. Pin one chit, let floor-mates sign their
            items in ink, and split the bill automatically.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('setup')}
              className="rounded-xl bg-swiggy px-6 py-3.5 text-sm font-bold text-white shadow-[2px_3px_0px_#2B2118] hover:bg-swiggy-dark transition-colors"
            >
              Call a Table
            </button>
            <button
              type="button"
              onClick={onStartDemo}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-chit px-5 py-3 text-sm font-bold text-ink hover:bg-cream transition-colors"
            >
              <Play className="h-4 w-4 text-swiggy" />
              Auto-Play Demo
            </button>
          </div>

          {/* 3-number strip from survey.json */}
          <div className="grid grid-cols-3 gap-4 border-t border-ink/15 pt-4">
            <div>
              <p className="font-display text-2xl font-extrabold text-swiggy">{q0?.highlightPct ?? 72}%</p>
              <p className="text-[11px] text-ink-muted">skip ordering alone</p>
            </div>
            <div>
              <p className="font-display text-2xl font-extrabold text-ink">{q1?.highlightPct ?? 68}%</p>
              <p className="text-[11px] text-ink-muted">hate chasing UPI</p>
            </div>
            <div>
              <p className="font-display text-2xl font-extrabold text-ink">{q2?.highlightPct ?? 64}%</p>
              <p className="text-[11px] text-ink-muted">order 10 PM–1 AM</p>
            </div>
          </div>
        </div>

        {/* Right: Pinned Paper Chit */}
        <div className="md:col-span-5 flex justify-center">
          <div className="paper-chit relative w-full max-w-[360px] rotate-1 rounded-sm p-5">
            <div className="mx-auto -mt-7 mb-2 h-4 w-4 rounded-full border-2 border-ink bg-bad shadow-sm" />
            <div className="flex items-start justify-between border-b border-dashed border-line pb-2.5">
              <div>
                <p className="font-hand text-2xl font-bold leading-none text-pen">
                  Block C · 2nd Floor
                </p>
                <p className="mt-1 text-xs text-ink-muted">Chit #042 · Closes in 15m</p>
              </div>
              <span className="rubber-stamp text-xs text-pen">CALLED</span>
            </div>

            <div className="mt-3 space-y-2.5 min-h-[140px]">
              {shown.map((line) => (
                <div
                  key={line.name}
                  className="flex items-baseline justify-between border-b border-line/60 pb-1.5 text-sm"
                >
                  <div>
                    <span className="font-hand text-xl font-bold text-pen mr-2">
                      {line.name}
                    </span>
                    <span className="text-xs text-ink">{line.dish}</span>
                  </div>
                  <span className="font-semibold text-ink">{rs(line.price)}</span>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between pt-2 text-xs font-bold">
              <span className="text-ink">Total: {rs(total)}</span>
              <span className={unlocked ? 'text-ok' : 'text-swiggy'}>
                {unlocked ? 'Free delivery unlocked' : `${rs(399 - total)} to free delivery`}
              </span>
            </div>

            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setVisibleLines((n) => (n >= 4 ? 2 : n + 1))}
                className="text-xs font-bold text-pen underline underline-offset-2"
              >
                + Sign another floor-mate
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* How it works: 3 pinned notes overlapping bottom of hero */}
      <section className="-mt-4 md:-mt-8 space-y-4">
        <h2 className="font-display text-2xl font-bold text-ink">How it works</h2>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="paper-chit -rotate-1 p-5">
            <span className="font-hand text-2xl font-bold text-swiggy">Note 1.</span>
            <h3 className="font-display mt-1 text-lg font-bold text-ink">Call the table</h3>
            <p className="mt-1.5 text-sm text-ink-muted">
              Pin a new chit for your hostel floor with a budget cap and a 15-minute timer.
            </p>
          </div>
          <div className="paper-chit rotate-1 p-5">
            <span className="font-hand text-2xl font-bold text-swiggy">Note 2.</span>
            <h3 className="font-display mt-1 text-lg font-bold text-ink">Friends sign the chit</h3>
            <p className="mt-1.5 text-sm text-ink-muted">
              Floor-mates pick dishes from the chai-stall chalkboard and sign their name in ink.
            </p>
          </div>
          <div className="paper-chit -rotate-1 p-5">
            <span className="font-hand text-2xl font-bold text-swiggy">Note 3.</span>
            <h3 className="font-display mt-1 text-lg font-bold text-ink">One drop, one split</h3>
            <p className="mt-1.5 text-sm text-ink-muted">
              Delivery fees and discounts split fairly. Everyone gets a PAID stamp via UPI.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
