import React from 'react';
import { getMemberItemTotal, getMemberShare, rs } from '../data/tableState';

export default function CircularTable({
  members,
  menu,
  deliveryFee,
  discount,
  splitMode,
  tableName,
  selectedMemberId,
  onSelectMember,
}) {
  const radius = 108;
  const center = 145;

  // Collect all items currently on the table
  const tableItems = [];
  members.forEach((m) => {
    Object.entries(m.cart).forEach(([id, qty]) => {
      const item = menu.find((x) => String(x.id) === String(id));
      if (item && qty > 0) {
        tableItems.push({ ...item, qty, owner: m.name });
      }
    });
  });

  return (
    <div className="relative mx-auto flex flex-col items-center py-2">
      <div className="relative h-[290px] w-[290px]" aria-label={`Circular table view for ${tableName}`}>
        {/* Outer subtle table aura */}
        <div className="absolute inset-6 rounded-full border-2 border-dashed border-line bg-cream/60" />

        {/* Center wooden/warm table surface */}
        <div className="absolute left-1/2 top-1/2 flex h-36 w-36 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-4 border-swiggy/30 bg-white p-3 text-center shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-swiggy">
            {tableItems.length} {tableItems.length === 1 ? 'dish' : 'dishes'}
          </span>
          <p className="font-display mt-0.5 text-sm font-bold leading-tight text-ink line-clamp-2">
            {tableName}
          </p>
          <div className="mt-1.5 flex flex-wrap justify-center gap-1">
            {tableItems.slice(0, 4).map((it, idx) => (
              <span
                key={`${it.id}-${idx}`}
                title={`${it.name} (${it.owner})`}
                className="inline-flex items-center rounded-full bg-cream px-1.5 py-0.5 text-[10px] font-medium text-ink"
              >
                <span
                  className={`mr-1 h-1.5 w-1.5 rounded-full ${
                    it.veg ? 'bg-ok' : 'bg-bad'
                  }`}
                />
                {it.name.split(' ')[0]}
              </span>
            ))}
            {tableItems.length > 4 && (
              <span className="text-[10px] font-semibold text-ink-muted">
                +{tableItems.length - 4}
              </span>
            )}
          </div>
        </div>

        {/* Member avatars positioned around the circle */}
        {members.map((member, index) => {
          const angle = (index / members.length) * 2 * Math.PI - Math.PI / 2;
          const x = center + radius * Math.cos(angle);
          const y = center + radius * Math.sin(angle);

          const share = getMemberShare(member, members, menu, deliveryFee, discount, splitMode);
          const itemTotal = getMemberItemTotal(member, menu);
          const pct = Math.min(100, Math.round((share / member.cap) * 100));
          const overBudget = share > member.cap;
          const isSelected = selectedMemberId === member.id;

          const ringRadius = 22;
          const circumference = 2 * Math.PI * ringRadius;
          const strokeDashoffset = circumference - (pct / 100) * circumference;

          return (
            <button
              key={member.id}
              type="button"
              onClick={() => onSelectMember?.(member.id)}
              style={{ left: `${x}px`, top: `${y}px` }}
              className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus-visible:rounded-full`}
              aria-label={`${member.name}: ${rs(share)} of ${rs(member.cap)} budget`}
            >
              <div className="relative flex h-12 w-12 items-center justify-center">
                <svg className="h-12 w-12 -rotate-90" viewBox="0 0 52 52">
                  <circle
                    cx="26"
                    cy="26"
                    r={ringRadius}
                    fill="white"
                    stroke="#E6D9C8"
                    strokeWidth="4"
                  />
                  <circle
                    cx="26"
                    cy="26"
                    r={ringRadius}
                    fill="none"
                    stroke={overBudget ? '#C8402F' : '#FC8019'}
                    strokeWidth="4"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    className="transition-all duration-300"
                  />
                </svg>
                <span
                  className={`absolute flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                    isSelected
                      ? 'bg-ink text-white'
                      : 'bg-cream text-ink group-hover:bg-swiggy/15'
                  }`}
                >
                  {member.initials}
                </span>
              </div>
              <span className="mt-0.5 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-ink shadow-sm">
                {member.name} · {rs(itemTotal)}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-[11px] text-ink-muted">
        Tap a seat to add items for them · Ring shows budget used
      </p>
    </div>
  );
}
