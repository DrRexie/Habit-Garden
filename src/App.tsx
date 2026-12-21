import { Plus, ShieldCheck, WifiOff } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BloomCelebration } from './components/BloomCelebration';
import { HabitCard } from './components/HabitCard';
import { HabitSheet } from './components/HabitSheet';
import { MonthlyDashboard } from './components/MonthlyDashboard';
import { PrivacyDataSheet } from './components/PrivacyDataSheet';
import { ProgressRing } from './components/ProgressRing';
import { PWAInstallButton } from './components/PWAInstallButton';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { STAGE_LABELS, STAGE_ORDER, type GardenState, type Habit, type PlantSpecies } from './types/habit';
import {
  clearGardenState,
  createDefaultState,
  formatCompactDate,
  formatDisplayDate,
  generateHabitId,
  getGreeting,
  getGrowthStage,
  getTodayKey,
  loadGardenState,
  pickNextSpecies,
  saveGardenState,
} from './utils/garden';

type SheetState =
  | { open: false }
  | { open: true; mode: 'add' }
  | { open: true; mode: 'edit'; habit: Habit };

type ViewMode = 'today' | 'month';

export default function App() {
  const [garden, setGarden] = useState<GardenState>(() => loadGardenState());
  const [todayKey, setTodayKey] = useState<string>(() => getTodayKey());
  const [greeting, setGreeting] = useState<string>(() => getGreeting());
  const [viewMode, setViewMode] = useState<ViewMode>('today');
  const [sheet, setSheet] = useState<SheetState>({ open: false });
  const [showPrivacySheet, setShowPrivacySheet] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const isOnline = useOnlineStatus();

  const commitGarden = useCallback((updater: (prev: GardenState) => GardenState) => {
    setGarden((prev) => {
      const next = updater(prev);
      saveGardenState(next);
      return next;
    });
  }, []);

  // Ensure persistence stays synchronized on state changes.
  useEffect(() => {
    saveGardenState(garden);
  }, [garden]);

  // Keep date and greeting accurate across midnight or app resume.
  useEffect(() => {
    const syncClock = () => {
      const nextKey = getTodayKey();
      setTodayKey((prev) => (prev === nextKey ? prev : nextKey));
      const nextGreeting = getGreeting();
      setGreeting((prev) => (prev === nextGreeting ? prev : nextGreeting));
    };
    window.addEventListener('focus', syncClock);
    document.addEventListener('visibilitychange', syncClock);
    const interval = window.setInterval(syncClock, 60_000);
    return () => {
      window.removeEventListener('focus', syncClock);
      document.removeEventListener('visibilitychange', syncClock);
      window.clearInterval(interval);
    };
  }, []);

  const { fullDate, compactDate } = useMemo(() => {
    const [y, m, d] = todayKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return {
      fullDate: formatDisplayDate(dt),
      compactDate: formatCompactDate(dt),
    };
  }, [todayKey]);

  const totalHabits = garden.habits.length;
  const completedTodayCount = useMemo(
    () => garden.habits.filter((h) => h.completedDates.includes(todayKey)).length,
    [garden.habits, todayKey],
  );
  const allBloomed = totalHabits > 0 && completedTodayCount === totalHabits;
  const remainingCount = totalHabits - completedTodayCount;

  const bloomCount = useMemo(
    () => garden.habits.filter((h) => getGrowthStage(h.completedDates) === 'flower').length,
    [garden.habits],
  );

  // Trigger the celebration purely when transitioning from incomplete to all-done after mount.
  const prevAllBloomedRef = useRef<boolean | null>(null);
  const lastToggleDateRef = useRef<string | null>(null);

  useEffect(() => {
    if (prevAllBloomedRef.current === null) {
      prevAllBloomedRef.current = allBloomed;
      return;
    }
    const transitionedToBloom = !prevAllBloomedRef.current && allBloomed;
    prevAllBloomedRef.current = allBloomed;
    if (transitionedToBloom && lastToggleDateRef.current === todayKey) {
      setShowCelebration(true);
    }
  }, [allBloomed, todayKey]);

  const handleToggleHabitOnDate = useCallback(
    (id: string, dateKey: string) => {
      if (dateKey === todayKey) {
        lastToggleDateRef.current = todayKey;
      }
      commitGarden((prev) => {
        const nextHabits = prev.habits.map((habit) => {
          if (habit.id !== id) return habit;
          const isDone = habit.completedDates.includes(dateKey);
          const nextDates = isDone
            ? habit.completedDates.filter((d) => d !== dateKey)
            : Array.from(new Set([...habit.completedDates, dateKey])).sort();
          return { ...habit, completedDates: nextDates };
        });

        const nowAllDoneToday =
          dateKey === todayKey &&
          nextHabits.length > 0 &&
          nextHabits.every((h) => h.completedDates.includes(todayKey));

        return {
          ...prev,
          habits: nextHabits,
          lastCelebratedDate: nowAllDoneToday ? todayKey : prev.lastCelebratedDate,
        };
      });
    },
    [commitGarden, todayKey],
  );

  const handleToggleToday = useCallback(
    (id: string) => {
      handleToggleHabitOnDate(id, todayKey);
    },
    [handleToggleHabitOnDate, todayKey],
  );

  const handleSaveHabit = useCallback(
    (name: string, species: PlantSpecies) => {
      const currentSheet = sheet;
      commitGarden((prev) => {
        if (currentSheet.open && currentSheet.mode === 'edit') {
          return {
            ...prev,
            habits: prev.habits.map((h) =>
              h.id === currentSheet.habit.id ? { ...h, name, species } : h,
            ),
          };
        }
        const nextHabit: Habit = {
          id: generateHabitId(),
          name,
          species,
          completedDates: [],
          createdAt: todayKey,
        };
        return { ...prev, habits: [...prev.habits, nextHabit] };
      });
      setSheet({ open: false });
    },
    [commitGarden, sheet, todayKey],
  );

  const handleDeleteHabit = useCallback(
    (id: string) => {
      commitGarden((prev) => ({
        ...prev,
        habits: prev.habits.filter((h) => h.id !== id),
      }));
      setSheet({ open: false });
    },
    [commitGarden],
  );

  const handleResetDefaults = useCallback(() => {
    const fresh = createDefaultState();
    saveGardenState(fresh);
    setGarden(fresh);
  }, []);

  const handleDeleteAllData = useCallback(() => {
    const empty = clearGardenState();
    setGarden(empty);
  }, []);

  const dismissCelebration = useCallback(() => {
    setShowCelebration(false);
  }, []);

  const defaultSpecies = useMemo(() => pickNextSpecies(garden.habits), [garden.habits]);

  return (
    <div className="relative min-h-[100svh] w-full overflow-x-clip">
      {/* Minimal single-line top bar */}
      <header className="pt-safe px-safe mx-auto flex max-w-5xl items-center justify-between gap-3 pb-3 sm:px-8 sm:pt-6">
        <div className="flex min-w-0 items-center gap-2">
          <svg viewBox="0 0 28 28" className="h-6 w-6 shrink-0" aria-hidden="true">
            <rect
              x="6"
              y="6"
              width="16"
              height="16"
              fill="none"
              stroke="#D9AD46"
              strokeWidth="1.25"
            />
            <rect
              x="6"
              y="6"
              width="16"
              height="16"
              fill="none"
              stroke="#F2CE74"
              strokeWidth="1.25"
              transform="rotate(45 14 14)"
            />
            <circle cx="14" cy="14" r="2.2" fill="#D9AD46" />
          </svg>
          <span className="font-display truncate text-xl font-semibold tracking-tight text-[#F4ECE0] whitespace-nowrap">
            Habit Garden
          </span>
        </div>

        <p className="shrink-0 text-xs text-[#B8A88C] tabular-nums whitespace-nowrap">
          <span className="sm:hidden">{compactDate}</span>
          <span className="hidden sm:inline">{fullDate}</span>
        </p>
      </header>

      {/* Main adaptive layout */}
      <main className="px-safe mx-auto max-w-5xl pb-28 pt-2 sm:px-8 lg:flex lg:items-start lg:gap-12 lg:pb-14 lg:pt-6">
        {/* Left sanctuary column: greeting, ring & stage legend */}
        <section
          aria-label="Daily progress"
          className="flex flex-col items-center text-center lg:sticky lg:top-8 lg:w-[320px] lg:shrink-0 lg:items-center"
        >
          <div className="max-w-sm px-2">
            <p className="text-sm text-[#B8A88C]">{greeting},</p>
            <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-[#F4ECE0] sm:text-[44px] [text-wrap:balance]">
              {garden.ownerName}
            </h1>
          </div>

          <div className="mt-5 w-full sm:mt-6">
            <ProgressRing
              completed={completedTodayCount}
              total={totalHabits}
              allBloomed={allBloomed}
            />
          </div>

          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#E6D7BE]">
            {totalHabits === 0
              ? 'Plant your first habit to begin growing.'
              : allBloomed
                ? 'Every habit is complete. Your whole garden is in bloom.'
                : `${remainingCount} habit${remainingCount === 1 ? '' : 's'} left to bloom today.`}
          </p>

          {bloomCount > 0 && (
            <p className="mt-1.5 text-xs text-[#B8A88C] tabular-nums">
              {bloomCount} in full flower
            </p>
          )}

          {/* Stage progression guide */}
          <div className="mt-5 flex w-full max-w-[260px] flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] text-[#B8A88C]">
            {STAGE_ORDER.map((stage, idx) => (
              <span key={stage} className="inline-flex items-center gap-2 whitespace-nowrap">
                <span>{STAGE_LABELS[stage]}</span>
                {idx < STAGE_ORDER.length - 1 && (
                  <span aria-hidden="true" className="text-[#D9AD46]/55">
                    ·
                  </span>
                )}
              </span>
            ))}
          </div>

          {/* Offline notice (only shown when offline) */}
          {!isOnline && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#D9AD46]/25 bg-[#122038] px-3 py-2 text-xs text-[#E6D7BE]">
              <WifiOff className="h-3.5 w-3.5 shrink-0 text-[#D9AD46]" aria-hidden="true" />
              <span>Offline — changes save on this device</span>
            </div>
          )}

          {/* Desktop primary action button */}
          <button
            type="button"
            onClick={() => setSheet({ open: true, mode: 'add' })}
            className="mt-7 hidden min-h-[48px] w-full max-w-[240px] items-center justify-center gap-2 rounded-xl bg-[#D9AD46] px-5 py-2.5 text-sm font-semibold text-[#0C1628] transition-colors hover:bg-[#F2CE74] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1628] lg:flex"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            Add habit
          </button>
        </section>

        {/* Right workspace column: Today / Month toggle + view content */}
        <section aria-label="Habits workspace" className="mt-7 min-w-0 flex-1 lg:mt-1">
          {/* Interactive view switcher */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Garden view"
              className="inline-flex items-center rounded-xl border border-[#D9AD46]/20 bg-[#122038] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'today'}
                onClick={() => setViewMode('today')}
                className={`min-h-[40px] rounded-lg px-4 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74] ${
                  viewMode === 'today'
                    ? 'bg-[#D9AD46] text-[#0C1628]'
                    : 'text-[#B8A88C] hover:text-[#F4ECE0]'
                }`}
              >
                Today
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'month'}
                onClick={() => setViewMode('month')}
                className={`min-h-[40px] rounded-lg px-4 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74] ${
                  viewMode === 'month'
                    ? 'bg-[#D9AD46] text-[#0C1628]'
                    : 'text-[#B8A88C] hover:text-[#F4ECE0]'
                }`}
              >
                Month
              </button>
            </div>

            {viewMode === 'today' && totalHabits > 0 && (
              <span className="text-xs text-[#B8A88C] whitespace-nowrap">
                Tap a plant to tick
              </span>
            )}
          </div>

          {viewMode === 'month' ? (
            <MonthlyDashboard
              habits={garden.habits}
              todayKey={todayKey}
              onToggleDate={handleToggleHabitOnDate}
            />
          ) : (
            <>
              {/* Serene full-bloom confirmation strip */}
              {allBloomed && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F2CE74]/45 bg-[#1B2D4D]/90 px-4 py-3">
                  <div className="min-w-0">
                    <p className="font-display text-lg font-semibold text-[#F2CE74]">
                      Garden in full bloom
                    </p>
                    <p className="text-xs text-[#E6D7BE]">
                      All {totalHabits} habits checked off today.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCelebration(true)}
                    className="min-h-[44px] shrink-0 rounded-xl border border-[#F2CE74]/40 px-3.5 text-xs font-medium text-[#F4ECE0] transition-colors hover:bg-[#D9AD46]/15 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
                  >
                    Replay bloom
                  </button>
                </div>
              )}

              {totalHabits === 0 ? (
                <div className="desert-card-pattern flex flex-col items-center justify-center rounded-2xl border border-[#D9AD46]/20 bg-[#122038] px-6 py-12 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#D9AD46]/30 text-[#D9AD46]">
                    <Plus className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="font-display text-2xl font-semibold text-[#F4ECE0]">
                    An empty sandbed
                  </p>
                  <p className="mt-1.5 max-w-xs text-sm text-[#B8A88C]">
                    Add your first daily habit to plant a seed and watch it grow.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSheet({ open: true, mode: 'add' })}
                    className="mt-5 min-h-[48px] rounded-xl bg-[#D9AD46] px-5 text-sm font-semibold text-[#0C1628] transition-colors hover:bg-[#F2CE74] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
                  >
                    Add habit
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
                  {garden.habits.map((habit) => (
                    <HabitCard
                      key={habit.id}
                      habit={habit}
                      todayKey={todayKey}
                      allBloomed={allBloomed}
                      onToggle={handleToggleToday}
                      onEdit={(target) => setSheet({ open: true, mode: 'edit', habit: target })}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {/* Footer metadata & compliance controls */}
          <footer className="mt-7 flex flex-col items-center gap-3 border-t border-[#D9AD46]/12 pt-5 text-center lg:items-start lg:text-left">
            <p className="text-xs text-[#988A72]">
              Saved on this device · No account, ads, or tracking
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <PWAInstallButton />
              <button
                type="button"
                onClick={() => setShowPrivacySheet(true)}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-medium text-[#B8A88C] underline-offset-4 transition-colors hover:text-[#F4ECE0] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#D9AD46]" aria-hidden="true" />
                Privacy &amp; data
              </button>
            </div>
          </footer>
        </section>
      </main>

      {/* Mobile thumb-zone primary action bar (kept compact within 15% cap) */}
      <div className="pb-safe px-safe pointer-events-none fixed bottom-0 left-0 right-0 z-30 bg-gradient-to-t from-[#0C1628] via-[#0C1628]/92 to-transparent pt-4 lg:hidden">
        <button
          type="button"
          onClick={() => setSheet({ open: true, mode: 'add' })}
          className="pointer-events-auto flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#D9AD46] px-4 py-2.5 text-sm font-semibold text-[#0C1628] shadow-[0_10px_28px_-10px_rgba(217,173,70,0.55)] transition-colors hover:bg-[#F2CE74] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          Add habit
        </button>
      </div>

      {/* Add / Edit habit sheet */}
      {sheet.open && (
        <HabitSheet
          mode={sheet.mode}
          initialHabit={sheet.mode === 'edit' ? sheet.habit : undefined}
          defaultSpecies={defaultSpecies}
          onSave={handleSaveHabit}
          onDelete={sheet.mode === 'edit' ? handleDeleteHabit : undefined}
          onClose={() => setSheet({ open: false })}
        />
      )}

      {/* Privacy & Data sheet */}
      {showPrivacySheet && (
        <PrivacyDataSheet
          garden={garden}
          onResetDefaults={handleResetDefaults}
          onDeleteAllData={handleDeleteAllData}
          onClose={() => setShowPrivacySheet(false)}
        />
      )}

      {/* Full-garden bloom celebration */}
      {showCelebration && <BloomCelebration onDismiss={dismissCelebration} />}
    </div>
  );
}
