import { Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { SPECIES_OPTIONS, type Habit, type PlantSpecies } from '../types/habit';
import { PlantIllustration } from './PlantIllustration';

interface HabitSheetProps {
  mode: 'add' | 'edit';
  initialHabit?: Habit;
  defaultSpecies: PlantSpecies;
  onSave: (name: string, species: PlantSpecies) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
}

export function HabitSheet({
  mode,
  initialHabit,
  defaultSpecies,
  onSave,
  onDelete,
  onClose,
}: HabitSheetProps) {
  const [name, setName] = useState(initialHabit?.name ?? '');
  const [species, setSpecies] = useState<PlantSpecies>(initialHabit?.species ?? defaultSpecies);
  const [error, setError] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter a habit name to continue.');
      inputRef.current?.focus();
      return;
    }
    onSave(trimmed, species);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#060B16]/75 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="habit-sheet-title"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up relative w-full max-w-md rounded-t-3xl border border-[#D9AD46]/30 bg-[#122038] p-5 pb-safe shadow-2xl sm:rounded-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle affordance */}
        <div
          className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#D9AD46]/30 sm:hidden"
          aria-hidden="true"
        />

        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <h2 id="habit-sheet-title" className="font-display text-2xl font-semibold text-[#F4ECE0]">
            {mode === 'add' ? 'Add habit' : 'Edit habit'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-[#B8A88C] transition-colors hover:bg-[#D9AD46]/12 hover:text-[#F4ECE0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-5">
          {/* Habit name field */}
          <div>
            <label htmlFor="habit-name-input" className="block text-sm font-medium text-[#E6D7BE]">
              Habit name
            </label>
            <input
              ref={inputRef}
              id="habit-name-input"
              type="text"
              maxLength={80}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Write for 20 minutes"
              className="mt-2 h-12 w-full rounded-xl border border-[#D9AD46]/25 bg-[#0C1628] px-4 text-base text-[#F4ECE0] placeholder:text-[#988A72] transition-colors focus:border-[#D9AD46] focus:outline-none focus:ring-1 focus:ring-[#D9AD46]"
            />
            {error && (
              <p className="mt-1.5 text-xs text-[#F2CE74]" role="alert">
                {error}
              </p>
            )}
          </div>

          {/* Species selector */}
          <div>
            <span className="block text-sm font-medium text-[#E6D7BE]">Plant variety</span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {SPECIES_OPTIONS.map((option) => {
                const active = species === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSpecies(option.id)}
                    aria-pressed={active}
                    className={`flex min-w-0 flex-col items-center rounded-xl border px-1.5 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74] sm:px-2 ${
                      active
                        ? 'border-[#D9AD46] bg-[#1B2D4D] text-[#F4ECE0]'
                        : 'border-[#D9AD46]/15 bg-[#0C1628]/60 text-[#B8A88C] hover:border-[#D9AD46]/35'
                    }`}
                  >
                    <span className="h-10 w-10 sm:h-11 sm:w-11">
                      <PlantIllustration
                        stage="flower"
                        species={option.id}
                        completedToday={active}
                        allBloomed={false}
                        uid={`picker-${option.id}`}
                      />
                    </span>
                    <span className="mt-1 w-full truncate text-center text-[11px] font-medium">
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary actions */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-12 flex-1 rounded-xl border border-[#D9AD46]/25 bg-transparent px-4 text-sm font-medium text-[#E6D7BE] transition-colors hover:bg-[#D9AD46]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-12 flex-[1.5] rounded-xl bg-[#D9AD46] px-4 text-sm font-semibold text-[#0C1628] transition-colors hover:bg-[#F2CE74] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74] focus-visible:ring-offset-2 focus-visible:ring-offset-[#122038]"
            >
              {mode === 'add' ? 'Add habit' : 'Save changes'}
            </button>
          </div>
        </form>

        {/* Inline remove confirmation for edit mode */}
        {mode === 'edit' && initialHabit && onDelete && (
          <div className="mt-5 border-t border-[#D9AD46]/15 pt-4">
            {!confirmingDelete ? (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-medium text-[#B8A88C] transition-colors hover:bg-[#D9AD46]/10 hover:text-[#F4ECE0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Remove habit
              </button>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-[#E6D7BE]">Remove this habit?</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="h-11 rounded-xl border border-[#D9AD46]/25 px-3.5 text-sm font-medium text-[#E6D7BE] hover:bg-[#D9AD46]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
                  >
                    Keep
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(initialHabit.id)}
                    className="h-11 rounded-xl bg-[#8F3D38] px-4 text-sm font-medium text-[#F4ECE0] transition-colors hover:bg-[#A64842] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
