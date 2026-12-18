import React, { useState } from 'react';
import { Copy, Check, Moon, QrCode } from 'lucide-react';

export default function TableSetupPage({ group, setGroup, examWeek, setExamWeek, onLaunchTable }) {
  const [copied, setCopied] = useState(false);

  const slug = group.name.replace(/\W/g, '').toLowerCase().slice(0, 10) || 'table';
  const inviteUrl = `https://swiggy.in/table/${slug}-c2`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="paper-chit relative p-6 md:p-8">
      <div className="flex items-start justify-between border-b border-dashed border-line pb-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">Call a New Table</h2>
          <p className="text-xs text-ink-muted">Fill in the floor chit and pin it to the board.</p>
        </div>
        <span className="rubber-stamp text-xs text-pen">NEW CHIT</span>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="table-name" className="block text-xs font-bold text-ink-muted">
            Table Name
          </label>
          <input
            id="table-name"
            type="text"
            value={group.name}
            onChange={(e) => setGroup({ ...group, name: e.target.value })}
            className="mt-1 w-full border-b-2 border-line bg-transparent px-1 py-2 font-hand text-2xl font-bold text-pen focus:border-pen focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="hostel-floor" className="block text-xs font-bold text-ink-muted">
              Hostel &amp; Floor
            </label>
            <input
              id="hostel-floor"
              type="text"
              value={group.room}
              onChange={(e) => setGroup({ ...group, room: e.target.value })}
              className="mt-1 w-full border-b-2 border-line bg-transparent px-1 py-1.5 text-sm font-semibold text-ink focus:border-pen focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="budget-cap" className="block text-xs font-bold text-ink-muted">
              Budget Cap (₹)
            </label>
            <input
              id="budget-cap"
              type="number"
              min={50}
              step={10}
              value={group.cap}
              onChange={(e) => setGroup({ ...group, cap: Number(e.target.value) || 150 })}
              className="mt-1 w-full border-b-2 border-line bg-transparent px-1 py-1.5 text-sm font-semibold text-ink focus:border-pen focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="closing-timer" className="block text-xs font-bold text-ink-muted">
            Chit Closes In (minutes)
          </label>
          <input
            id="closing-timer"
            type="number"
            min={5}
            max={60}
            value={group.mins}
            onChange={(e) => setGroup({ ...group, mins: Number(e.target.value) || 15 })}
            className="mt-1 w-full border-b-2 border-line bg-transparent px-1 py-1.5 text-sm font-semibold text-ink focus:border-pen focus:outline-none"
          />
        </div>

        <label className="flex cursor-pointer items-center justify-between border border-dashed border-line bg-cream/60 p-3">
          <div className="flex items-center gap-2.5">
            <Moon className="h-4 w-4 text-swiggy" />
            <div>
              <p className="text-xs font-bold text-ink">Exam Week Mode</p>
              <p className="text-[11px] text-ink-muted">Late-night combos, caffeine &amp; quiet drop</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={examWeek}
            onChange={(e) => setExamWeek(e.target.checked)}
            className="h-4 w-4 accent-swiggy"
          />
        </label>

        <div className="flex items-center gap-3 border-t border-dashed border-line pt-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center border border-line bg-white">
            <QrCode className="h-9 w-9 text-ink" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-ink">Floor Invite Link</p>
            <p className="truncate text-xs text-ink-muted">{inviteUrl}</p>
            <button
              type="button"
              onClick={handleCopy}
              className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-pen underline"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-ok" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy invite link'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onLaunchTable}
          className="w-full rounded-xl bg-swiggy px-4 py-3.5 text-sm font-bold text-white shadow-[2px_3px_0px_#2B2118] hover:bg-swiggy-dark transition-colors"
        >
          Pin Chit &amp; Open Table
        </button>
      </div>
    </div>
  );
}
