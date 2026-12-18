import React, { useState } from 'react';
import { Bell, AlertTriangle } from 'lucide-react';
import {
  calculateSharesPaise,
  getMemberItemTotal,
  getTableSubtotal,
  rs,
} from '../data/tableState';

export default function SplitPayPage({
  members,
  menu,
  splitMode,
  setSplitMode,
  onTogglePaid,
  onPlaceOrder,
  onToast,
}) {
  const [nudged, setNudged] = useState(false);
  const [coverPending, setCoverPending] = useState(false);
  const [upiFailedOnce, setUpiFailedOnce] = useState(false);
  const [failedMemberId, setFailedMemberId] = useState(null);
  const [placing, setPlacing] = useState(false);

  const subtotal = getTableSubtotal(members, menu);
  const deliveryFee = subtotal >= 399 ? 0 : 45;
  const discount = subtotal >= 500 ? Math.round(subtotal * 0.15) : 0;
  const { sharesPaise, totalPaise } = calculateSharesPaise(
    members,
    menu,
    deliveryFee,
    discount,
    splitMode
  );
  const netTotal = totalPaise / 100;

  const unpaidCount = members.filter((m) => !m.paid).length;
  const canPlace = subtotal > 0 && (unpaidCount === 0 || coverPending) && !placing;

  const handlePayClick = (memberId, currentlyPaid) => {
    if (!currentlyPaid && !upiFailedOnce) {
      setUpiFailedOnce(true);
      setFailedMemberId(memberId);
      onToast?.('UPI bank timeout — tap Retry UPI to complete payment.', 'error');
      return;
    }
    setFailedMemberId(null);
    onTogglePaid(memberId);
  };

  const handleOrder = async () => {
    if (!canPlace) return;
    setPlacing(true);
    await onPlaceOrder();
    setPlacing(false);
  };

  if (subtotal <= 0) {
    return (
      <div className="paper-chit p-6 text-center space-y-3">
        <AlertTriangle className="mx-auto h-8 w-8 text-swiggy" />
        <h2 className="font-display text-xl font-bold text-ink">Your floor chit is empty</h2>
        <p className="text-xs text-ink-muted">
          Add at least one dish on The Table before splitting the bill.
        </p>
      </div>
    );
  }

  return (
    <div className="paper-chit p-6 md:p-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-line pb-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">Split &amp; Pay Chit</h2>
          <p className="text-xs text-ink-muted">
            Exact paise split — shares add up to {rs(netTotal)}.
          </p>
        </div>
        <span className="font-display text-xl font-extrabold text-ink">{rs(netTotal)}</span>
      </div>

      <div className="grid grid-cols-3 gap-2 border-b border-line pb-4">
        {[
          { id: 'itemized', label: 'What you ate' },
          { id: 'equal', label: 'Equal split' },
          { id: 'cap', label: 'Budget cap' },
        ].map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => setSplitMode(mode.id)}
            className={`rounded-lg py-2 text-xs font-bold transition-colors ${
              splitMode === mode.id
                ? 'bg-swiggy text-white'
                : 'border border-line bg-cream text-ink-muted hover:text-ink'
            }`}
          >
            {mode.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {members.map((m) => {
          const share = (sharesPaise[m.id] || 0) / 100;
          const itemCost = getMemberItemTotal(m, menu);
          const isFailed = failedMemberId === m.id;
          return (
            <div
              key={m.id}
              className="flex items-center justify-between border-b border-line/70 pb-3"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-hand text-2xl font-bold text-pen">{m.name}</span>
                  {m.adjusted && (
                    <span className="rubber-stamp text-[10px] text-swiggy">ADJUSTED</span>
                  )}
                  {m.paid ? (
                    <span className="rubber-stamp stamp-slam text-[10px] text-ok">PAID</span>
                  ) : (
                    <span className="rubber-stamp text-[10px] text-bad">DUE</span>
                  )}
                </div>
                <p className="text-xs text-ink-muted">
                  Items: {rs(itemCost)} · Share: <strong className="text-ink">₹{share.toFixed(2)}</strong>
                </p>
              </div>

              <button
                type="button"
                onClick={() => handlePayClick(m.id, m.paid)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  m.paid
                    ? 'border border-line bg-cream text-ink'
                    : isFailed
                    ? 'bg-bad text-white'
                    : 'bg-swiggy text-white hover:bg-swiggy-dark'
                }`}
              >
                {m.paid ? 'Undo' : isFailed ? 'Retry UPI' : 'Pay UPI'}
              </button>
            </div>
          );
        })}
      </div>

      {unpaidCount > 0 && (
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => {
              setNudged(true);
              onToast?.(`Nudged ${unpaidCount} unpaid friend${unpaidCount > 1 ? 's' : ''}.`);
              setTimeout(() => setNudged(false), 2500);
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-pen bg-pen/5 px-4 py-2.5 text-xs font-bold text-pen"
          >
            <Bell className="h-4 w-4" />
            {nudged
              ? `Nudged ${unpaidCount} unpaid friend${unpaidCount > 1 ? 's' : ''} on WhatsApp`
              : `Nudge ${unpaidCount} unpaid friend${unpaidCount > 1 ? 's' : ''}`}
          </button>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
            <input
              type="checkbox"
              checked={coverPending}
              onChange={(e) => setCoverPending(e.target.checked)}
              className="h-4 w-4 accent-swiggy"
            />
            Cover pending shares myself to place order now
          </label>
        </div>
      )}

      <button
        type="button"
        disabled={!canPlace}
        onClick={handleOrder}
        className="w-full rounded-xl bg-swiggy px-4 py-3.5 text-sm font-bold text-white shadow-[2px_3px_0px_#2B2118] hover:bg-swiggy-dark disabled:opacity-40"
      >
        {placing ? 'Placing Order...' : 'Place Group Order'}
      </button>
    </div>
  );
}
