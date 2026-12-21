import { Download, Share, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function PWAInstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  if (isInstalled) {
    return null;
  }

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
    }
  };

  if (deferredPrompt) {
    return (
      <button
        type="button"
        onClick={handleInstall}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#D9AD46]/35 bg-[#122038] px-4 text-xs font-medium text-[#F4ECE0] transition-colors hover:border-[#F2CE74]/60 hover:bg-[#182946] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
      >
        <Download className="h-3.5 w-3.5 text-[#D9AD46]" aria-hidden="true" />
        Add to home screen
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#D9AD46]/30 bg-[#122038] px-4 text-xs font-medium text-[#E6D7BE] transition-colors hover:border-[#F2CE74]/55 hover:text-[#F4ECE0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
        >
          <Share className="h-3.5 w-3.5 text-[#D9AD46]" aria-hidden="true" />
          Add to iPhone home screen
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#060B16]/75 backdrop-blur-sm sm:items-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="animate-sheet-up relative w-full max-w-sm rounded-t-3xl border border-[#D9AD46]/30 bg-[#122038] p-6 pb-safe shadow-2xl sm:rounded-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#D9AD46]/30 sm:hidden" aria-hidden="true" />
              <div className="flex items-center justify-between gap-4">
                <h2 id="ios-install-title" className="font-display text-2xl font-semibold text-[#F4ECE0]">
                  Add to Home Screen
                </h2>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close"
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-[#B8A88C] hover:bg-[#D9AD46]/12 hover:text-[#F4ECE0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#E6D7BE]">
                <li>1. Tap the Share button in Safari&apos;s toolbar.</li>
                <li>2. Scroll down and tap Add to Home Screen.</li>
                <li>3. Tap Add to place Habit Garden on your iPhone.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 h-12 w-full rounded-xl bg-[#D9AD46] px-4 text-sm font-semibold text-[#0C1628] transition-colors hover:bg-[#F2CE74] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
