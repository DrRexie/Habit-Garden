import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Habit } from '../types/habit';
import {
  buildDateKey,
  computeBestStreak,
  computeStreak,
  formatMonthLabel,
  getMonthDaysCount,
  getMonthFirstWeekday,
  getMonthKeyPrefix,
} from '../utils/garden';

interface MonthlyDashboardProps {
  habits: Habit[];
  todayKey: string;
  onToggleDate: (habitId: string, dateKey: string) => void;
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

export function MonthlyDashboard({ habits, todayKey, onToggleDate }: MonthlyDashboardProps) {
  const [todayYear, todayMonth] = todayKey.split('-').map(Number);
  const [view, setView] = useState<{ year: number; monthIndex: number }>({
    year: todayYear,
    monthIndex: todayMonth - 1,
  });
  const [selectedDay, setSelectedDay] = useState<string>(todayKey);

  const isCurrentMonth = view.year === todayYear && view.monthIndex === todayMonth - 1;
  const monthPrefix = getMonthKeyPrefix(view.year, view.monthIndex);
  const daysInMonth = getMonthDaysCount(view.year, view.monthIndex);
  const firstWeekday = getMonthFirstWeekday(view.year, view.monthIndex);
  const monthLabel = formatMonthLabel(view.year, view.monthIndex);

  const summary = useMemo(() => {
    const habitCount = habits.length;
    if (habitCount === 0) {
      return {
        totalTicks: 0,
        completionRate: 0,
        bloomDays: 0,
        bestStreak: 0,
        dayCounts: new Map<string, number>(),
      };
    }

    const dayCounts = new Map<string, number>();
    let totalTicks = 0;
    let bestStreak = 0;

    for (const habit of habits) {
      const hBest = computeBestStreak(habit.completedDates);
      if (hBest > bestStreak) bestStreak = hBest;
      const unique = new Set(habit.completedDates);
      for (const date of unique) {
        if (date.startsWith(monthPrefix)) {
          totalTicks += 1;
          dayCounts.set(date, (dayCounts.get(date) ?? 0) + 1);
        }
      }
    }

    let bloomDays = 0;
    for (const count of dayCounts.values()) {
      if (count >= habitCount) bloomDays += 1;
    }

    // Measure completion rate against elapsed days in the viewed month (never dividing by future days).
    const todayDay = Number(todayKey.split('-')[2]);
    const isFutureMonth =
      view.year > todayYear || (view.year === todayYear && view.monthIndex > todayMonth - 1);
    const elapsedDays = isFutureMonth ? 0 : isCurrentMonth ? todayDay : daysInMonth;
    const possibleTicks = elapsedDays * habitCount;
    const completionRate = possibleTicks > 0 ? Math.round((totalTicks / possibleTicks) * 100) : 0;

    return { totalTicks, completionRate, bloomDays, bestStreak, dayCounts };
  }, [daysInMonth, habits, isCurrentMonth, monthPrefix, todayKey, todayMonth, todayYear, view.monthIndex, view.year]);

  const goPrevMonth = () => {
    setView((prev) => {
      if (prev.monthIndex === 0) return { year: prev.year - 1, monthIndex: 11 };
      return { year: prev.year, monthIndex: prev.monthIndex - 1 };
    });
  };

  const goNextMonth = () => {
    if (isCurrentMonth) return;
    setView((prev) => {
      if (prev.monthIndex === 11) return { year: prev.year + 1, monthIndex: 0 };
      return { year: prev.year, monthIndex: prev.monthIndex + 1 };
    });
  };

  const selectedDayDate = useMemo(() => {
    const [y, m, d] = selectedDay.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  }, [selectedDay]);

  const leadingBlanks = Array.from({ length: firstWeekday }, (_, i) => i);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const selectedIsFuture = selectedDay > todayKey;

  return (
    <div className="space-y-6">
      {/* Month switcher */}
      <div className="flex items-center justify-between gap-2 border-b border-[#D9AD46]/18 pb-3">
        <button
          type="button"
          onClick={goPrevMonth}
          aria-label="Previous month"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D9AD46]/20 text-[#E6D7BE] transition-colors hover:border-[#D9AD46]/45 hover:bg-[#182946] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <h2 className="font-display min-w-0 truncate text-center text-2xl font-semibold text-[#F4ECE0]">
          {monthLabel}
        </h2>

        <button
          type="button"
          onClick={goNextMonth}
          disabled={isCurrentMonth}
          aria-label="Next month"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D9AD46]/20 text-[#E6D7BE] transition-colors hover:border-[#D9AD46]/45 hover:bg-[#182946] disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Compact monthly summary metrics (clean unboxed hairline grid) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Month rate', value: `${summary.completionRate}%` },
          { label: 'Total ticks', value: String(summary.totalTicks) },
          { label: 'Full bloom days', value: String(summary.bloomDays) },
          { label: 'Best streak', value: `${summary.bestStreak}d` },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-2xl border border-[#D9AD46]/18 bg-[#122038] px-4 py-3.5"
          >
            <p className="font-display text-3xl font-semibold leading-none text-[#F4ECE0] tabular-nums">
              {metric.value}
            </p>
            <p className="mt-1.5 text-xs text-[#B8A88C]">{metric.label}</p>
          </div>
        ))}
      </div>

