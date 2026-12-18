import React, { useEffect, useRef, useState } from 'react';
import {
  Home,
  Utensils,
  Receipt,
  MapPin,
  Trophy,
  BarChart3,
  HelpCircle,
  Compass,
  RotateCcw,
} from 'lucide-react';
import LandingPage from './pages/LandingPage';
import TableSetupPage from './pages/TableSetupPage';
import LiveTablePage from './pages/LiveTablePage';
import SplitPayPage from './pages/SplitPayPage';
import TrackingPage from './pages/TrackingPage';
import RewardsPage from './pages/RewardsPage';
import InsightsPage from './pages/InsightsPage';
import WhySwiggyPage from './pages/WhySwiggyPage';
import PilotPage from './pages/PilotPage';
import { INITIAL_MEMBERS, addMemberSafe, clampQty } from './data/tableState';
import LOCAL_RESTAURANTS from '../data/restaurants.json';
import LOCAL_MENU from '../data/menu.json';
import LOCAL_SURVEY from '../data/survey.json';

const NAV_ITEMS = [
  { id: 'landing', label: 'Home', icon: Home },
  { id: 'table', label: 'The Table', icon: Utensils },
  { id: 'split', label: 'Split & Pay', icon: Receipt },
  { id: 'tracking', label: 'Track', icon: MapPin },
  { id: 'rewards', label: 'Rewards', icon: Trophy },
  { id: 'insights', label: 'Insights', icon: BarChart3 },
  { id: 'why', label: 'Why Swiggy', icon: HelpCircle },
  { id: 'pilot', label: 'Pilot', icon: Compass },
];

