import React, { useEffect, useRef, useState } from 'react';
import Chart from 'chart.js/auto';

export default function InsightsPage() {
  const [insights, setInsights] = useState(null);
  const peakCanvasRef = useRef(null);
  const examCanvasRef = useRef(null);

  useEffect(() => {
    fetch('/api/insights')
      .then((r) => r.json())
      .then(setInsights)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!insights || !peakCanvasRef.current || !examCanvasRef.current) return;

    const peakChart = new Chart(peakCanvasRef.current, {
      type: 'bar',
      data: {
        labels: insights.peakHours.map((h) => h.label),
        datasets: [
          {
            label: 'Table Orders',
            data: insights.peakHours.map((h) => h.count),
            backgroundColor: insights.peakHours.map((h) =>
              h.label === '11 PM' || h.label === '12 AM' ? '#FC8019' : '#2B2118'
            ),
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { stepSize: 2 } } },
      },
    });

    const examChart = new Chart(examCanvasRef.current, {
      type: 'doughnut',
      data: {
        labels: ['Exam Week Tables', 'Regular Week Tables'],
        datasets: [
          {
            data: [insights.examVsRegular.examOrders, insights.examVsRegular.regularOrders],
            backgroundColor: ['#FC8019', '#2A4D9B'],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom' } },
      },
    });

    return () => {
      peakChart.destroy();
      examChart.destroy();
    };
  }, [insights]);

  if (!insights) {
    return <p className="text-sm text-ink-muted">Loading insights from orders.json...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/15 pb-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">Insights for Swiggy</h2>
          <p className="text-xs text-ink-muted">
            Computed from {insights.totalOrders} campus table orders over 6 weeks
          </p>
        </div>
        <span className="rounded border border-ink/20 bg-chit px-2.5 py-1 text-xs font-semibold text-ink-muted">
          Pilot simulation
        </span>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="paper-chit p-4">
          <p className="text-xs text-ink-muted">Avg Table Size</p>
          <p className="font-display mt-1 text-2xl font-extrabold text-ink">
            {insights.avgTableSize} students
          </p>
        </div>
        <div className="paper-chit p-4">
          <p className="text-xs text-ink-muted">AOV Uplift vs Solo</p>
          <p className="font-display mt-1 text-2xl font-extrabold text-swiggy">
            +{insights.aovUpliftPct}%
          </p>
        </div>
        <div className="paper-chit p-4">
          <p className="text-xs text-ink-muted">7-Day Repeat Rate</p>
          <p className="font-display mt-1 text-2xl font-extrabold text-ink">
            {insights.repeatRatePct}%
          </p>
        </div>
        <div className="paper-chit p-4">
          <p className="text-xs text-ink-muted">Delivery Cost / Student</p>
          <p className="font-display mt-1 text-2xl font-extrabold text-ok">
            ₹{insights.deliveryCostPerStudent}
          </p>
        </div>
      </div>

      {/* Chart.js Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="paper-chit p-5">
          <h3 className="font-display text-base font-bold text-ink">Late-Night Peak Hours</h3>
          <p className="mb-3 text-xs text-ink-muted">Orders by hour (8 PM – 2 AM)</p>
          <canvas ref={peakCanvasRef} />
        </section>

        <section className="paper-chit p-5">
          <h3 className="font-display text-base font-bold text-ink">Exam Week vs Regular</h3>
          <p className="mb-3 text-xs text-ink-muted">Share of table orders during exam weeks</p>
          <div className="mx-auto max-w-[260px]">
            <canvas ref={examCanvasRef} />
          </div>
        </section>
      </div>
    </div>
  );
}