      {/* Calendar heatmap */}
      <div className="rounded-2xl border border-[#D9AD46]/20 bg-[#122038] p-2.5 sm:p-5">
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[#B8A88C]">
          {WEEKDAYS.map((day, idx) => (
            <span key={`${day}-${idx}`} className="py-1">
              {day}
            </span>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-1.5">
          {leadingBlanks.map((blank) => (
            <span key={`blank-${blank}`} aria-hidden="true" />
          ))}

          {days.map((day) => {
            const key = buildDateKey(view.year, view.monthIndex, day);
            const count = summary.dayCounts.get(key) ?? 0;
            const ratio = habits.length > 0 ? count / habits.length : 0;
            const isToday = key === todayKey;
            const isSelected = key === selectedDay;
            const isFuture = key > todayKey;

            let toneClass = 'bg-[#0C1628]/70 text-[#B8A88C] border-transparent';
            if (isFuture) {
              toneClass = 'bg-transparent text-[#988A72]/55 border-transparent';
            } else if (ratio >= 1 && habits.length > 0) {
              toneClass = 'bg-[#D9AD46] text-[#0C1628] font-semibold border-[#F2CE74]';
            } else if (ratio >= 0.5) {
              toneClass = 'bg-[#D9AD46]/45 text-[#F4ECE0] border-[#D9AD46]/55';
            } else if (ratio > 0) {
              toneClass = 'bg-[#D9AD46]/22 text-[#F4ECE0] border-[#D9AD46]/30';
            }

            return (
              <button
                key={key}
                type="button"
                disabled={isFuture}
                onClick={() => setSelectedDay(key)}
                aria-label={`${key}: ${count} of ${habits.length} habits completed`}
                aria-pressed={isSelected}
                className={`relative flex aspect-square min-h-[34px] w-full min-w-0 items-center justify-center rounded-lg border text-xs tabular-nums transition-transform duration-150 active:scale-[0.96] disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74] sm:min-h-[42px] ${toneClass} ${
                  isSelected ? 'ring-2 ring-[#F2CE74] ring-offset-1 ring-offset-[#122038]' : ''
                } ${isToday && !isSelected ? 'border-[#F2CE74]/80' : ''}`}
              >
                {day}
              </button>
            );
          })}
        </div>

        {/* Unboxed legend */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#D9AD46]/12 pt-3 text-[11px] text-[#B8A88C]">
          <span>Tap a day to view or edit check-ins</span>
          <div className="flex items-center gap-1.5">
            <span>Less</span>
            <span className="h-3 w-3 rounded-sm bg-[#0C1628]/80 border border-[#D9AD46]/20" aria-hidden="true" />
            <span className="h-3 w-3 rounded-sm bg-[#D9AD46]/22" aria-hidden="true" />
            <span className="h-3 w-3 rounded-sm bg-[#D9AD46]/45" aria-hidden="true" />
            <span className="h-3 w-3 rounded-sm bg-[#D9AD46]" aria-hidden="true" />
            <span>Full</span>
          </div>
        </div>
      </div>

      {/* Selected day quick log */}
      {habits.length > 0 && !selectedIsFuture && (
        <div className="rounded-2xl border border-[#D9AD46]/18 bg-[#122038] p-4 sm:p-5">
          <div className="flex items-baseline justify-between gap-2 border-b border-[#D9AD46]/12 pb-2.5">
            <h3 className="font-display text-xl font-semibold text-[#F4ECE0]">
              {selectedDay === todayKey ? 'Today' : selectedDayDate}
            </h3>
            <span className="text-xs text-[#B8A88C] tabular-nums">
              {habits.filter((h) => h.completedDates.includes(selectedDay)).length}/{habits.length} done
            </span>
          </div>

          <ul className="divide-y divide-[#D9AD46]/12">
            {habits.map((habit) => {
              const done = habit.completedDates.includes(selectedDay);
              return (
                <li key={habit.id}>
                  <button
                    type="button"
                    onClick={() => onToggleDate(habit.id, selectedDay)}
                    aria-pressed={done}
                    className="flex min-h-[48px] w-full items-center gap-3 py-2 text-left transition-colors hover:text-[#F2CE74] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        done
                          ? 'border-[#F2CE74] bg-[#D9AD46] text-[#0C1628]'
                          : 'border-[#D9AD46]/35 bg-[#0C1628]/50 text-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                    </span>
                    <span className={`min-w-0 flex-1 text-sm ${done ? 'text-[#F4ECE0]' : 'text-[#E6D7BE]'}`}>
                      {habit.name}
                    </span>
                    <span className="shrink-0 text-xs text-[#B8A88C]">
                      {done ? 'Done' : 'Missed'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Per-habit monthly consistency breakdown */}
      {habits.length > 0 && (
        <div className="rounded-2xl border border-[#D9AD46]/18 bg-[#122038] p-4 sm:p-5">
          <h3 className="font-display text-xl font-semibold text-[#F4ECE0]">
            Consistency by habit
          </h3>
          <div className="mt-3 space-y-4">
            {habits.map((habit) => {
              const monthDone = new Set(habit.completedDates.filter((d) => d.startsWith(monthPrefix))).size;
              const todayDay = Number(todayKey.split('-')[2]);
              const denom = isCurrentMonth ? todayDay : daysInMonth;
              const pct = denom > 0 ? Math.min(100, Math.round((monthDone / denom) * 100)) : 0;
              const streak = computeStreak(habit.completedDates, todayKey);

              return (
                <div key={habit.id} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 truncate text-sm font-medium text-[#F4ECE0]">
                      {habit.name}
                    </span>
                    <span className="shrink-0 text-xs text-[#B8A88C] tabular-nums whitespace-nowrap">
                      {monthDone}/{denom} days · {streak}d streak
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#0C1628]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#9F7624] via-[#D9AD46] to-[#F2CE74] transition-[width] duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
