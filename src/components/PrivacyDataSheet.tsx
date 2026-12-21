import { Download, RotateCcw, ShieldCheck, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { GardenState } from '../types/habit';

interface PrivacyDataSheetProps {
  garden: GardenState;
  onResetDefaults: () => void;
  onDeleteAllData: () => void;
  onClose: () => void;
}

export function PrivacyDataSheet({
  garden,
  onResetDefaults,
  onDeleteAllData,
  onClose,
}: PrivacyDataSheetProps) {
  const [confirmAction, setConfirmAction] = useState<'none' | 'delete' | 'reset'>('none');
  const [exported, setExported] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleExport = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: 'DrRexie Habit Garden',
        ...garden,
      },
      null,
      2,
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `habit-garden-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setExported(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#060B16]/75 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-sheet-title"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up relative max-h-[88svh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-[#D9AD46]/30 bg-[#122038] p-5 pb-safe shadow-2xl sm:rounded-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#D9AD46]/30 sm:hidden"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 shrink-0 text-[#D9AD46]" aria-hidden="true" />
            <h2 id="privacy-sheet-title" className="font-display text-2xl font-semibold text-[#F4ECE0]">
              Privacy &amp; data
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#B8A88C] transition-colors hover:bg-[#D9AD46]/12 hover:text-[#F4ECE0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Store-policy-compliant plain-language privacy disclosure */}
        <div className="mt-4 space-y-2.5 border-b border-[#D9AD46]/15 pb-5 text-sm leading-relaxed text-[#E6D7BE]">
          <p>
            <strong className="font-medium text-[#F4ECE0]">Stored locally:</strong> Your habit names, plant choices, and check-in dates are saved only on this device.
          </p>
          <p>
            <strong className="font-medium text-[#F4ECE0]">Zero tracking:</strong> This app requests no device permissions, runs no analytics or ads, and shares nothing with third parties.
          </p>
          <p className="text-xs text-[#B8A88C]">
            Clearing browser site data or removing the app will erase local records unless you export a backup first.
          </p>
        </div>

        {/* Data ownership actions */}
        <div className="mt-5 space-y-3">
          <button
            type="button"
            onClick={handleExport}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#D9AD46]/35 bg-[#0C1628]/70 px-4 py-2.5 text-sm font-medium text-[#F4ECE0] transition-colors hover:border-[#F2CE74]/60 hover:bg-[#182946] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
          >
            <Download className="h-4 w-4 text-[#D9AD46]" aria-hidden="true" />
            {exported ? 'Backup downloaded' : 'Export my data (JSON)'}
          </button>

          {confirmAction === 'none' ? (
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmAction('reset')}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#D9AD46]/18 px-4 py-2.5 text-sm font-medium text-[#E6D7BE] transition-colors hover:bg-[#D9AD46]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset to starter habits
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction('delete')}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-[#E4A59F] transition-colors hover:bg-[#8F3D38]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete all my data
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-[#D9AD46]/25 bg-[#0C1628]/80 p-4">
              <p className="text-sm text-[#F4ECE0]">
                {confirmAction === 'delete'
                  ? 'Permanently remove all habits and check-in history from this device?'
                  : 'Clear all progress and restore the 4 starter habits?'}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmAction('none')}
                  className="min-h-[44px] flex-1 rounded-xl border border-[#D9AD46]/25 px-4 text-sm font-medium text-[#E6D7BE] hover:bg-[#D9AD46]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirmAction === 'delete') {
                      onDeleteAllData();
                    } else {
                      onResetDefaults();
                    }
                    onClose();
                  }}
                  className="min-h-[44px] flex-1 rounded-xl bg-[#8F3D38] px-4 text-sm font-semibold text-[#F4ECE0] transition-colors hover:bg-[#A64842] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
                >
                  {confirmAction === 'delete' ? 'Delete data' : 'Reset garden'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
