import React from 'react';

export default function PilotPage() {
  return (
    <div className="space-y-8">
      <div className="border-b border-ink/15 pb-3">
        <h2 className="font-display text-2xl font-bold text-ink">How we would pilot this</h2>
        <p className="text-xs text-ink-muted">
          12-week campus rollout plan for Swiggy Food &amp; Dineout
        </p>
      </div>

      {/* 3 Phases */}
      <section className="grid gap-6 md:grid-cols-3">
        <div className="paper-chit -rotate-1 p-5">
          <span className="font-hand text-2xl font-bold text-swiggy">Phase 1 · Weeks 1–3</span>
          <h3 className="font-display mt-1 text-lg font-bold text-ink">1 Hostel, 150 Students</h3>
          <p className="mt-1.5 text-sm text-ink-muted">
            Launch in Hostel C (3 floors) with 4 late-night partner kitchens. Validate single-drop rider batching and UPI split completion.
          </p>
        </div>

        <div className="paper-chit rotate-1 p-5">
          <span className="font-hand text-2xl font-bold text-swiggy">Phase 2 · Weeks 4–8</span>
          <h3 className="font-display mt-1 text-lg font-bold text-ink">Full Campus + Exam Week</h3>
          <p className="mt-1.5 text-sm text-ink-muted">
            Expand to Hostels A, B, and C. Turn on Hostel Mess Scoreboard, DineCash streaks, and Exam Week quiet-drop mode.
          </p>
        </div>

        <div className="paper-chit -rotate-1 p-5">
          <span className="font-hand text-2xl font-bold text-swiggy">Phase 3 · Weeks 9–12</span>
          <h3 className="font-display mt-1 text-lg font-bold text-ink">Dineout + 5 Campuses</h3>
          <p className="mt-1.5 text-sm text-ink-muted">
            Enable Table Dine-out for birthday/club celebrations and replicate the playbook across 5 engineering campuses.
          </p>
        </div>
      </section>

      {/* Cost Estimate, KPIs & Risks */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="paper-chit p-5">
          <h3 className="font-display text-base font-bold text-ink">Pilot Cost Estimate</h3>
          <ul className="mt-3 space-y-2 text-xs text-ink-muted">
            <li className="flex justify-between"><span>DineCash seed pool</span><strong className="text-ink">₹35,000</strong></li>
            <li className="flex justify-between"><span>Campus ambassadors (3)</span><strong className="text-ink">₹24,000</strong></li>
            <li className="flex justify-between"><span>QR posters &amp; notice boards</span><strong className="text-ink">₹6,000</strong></li>
            <li className="flex justify-between border-t border-dashed border-line pt-2 text-sm font-bold text-ink">
              <span>Total 12-week budget</span><span className="text-swiggy">₹65,000</span>
            </li>
          </ul>
        </div>

        <div className="paper-chit p-5">
          <h3 className="font-display text-base font-bold text-ink">Success KPIs</h3>
          <ul className="mt-3 space-y-2 text-xs text-ink-muted">
            <li><strong className="text-ink">3.5+</strong> average students per Table</li>
            <li><strong className="text-ink">+50%</strong> AOV uplift vs solo campus orders</li>
            <li><strong className="text-ink">&lt; ₹15</strong> delivery cost per student</li>
            <li><strong className="text-ink">70%+</strong> 7-day repeat table rate</li>
          </ul>
        </div>

        <div className="paper-chit p-5">
          <h3 className="font-display text-base font-bold text-ink">Key Risks &amp; Mitigations</h3>
          <ul className="mt-3 space-y-2 text-xs text-ink-muted">
            <li><strong className="text-ink">Unpaid shares:</strong> Owner can cover pending shares or nudge via WhatsApp.</li>
            <li><strong className="text-ink">Gate congestion:</strong> 15-min closing timer batches riders cleanly.</li>
            <li><strong className="text-ink">Dietary mix-ups:</strong> Veg-safe tags &amp; conflict alerts on the chit.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
