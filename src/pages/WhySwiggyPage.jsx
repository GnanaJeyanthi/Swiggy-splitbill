import React from 'react';

export default function WhySwiggyPage({ survey }) {
  if (!survey) {
    return <p className="text-sm text-ink-muted">Loading campus survey...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-ink/15 pb-3">
        <h2 className="font-display text-2xl font-bold text-ink">Why Swiggy</h2>
        <p className="text-xs text-ink-muted">
          Campus survey results (n = {survey.sampleSize} hostel students)
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {survey.questions.map((q, idx) => (
          <div key={q.id} className={`paper-chit p-5 ${idx % 2 === 0 ? '-rotate-1' : 'rotate-1'}`}>
            <span className="font-hand text-xl font-bold text-pen">Q{idx + 1}.</span>
            <p className="mt-1 text-sm font-semibold text-ink">{q.question}</p>
            <div className="mt-4 flex items-baseline gap-2 border-t border-dashed border-line pt-3">
              <span className="font-display text-3xl font-extrabold text-swiggy">
                {q.highlightPct}%
              </span>
              <span className="text-xs font-medium text-ink-muted">{q.highlightLabel}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
