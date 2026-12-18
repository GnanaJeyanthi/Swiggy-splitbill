import React from 'react';
import { MapPin, Moon } from 'lucide-react';

const STEPS = [
  { title: 'Chit Confirmed', desc: 'Sent to restaurant via Swiggy' },
  { title: 'Kitchen Preparing', desc: 'All floor dishes packed together' },
  { title: 'Rider En Route', desc: 'Single drop at Hostel C Gate' },
  { title: 'Delivered to Floor', desc: 'Enjoy your meal' },
];

export default function TrackingPage({ orderInfo, group, examWeek, step, onAdvanceStep, onGoRewards }) {
  const stampText = step >= 3 ? 'DELIVERED' : step >= 2 ? 'ON THE WAY' : 'CONFIRMED';

  return (
    <div className="space-y-5">
      <div className="ticket-strip p-6">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-dashed border-line pb-4">
          <div>
            <p className="text-xs font-bold text-ink-muted">
              {orderInfo?.mode === 'dineout' ? 'Swiggy Dineout Booking' : 'Train-Ticket Delivery Pass'}
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold text-ink">
              {orderInfo?.orderId || 'SB-482910'} · {group.name}
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
              <MapPin className="h-3.5 w-3.5 text-swiggy" />
              One delivery drop for the whole floor · {group.room}
            </p>
          </div>
          <span className={`rubber-stamp stamp-slam text-xs ${step >= 3 ? 'text-ok' : 'text-pen'}`}>
            {stampText}
          </span>
        </div>

        {examWeek && (
          <div className="mt-3 inline-flex items-center gap-1.5 rounded bg-ink px-2.5 py-1 text-[11px] font-semibold text-white">
            <Moon className="h-3 w-3 text-swiggy" />
            Exam Week Quiet Drop: Call on arrival
          </div>
        )}

        {/* Punched-hole progress strip */}
        <div className="mt-6 grid gap-3 md:grid-cols-4">
          {STEPS.map((s, idx) => {
            const done = idx <= step;
            return (
              <div
                key={s.title}
                className={`border-l-2 pl-3 ${
                  done ? 'border-swiggy' : 'border-line opacity-50'
                }`}
              >
                <span className="font-hand text-xl font-bold text-pen">0{idx + 1}</span>
                <p className="text-sm font-bold text-ink">{s.title}</p>
                <p className="text-xs text-ink-muted">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onAdvanceStep}
          className="rounded-xl border-2 border-ink bg-chit px-4 py-3 text-xs font-bold text-ink hover:bg-cream"
        >
          Simulate Next Step
        </button>
        <button
          type="button"
          onClick={onGoRewards}
          className="rounded-xl bg-swiggy px-4 py-3 text-xs font-bold text-white shadow-[2px_3px_0px_#2B2118] hover:bg-swiggy-dark"
        >
          Claim DineCash
        </button>
      </div>
    </div>
  );
}