const STORAGE_KEY = 'splitbite_state_v2';

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useRef(loadSavedState()).current;

  const getInitialPage = () => {
    const hash = window.location.hash.replace('#', '');
    if (NAV_ITEMS.some((n) => n.id === hash) || hash === 'setup') return hash;
    return 'landing';
  };

  const [page, setPageState] = useState(getInitialPage);
  const [isLiveMcp, setIsLiveMcp] = useState(false);
  const [restaurants, setRestaurants] = useState([]);
  const [menu, setMenu] = useState([]);
  const [survey, setSurvey] = useState(null);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState(
    saved?.selectedRestaurantId || 'rest-biryani'
  );

  const [group, setGroup] = useState(
    saved?.group || {
      name: 'Block C Late Night',
      room: 'Hostel C, 2nd Floor',
      mins: 15,
      cap: 200,
    }
  );
  const [secondsLeft, setSecondsLeft] = useState(saved?.secondsLeft ?? 15 * 60);
  const [examWeek, setExamWeek] = useState(saved?.examWeek ?? false);
  const [splitMode, setSplitMode] = useState(saved?.splitMode || 'itemized');
  const [members, setMembers] = useState(saved?.members || INITIAL_MEMBERS);
  const [orderInfo, setOrderInfo] = useState(saved?.orderInfo || null);
  const [trackStep, setTrackStep] = useState(saved?.trackStep ?? 0);
  const [pts, setPts] = useState(saved?.pts ?? 420);
  const [demoRunning, setDemoRunning] = useState(false);
  const [toast, setToast] = useState(null);
  const demoTimers = useRef([]);

  const setPage = (next) => {
    setPageState(next);
    if (window.location.hash !== `#${next}`) {
      window.location.hash = next;
    }
  };

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (NAV_ITEMS.some((n) => n.id === hash) || hash === 'setup') {
        setPageState(hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          selectedRestaurantId,
          group,
          secondsLeft,
          examWeek,
          splitMode,
          members,
          orderInfo,
          trackStep,
          pts,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [selectedRestaurantId, group, secondsLeft, examWeek, splitMode, members, orderInfo, trackStep, pts]);

  // Countdown timer when on The Table
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [secondsLeft]);

  useEffect(() => {
    async function loadData() {
      try {
        const [rRes, mRes, sRes] = await Promise.all([
          fetch('/api/restaurants'),
          fetch('/api/menu'),
          fetch('/api/survey'),
        ]);
        const rData = await rRes.json();
        const mData = await mRes.json();
        const sData = await sRes.json();
        setRestaurants(rData.restaurants || LOCAL_RESTAURANTS);
        setMenu(mData.items || LOCAL_MENU);
        setSurvey(sData?.questions ? sData : LOCAL_SURVEY);
        setIsLiveMcp(rData.source === 'mcp' || mData.source === 'mcp');
      } catch {
        setRestaurants(LOCAL_RESTAURANTS);
        setMenu(LOCAL_MENU);
        setSurvey(LOCAL_SURVEY);
        setIsLiveMcp(false);
      }
    }
    loadData();
  }, []);

  const showToast = (message, type = 'ok') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2800);
  };

  const handleAddItem = (memberId, itemId, delta) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== memberId) return m;
        const nextQty = clampQty((m.cart[itemId] || 0) + delta);
        const nextCart = { ...m.cart };
        if (nextQty === 0) delete nextCart[itemId];
        else nextCart[itemId] = nextQty;
        return { ...m, cart: nextCart, adjusted: m.paid ? true : m.adjusted };
      })
    );
  };

  const handleAddMember = (name) => {
    const res = addMemberSafe(members, name, true, group.cap);
    if (!res.ok) {
      showToast(res.error, 'error');
      return res;
    }
    setMembers(res.members);
    showToast(`${name.trim()} joined the table.`);
    return res;
  };

  const handleApplyAiCart = (items) => {
    setMembers((prev) =>
      prev.map((m, idx) => {
        if (idx !== 0) return m;
        const nextCart = { ...m.cart };
        items.forEach(({ id, qty }) => {
          nextCart[id] = clampQty((nextCart[id] || 0) + qty);
        });
        return { ...m, cart: nextCart, adjusted: m.paid ? true : m.adjusted };
      })
    );
  };

  const handleTogglePaid = (memberId) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId ? { ...m, paid: !m.paid, adjusted: false } : m
      )
    );
  };

  const handlePlaceOrder = async (mode = 'delivery', slot = null) => {
    try {
      const res = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableName: group.name,
          hostel: group.room,
          restaurantId: selectedRestaurantId,
          mode,
          slot,
        }),
      });
      const data = await res.json();
      setOrderInfo(data);
    } catch {
      setOrderInfo({ orderId: 'SB-482910', mode, status: 'Confirmed' });
    }
    setTrackStep(0);
    setPts((p) => p + 50);
    showToast(mode === 'dineout' ? 'Dineout table reserved!' : 'Group order placed!');
    setPage('tracking');
  };

  const stopDemo = () => {
    demoTimers.current.forEach(clearTimeout);
    demoTimers.current = [];
    setDemoRunning(false);
  };

  const handleStartDemo = () => {
    stopDemo();
    setDemoRunning(true);
    setPage('setup');
    const sequence = [
      { p: 'table', delay: 1800 },
      { p: 'split', delay: 4200 },
      { p: 'tracking', delay: 6500 },
      { p: 'rewards', delay: 8500 },
      { p: 'insights', delay: 10500 },
      { p: 'why', delay: 12500 },
      { p: 'pilot', delay: 14500 },
    ];
    demoTimers.current = sequence.map(({ p, delay }) =>
      setTimeout(() => setPage(p), delay)
    );
    demoTimers.current.push(setTimeout(() => setDemoRunning(false), 15000));
  };

  const handleResetDemo = () => {
    stopDemo();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    setGroup({ name: 'Block C Late Night', room: 'Hostel C, 2nd Floor', mins: 15, cap: 200 });
    setSecondsLeft(15 * 60);
    setExamWeek(false);
    setSplitMode('itemized');
    setMembers(INITIAL_MEMBERS);
    setOrderInfo(null);
    setTrackStep(0);
    setPts(420);
    setPage('landing');
    showToast('Demo state reset.');
  };

  return (
    <div className="min-h-screen text-ink flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-swiggy-dark/20 bg-swiggy text-white">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-4 py-3 md:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setPage('landing')}
              className="font-display text-2xl font-extrabold tracking-tight"
            >
              SplitBite
            </button>

            <nav aria-label="Desktop navigation" className="hidden md:flex items-center gap-1">
              {NAV_ITEMS.map(({ id, label }) => {
                const active = page === id || (id === 'landing' && page === 'setup');
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPage(id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs lg:text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-chit text-ink'
                        : 'text-white/90 hover:bg-white/15 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {demoRunning && (
              <button
                type="button"
                onClick={stopDemo}
                className="rounded-full bg-ink px-2.5 py-1 text-xs font-bold text-white"
              >
                Stop Demo
              </button>
            )}
            {isLiveMcp && (
              <span className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold">
                Live on Swiggy
              </span>
            )}
            <button
              type="button"
              onClick={handleResetDemo}
              title="Reset demo state"
              aria-label="Reset demo state"
              className="rounded-lg bg-white/15 p-1.5 text-white hover:bg-white/25"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Toast Note */}
      {toast && (
        <div
          role="status"
          className={`fixed right-4 top-16 z-40 paper-chit px-4 py-2.5 text-xs font-bold ${
            toast.type === 'error' ? 'border-bad text-bad' : 'border-ok text-ok'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 pb-24 md:px-8 md:py-10 md:pb-12">
        {page === 'landing' && (
          <LandingPage onNavigate={setPage} onStartDemo={handleStartDemo} survey={survey} />
        )}
        {page === 'setup' && (
          <div className="mx-auto max-w-xl">
            <TableSetupPage
              group={group}
              setGroup={(g) => {
                setGroup(g);
                setSecondsLeft((g.mins || 15) * 60);
              }}
              examWeek={examWeek}
              setExamWeek={setExamWeek}
              onLaunchTable={() => setPage('table')}
            />
          </div>
        )}
        {page === 'table' && (
          <LiveTablePage
            group={group}
            members={members}
            menu={menu}
            restaurants={restaurants}
            selectedRestaurantId={selectedRestaurantId}
            onSelectRestaurant={setSelectedRestaurantId}
            examWeek={examWeek}
            setExamWeek={setExamWeek}
            splitMode={splitMode}
            secondsLeft={secondsLeft}
            onExtendTimer={() => {
              setSecondsLeft((s) => s + 300);
              showToast('Table extended by 5 minutes.');
            }}
            onAddItem={handleAddItem}
            onAddMember={handleAddMember}
            onApplyAiCart={handleApplyAiCart}
            onBookDineout={(slot) => handlePlaceOrder('dineout', slot)}
            onGoSplit={() => setPage('split')}
            onToast={showToast}
          />
        )}
        {page === 'split' && (
          <div className="mx-auto max-w-2xl">
            <SplitPayPage
              members={members}
              menu={menu}
              splitMode={splitMode}
              setSplitMode={setSplitMode}
              onTogglePaid={handleTogglePaid}
              onPlaceOrder={() => handlePlaceOrder('delivery')}
              onToast={showToast}
            />
          </div>
        )}
        {page === 'tracking' && (
          <div className="mx-auto max-w-2xl">
            <TrackingPage
              orderInfo={orderInfo}
              group={group}
              examWeek={examWeek}
              step={trackStep}
              onAdvanceStep={() => setTrackStep((s) => Math.min(3, s + 1))}
              onGoRewards={() => setPage('rewards')}
            />
          </div>
        )}
        {page === 'rewards' && (
          <div className="mx-auto max-w-3xl">
            <RewardsPage pts={pts} />
          </div>
        )}
        {page === 'insights' && <InsightsPage />}
        {page === 'why' && <WhySwiggyPage survey={survey} />}
        {page === 'pilot' && <PilotPage />}
      </main>

      {/* Mobile Bottom Navigation (< 768px) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-8 border-t border-line bg-chit py-1.5 md:hidden"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = page === id || (id === 'landing' && page === 'setup');
          return (
            <button
              key={id}
              type="button"
              onClick={() => setPage(id)}
              className={`flex flex-col items-center justify-center py-1 text-[9px] font-bold transition-colors ${
                active ? 'text-swiggy' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Icon className="mb-0.5 h-4 w-4" />
              {label.split(' ')[0]}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
