import React from 'react';
import { Flame, Trophy, Coins } from 'lucide-react';

const LEADERBOARD = [
  { hostel: 'Hostel C (2nd Floor)', tables: 42, streak: '9 days', pts: 1840, you: true },
  { hostel: 'Hostel A (3rd Floor)', tables: 38, streak: '7 days', pts: 1620, you: false },
  { hostel: 'Hostel B (1st Floor)', tables: 31, streak: '5 days', pts: 1290, you: false },
];

export default function RewardsPage({ pts }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="paper-chit p-5">
          <Coins className="h-5 w-5 text-swiggy" />
          <p className="mt-2 text-xs text-ink-muted">Your DineCash Balance</p>
          <p className="font-display text-3xl font-extrabold text-ink">{pts} pts</p>
        </div>
        <div className="paper-chit p-5">
          <Flame className="h-5 w-5 text-swiggy" />
          <p className="mt-2 text-xs text-ink-muted">Floor Table Streak</p>
          <p className="font-display text-3xl font-extrabold text-ink">9 Days</p>
        </div>
      </div>

      {/* Mess Scoreboard */}
      <section className="chalkboard rounded-sm p-6">
        <div className="flex items-center justify-between border-b border-white/15 pb-3">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-swiggy" />
            <h2 className="font-hand text-3xl font-bold text-swiggy">Hostel Mess Scoreboard</h2>
          </div>
          <span className="text-xs text-white/70">This Month</span>
        </div>

        <div className="mt-4 space-y-3">
          {LEADERBOARD.map((row, i) => (
            <div
              key={row.hostel}
              className={`flex items-center justify-between border-b border-dotted border-white/20 pb-2.5 text-sm ${
                row.you ? 'text-swiggy font-bold' : 'text-white'
              }`}
            >
              <div>
                <span>
                  #{i + 1} {row.hostel}
                </span>
                <p className="text-xs text-white/60">
                  {row.tables} tables · {row.streak} streak
                </p>
              </div>
              <span className="font-display text-lg font-extrabold">{row.pts} pts</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
