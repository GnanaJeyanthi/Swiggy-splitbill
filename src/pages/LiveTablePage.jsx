import React, { useState } from 'react';
import {
  Search,
  Sparkles,
  Moon,
  Send,
  Plus,
  Minus,
  AlertTriangle,
  CheckCircle2,
  PartyPopper,
  UserPlus,
} from 'lucide-react';
import {
  MAX_QTY,
  formatTimer,
  getMemberItemTotal,
  getMemberShare,
  getTableSubtotal,
  rs,
} from '../data/tableState';

export default function LiveTablePage({
  group,
  members,
  menu,
  restaurants,
  selectedRestaurantId,
  onSelectRestaurant,
  examWeek,
  setExamWeek,
  splitMode,
  secondsLeft,
  onExtendTimer,
  onAddItem,
  onAddMember,
  onApplyAiCart,
  onBookDineout,
  onGoSplit,
  onToast,
}) {
  const [selectedMemberId, setSelectedMemberId] = useState(members[0]?.id || 'priya');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiReply, setAiReply] = useState('');
  const [newMemberName, setNewMemberName] = useState('');
  const [showDineout, setShowDineout] = useState(false);
  const [dineoutSlot, setDineoutSlot] = useState('9:30 PM');

  const isClosed = secondsLeft <= 0;
  const activeRest = restaurants.find((r) => r.id === selectedRestaurantId) || restaurants[0];
  const freeAt = activeRest?.freeDeliveryAt || 399;
  const fee = activeRest?.deliveryFee || 45;
  const discAt = activeRest?.discountAt || 500;
  const discPct = (activeRest?.discountPct || 15) / 100;

  const subtotal = getTableSubtotal(members, menu);
  const deliveryFee = subtotal >= freeAt ? 0 : fee;
  const discount = subtotal >= discAt ? subtotal * discPct : 0;
  const progressPct = Math.min(100, Math.round((subtotal / freeAt) * 100));

  const selectedMember = members.find((m) => m.id === selectedMemberId) || members[0];

  const filteredMenu = menu.filter((item) => {
    if (selectedRestaurantId && item.restaurantId !== selectedRestaurantId) return false;
    if (vegOnly && !item.veg) return false;
    if (examWeek && !item.tags?.includes('exam-week')) return false;
    if (searchQuery && !item.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const overBudgetMembers = members.filter(
    (m) => getMemberShare(m, members, menu, deliveryFee, discount, splitMode) > m.cap
  );

  // Check mixed veg/non-veg conflict
  const hasVegMember = members.some((m) => m.veg);
  const hasNonVegInCart = members.some((m) =>
    Object.entries(m.cart).some(([id, q]) => q > 0 && menu.find((x) => String(x.id) === String(id))?.veg === false)
  );
  const mixedDiet = hasVegMember && hasNonVegInCart;

  const handleAskAi = async (e) => {
    e.preventDefault();
    if (!aiPrompt.trim() || aiLoading) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt }),
      });
      const data = await res.json();
      setAiReply(data.summary || 'Chit updated.');
      if (Array.isArray(data.items)) onApplyAiCart(data.items);
      onToast?.('SplitBite AI added items to the chit.');
    } catch {
      setAiReply('Could not reach SplitBite AI right now.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleJoin = (e) => {
    e.preventDefault();
    const res = onAddMember(newMemberName);
    if (res?.ok) setNewMemberName('');
  };

  const handleCheckout = () => {
    if (subtotal <= 0) {
      onToast?.('Chit is empty — add at least one item before splitting.', 'error');
      return;
    }
    onGoSplit();
  };

  return (
    <div className="space-y-5">
      {/* Header & Live Countdown */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/15 pb-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">{group.name}</h2>
          <p className="text-xs text-ink-muted">{group.room}</p>
        </div>
        <div className="flex items-center gap-2.5">
          <span className={`rubber-stamp text-xs ${isClosed ? 'text-bad stamp-slam' : 'text-pen'}`}>
            {isClosed ? 'CLOSED' : 'CALLED'}
          </span>
          <span className={`rounded px-2.5 py-1 text-xs font-bold text-white ${isClosed ? 'bg-bad' : 'bg-ink'}`}>
            {isClosed ? '00:00' : formatTimer(secondsLeft)}
          </span>
          {isClosed && (
            <button
              type="button"
              onClick={onExtendTimer}
              className="rounded bg-swiggy px-2.5 py-1 text-xs font-bold text-white hover:bg-swiggy-dark"
            >
              Extend +5m
            </button>
          )}
        </div>
      </div>

      {/* 3-Column Desktop Layout */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Chai-Stall Chalkboard Menu */}
        <section className="chalkboard rounded-sm p-4 lg:col-span-5 lg:order-1 order-2">
          <div className="flex items-center justify-between border-b border-white/15 pb-2">
            <h3 className="font-hand text-2xl font-bold text-swiggy truncate">
              {activeRest?.name || 'Campus Menu'}
            </h3>
            <span className="shrink-0 text-[11px] text-white/70">
              {activeRest?.eta} · ★ {activeRest?.rating}
            </span>
          </div>

          <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-1">
            {restaurants.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelectRestaurant(r.id)}
                className={`shrink-0 rounded px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  r.id === selectedRestaurantId
                    ? 'bg-swiggy text-white'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {r.name.split(' ')[0]}
              </button>
            ))}
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-white/50" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chalkboard..."
                className="w-full rounded bg-white/10 py-1.5 pl-8 pr-2 text-xs text-white placeholder:text-white/50"
                aria-label="Search menu items"
              />
            </div>
            <button
              type="button"
              onClick={() => setVegOnly((v) => !v)}
              className={`rounded px-2.5 py-1.5 text-xs font-bold ${
                vegOnly ? 'bg-ok text-white' : 'bg-white/10 text-white/80'
              }`}
            >
              Veg
            </button>
            <button
              type="button"
              onClick={() => setExamWeek((e) => !e)}
              className={`flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-bold ${
                examWeek ? 'bg-swiggy text-white' : 'bg-white/10 text-white/80'
              }`}
            >
              <Moon className="h-3 w-3" />
              Exam
            </button>
          </div>

          <div className="mt-3 space-y-2.5 lg:max-h-[430px] lg:overflow-y-auto lg:pr-1">
            {filteredMenu.length === 0 ? (
              <p className="py-6 text-center text-xs text-white/60">
                No dishes match your filter. Try clearing search or Exam mode.
              </p>
            ) : (
              filteredMenu.map((item) => {
                const qty = selectedMember?.cart[item.id] || 0;
                return (
                  <div key={item.id} className="flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-1.5">
                        <span
                          className={`inline-block h-2 w-2 shrink-0 rounded-full ${
                            item.veg ? 'bg-ok' : 'bg-bad'
                          }`}
                        />
                        <span className="truncate font-semibold text-white">{item.name}</span>
                        <span className="flex-1 border-b border-dotted border-white/25" />
                        <span className="font-bold text-swiggy">{rs(item.price)}</span>
                      </div>
                      <p className="pl-3.5 text-[10px] text-white/60 truncate">{item.desc}</p>
                    </div>

                    {qty > 0 ? (
                      <div className="flex items-center gap-1 rounded bg-white/15 px-1.5 py-0.5">
                        <button
                          type="button"
                          disabled={isClosed}
                          onClick={() => onAddItem(selectedMember.id, item.id, -1)}
                          className="p-0.5 text-white hover:text-swiggy disabled:opacity-40"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-4 text-center font-bold text-white">{qty}</span>
                        <button
                          type="button"
                          disabled={isClosed || qty >= MAX_QTY}
                          onClick={() => onAddItem(selectedMember.id, item.id, 1)}
                          className="p-0.5 text-white hover:text-swiggy disabled:opacity-40"
                          aria-label={`Add ${item.name}`}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isClosed}
                        onClick={() => onAddItem(selectedMember.id, item.id, 1)}
                        className="rounded border border-white/30 px-2 py-0.5 text-[11px] font-bold text-white hover:border-swiggy hover:bg-swiggy disabled:opacity-40"
                        aria-label={`Add ${item.name}`}
                      >
                        +
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Center: The Pinned Paper Chit & Member Signatures */}
        <section className="paper-chit relative p-5 lg:col-span-4 lg:order-2 order-1">
          <div className="flex items-center justify-between border-b border-dashed border-line pb-2.5">
            <div>
              <h3 className="font-hand text-2xl font-bold text-pen">Floor Chit</h3>
              <p className="text-[11px] text-ink-muted">Tap a signature to add items for them</p>
            </div>
            <span className="font-display text-sm font-extrabold text-ink">{rs(subtotal)}</span>
          </div>

          <div className="mt-3 space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
            {members.map((m) => {
              const isSelected = m.id === selectedMemberId;
              const itemTotal = getMemberItemTotal(m, menu);
              const share = getMemberShare(m, members, menu, deliveryFee, discount, splitMode);
              const over = share > m.cap;
              const entries = Object.entries(m.cart).filter(([, q]) => q > 0);

              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMemberId(m.id)}
                  className={`w-full text-left rounded-sm border p-2.5 transition-colors ${
                    isSelected
                      ? 'border-pen bg-pen/5'
                      : 'border-line/70 bg-white/60 hover:border-pen/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-hand text-2xl font-bold text-pen leading-none">
                      {m.name} {m.veg ? '· Veg' : ''}
                    </span>
                    <span className={`text-xs font-bold ${over ? 'text-bad' : 'text-ink'}`}>
                      {rs(itemTotal)} / {rs(m.cap)}
                    </span>
                  </div>
                  <div className="mt-1 space-y-0.5 text-xs text-ink-muted">
                    {entries.length === 0 ? (
                      <span className="italic">No items signed yet</span>
                    ) : (
                      entries.map(([id, q]) => {
                        const it = menu.find((x) => String(x.id) === String(id));
                        return (
                          <div key={id} className="flex justify-between">
                            <span>
                              {q}× {it?.name}
                            </span>
                            <span>{rs((it?.price || 0) * q)}</span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Add floor-mate */}
          <form onSubmit={handleJoin} className="mt-3 flex gap-1.5 border-t border-dashed border-line pt-3">
            <input
              type="text"
              value={newMemberName}
              onChange={(e) => setNewMemberName(e.target.value)}
              placeholder="Add floor-mate name..."
              className="min-w-0 flex-1 border-b border-line bg-transparent px-1 py-1 text-xs text-ink focus:border-pen focus:outline-none"
              aria-label="Add floor-mate name"
            />
            <button
              type="submit"
              disabled={isClosed}
              className="inline-flex items-center gap-1 rounded bg-pen px-2.5 py-1 text-xs font-bold text-white disabled:opacity-40"
              aria-label="Add member to table"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Join
            </button>
          </form>
        </section>

        {/* Right: Train-Ticket Progress, Nudges & AI */}
        <section className="space-y-4 lg:col-span-3 lg:order-3 order-3">
          <div className="ticket-strip p-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-ink">Delivery Ticket</span>
              <span className={subtotal >= freeAt ? 'text-ok' : 'text-swiggy'}>
                {subtotal >= freeAt ? 'FREE' : `${rs(freeAt - subtotal)} left`}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-1">
              {[25, 50, 75, 100].map((mark) => {
                const punched = progressPct >= mark;
                return (
                  <div
                    key={mark}
                    className={`flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-bold transition-colors ${
                      punched
                        ? 'border-ok bg-ok text-white'
                        : 'border-dashed border-ink-muted bg-cream text-ink-muted'
                    }`}
                  >
                    {punched ? '✓' : `${mark}%`}
                  </div>
                );
              })}
            </div>

            <div className="mt-3 space-y-1.5">
              {subtotal >= discAt ? (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ok">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  15% Group Discount (−{rs(discount)})
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-swiggy" />
                  {rs(discAt - subtotal)} more for 15% off
                </div>
              )}

              {mixedDiet && (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-pen">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  Mixed veg &amp; non-veg table — pack veg items separately
                </div>
              )}

              {overBudgetMembers.map((m) => (
                <div key={m.id} className="flex items-center gap-1.5 text-xs font-semibold text-bad">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  {m.name} over {rs(m.cap)} cap
                </div>
              ))}
            </div>
          </div>

          <div className="paper-chit p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-pen">
              <Sparkles className="h-3.5 w-3.5 text-swiggy" />
              Ask SplitBite AI
            </div>
            <form onSubmit={handleAskAi} className="mt-2 flex gap-1.5">
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="5 people, Rs 150 each, 2 veg"
                className="min-w-0 flex-1 border-b border-line bg-transparent px-1 py-1.5 text-xs text-ink focus:border-pen focus:outline-none"
                aria-label="Ask SplitBite AI"
              />
              <button
                type="submit"
                disabled={aiLoading || isClosed}
                className="rounded bg-swiggy px-2.5 py-1.5 text-xs font-bold text-white hover:bg-swiggy-dark disabled:opacity-50"
                aria-label="Send to AI"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
            {aiReply && <p className="mt-2 text-xs font-medium text-pen">{aiReply}</p>}
          </div>

          {/* Dine-out Booking Panel */}
          {showDineout && (
            <div className="paper-chit p-3.5 space-y-2">
              <p className="text-xs font-bold text-ink">
                Swiggy Dineout · {members.length} guests · 20% off
              </p>
              <select
                value={dineoutSlot}
                onChange={(e) => setDineoutSlot(e.target.value)}
                className="w-full rounded border border-line bg-white px-2 py-1 text-xs"
                aria-label="Select Dineout time slot"
              >
                <option>8:30 PM</option>
                <option>9:30 PM</option>
                <option>10:30 PM</option>
              </select>
              <button
                type="button"
                onClick={() => onBookDineout(dineoutSlot)}
                className="w-full rounded bg-pen py-2 text-xs font-bold text-white"
              >
                Confirm Dineout Table
              </button>
            </div>
          )}

          <div className="space-y-2">
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full rounded-xl bg-swiggy px-4 py-3 text-xs font-bold text-white shadow-[2px_3px_0px_#2B2118] hover:bg-swiggy-dark"
            >
              Split &amp; Pay ({rs(subtotal + deliveryFee - discount)})
            </button>
            <button
              type="button"
              onClick={() => setShowDineout((s) => !s)}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-ink bg-chit px-4 py-2.5 text-xs font-bold text-ink hover:bg-cream"
            >
              <PartyPopper className="h-3.5 w-3.5 text-swiggy" />
              Table Dine-out
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
