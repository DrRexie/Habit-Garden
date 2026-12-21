import { Check, Pencil } from 'lucide-react';
import { STAGE_LABELS, type Habit } from '../types/habit';
import { computeStreak, getGrowthStage, getStageIndex } from '../utils/garden';
import { PlantIllustration } from './PlantIllustration';

interface HabitCardProps {
  habit: Habit;
  todayKey: string;
  allBloomed: boolean;
  onToggle: (id: string) => void;
  onEdit: (habit: Habit) => void;
}

export function HabitCard({ habit, todayKey, allBloomed, onToggle, onEdit }: HabitCardProps) {
  const completedToday = habit.completedDates.includes(todayKey);
  const stage = getGrowthStage(habit.completedDates);
  const stageIndex = getStageIndex(stage);
  const streak = computeStreak(habit.completedDates, todayKey);
  const streakText = streak === 0 ? 'No streak yet' : `${streak} day${streak === 1 ? '' : 's'}`;

  return (
    <article
      className={`desert-card-pattern group relative flex min-w-0 flex-col rounded-2xl border transition-[background-color,border-color,transform] duration-200 ${
        allBloomed
          ? 'border-[#F2CE74]/60 bg-[#1B2D4D] shadow-[0_12px_36px_-18px_rgba(242,206,116,0.45)]'
          : completedToday
            ? 'border-[#D9AD46]/55 bg-[#182946] shadow-[0_10px_28px_-18px_rgba(217,173,70,0.35)]'
            : 'border-[#D9AD46]/18 bg-[#122038] hover:border-[#D9AD46]/35'
      }`}
    >
      {/* Top-right edit button with full 44x44 touch target */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onEdit(habit);
        }}
        aria-label={`Edit ${habit.name}`}
        className="absolute right-1 top-1 z-10 flex h-11 w-11 items-center justify-center rounded-xl text-[#B8A88C] transition-colors duration-150 hover:bg-[#D9AD46]/12 hover:text-[#F4ECE0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74] sm:right-1.5 sm:top-1.5"
      >
        <Pencil className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* Main tap-to-tick button covering the garden plot */}
      <button
        type="button"
        onClick={() => onToggle(habit.id)}
        aria-pressed={completedToday}
        aria-label={`${habit.name}, ${STAGE_LABELS[stage]}, ${streakText}. ${completedToday ? 'Done today. Tap to undo.' : 'Tap to mark done today.'}`}
        className="flex h-full w-full min-w-0 flex-col items-stretch rounded-2xl p-3 text-left transition-transform duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74] sm:p-4"
      >
        {/* Top-left check state mark */}
        <div className="flex h-7 items-center pr-8">
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
              completedToday
                ? 'border-[#F2CE74] bg-[#D9AD46] text-[#0C1628]'
                : 'border-[#D9AD46]/35 bg-[#0C1628]/50 text-transparent'
            }`}
            aria-hidden="true"
          >
            <Check className="h-3.5 w-3.5 stroke-[2.75]" />
          </span>
          {completedToday && (
            <span className="ml-1.5 truncate text-xs font-medium text-[#F2CE74] sm:ml-2">Done</span>
          )}
        </div>

        {/* Plant specimen frame */}
        <div className="mx-auto my-2 flex aspect-[120/112] w-full max-w-[116px] items-end justify-center sm:max-w-[136px]">
          <div key={`${habit.id}-${stage}`} className="animate-plant-pop h-full w-full">
            <PlantIllustration
              stage={stage}
              species={habit.species}
              completedToday={completedToday}
              allBloomed={allBloomed}
              uid={habit.id}
            />
          </div>
        </div>

        {/* Habit title & unboxed metadata */}
        <div className="mt-auto min-w-0 pt-2">
          <h3 className="font-display text-[19px] font-semibold leading-snug text-[#F4ECE0] [overflow-wrap:anywhere] sm:text-[22px]">
            {habit.name}
          </h3>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#B8A88C] tabular-nums sm:gap-x-2">
            <span className={completedToday ? 'text-[#F2CE74]' : 'text-[#E6D7BE]'}>
              {STAGE_LABELS[stage]}
            </span>
            <span aria-hidden="true" className="text-[#D9AD46]/45">
              ·
            </span>
            <span>{streakText}</span>
          </div>

          {/* 4-diamond growth progression indicator */}
          <div
            className="mt-3 flex items-center gap-2"
            aria-hidden="true"
          >
            {[0, 1, 2, 3].map((step) => {
              const filled = step <= stageIndex;
              return (
                <span
                  key={step}
                  className={`h-1.5 w-1.5 rotate-45 transition-colors duration-300 ${
                    filled ? 'bg-[#D9AD46]' : 'bg-[#D9AD46]/20'
                  }`}
                />
              );
            })}
            <div className="h-px flex-1 bg-[#D9AD46]/15" />
          </div>
        </div>
      </button>
    </article>
  );
}
