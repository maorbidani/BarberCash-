import {Check, Copy, Download, MoreVertical, Share, Smartphone, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [showGuide]);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(id);
  }, [copied]);

  if (isInstalled) return null;

  const handlePrimaryClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) return;
      return;
    }
    setShowGuide(true);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handlePrimaryClick()}
        aria-label="הורדה והתקנה ישירה לפלאפון"
        title="הורדה לפלאפון"
        className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-[40px] px-2.5 sm:px-3.5 rounded-full border border-[#D4BC90] bg-[#FFFDF9]/95 text-sage-deep text-xs sm:text-sm font-medium shadow-xs hover:bg-[#F7EFE0] hover:border-gold active:scale-[0.97] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
      >
        <Smartphone className="h-4 w-4 text-gold shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">הורד לפלאפון</span>
        <span className="sm:hidden">הורד</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2A2620]/30 backdrop-blur-[3px]"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
        >
          <div
            className="luxury-plaque relative w-full sm:max-w-sm rounded-t-[28px] sm:rounded-[28px] border border-line animate-sheet-up sm:animate-modal-pop overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div aria-hidden="true" className="h-[2px] w-full luxury-gold-rule" />

            <div className="p-6 pb-safe">
              <div className="sm:hidden -mt-3 mb-4 flex justify-center">
                <div className="w-10 h-1 rounded-full bg-line" aria-hidden="true" />
              </div>

              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src="/pwa-192x192.png"
                    alt="לוגו יוסף נחמני — קופת המספרה"
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 rounded-full object-cover scale-[1.06] ring-1 ring-[#C6A468]/60 shadow-sm shrink-0 bg-[#FFFDF9]"
                  />
                  <div className="min-w-0">
                    <h3
                      id="install-guide-title"
                      className="text-xl font-semibold text-charcoal leading-tight"
                      style={{fontFamily: 'var(--font-display)'}}
                    >
                      הורדה למסך הבית
                    </h3>
                    <p className="mt-0.5 text-xs text-muted">
                      גישה מהירה בלחיצה אחת מהנייד
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="סגור"
                  className="min-h-[42px] min-w-[42px] -ml-1.5 -mt-1 flex items-center justify-center rounded-full text-muted hover:bg-cream hover:text-charcoal transition-colors shrink-0"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-5 pt-4 border-t border-line-soft space-y-3.5 text-sm text-charcoal leading-relaxed">
                {isIOS ? (
                  <>
                    <div className="flex items-start gap-2.5">
                      <span className="font-semibold text-gold tabular-nums">1.</span>
                      <span className="inline-flex items-center gap-1 flex-wrap">
                        לחצו על כפתור השיתוף
                        <Share className="h-4 w-4 text-sage inline mx-0.5" aria-hidden="true" />
                        בסרגל של <strong>Safari</strong>.
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <span className="font-semibold text-gold tabular-nums">2.</span>
                      <span>
                        בחרו <strong>הוסף למסך הבית</strong> (Add to Home Screen).
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <span className="font-semibold text-gold tabular-nums">3.</span>
                      <span>לחצו <strong>הוסף</strong> והאייקון יופיע ישירות בנייד.</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-start gap-2.5">
                      <span className="font-semibold text-gold tabular-nums">1.</span>
                      <span className="inline-flex items-center gap-1 flex-wrap">
                        לחצו על תפריט
                        <MoreVertical className="h-4 w-4 text-sage inline mx-0.5" aria-hidden="true" />
                        (3 נקודות) בדפדפן <strong>Chrome</strong> בנייד.
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <span className="font-semibold text-gold tabular-nums">2.</span>
                      <span>
                        בחרו <strong>התקן אפליקציה</strong> או{' '}
                        <strong>הוסף למסך הבית</strong>.
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <span className="font-semibold text-gold tabular-nums">3.</span>
                      <span>אשרו כדי לקבל אייקון עצמאי במסך הבית של הפלאפון.</span>
                    </div>
                  </>
                )}
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleCopyLink()}
                  className="luxury-btn-primary w-full min-h-[50px] rounded-2xl text-[#FFFDF9] text-sm font-medium inline-flex items-center justify-center gap-2 active:scale-[0.985] transition-all"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-[#DEC699]" aria-hidden="true" />
                      <span>הקישור הועתק — פתחו בדפדפן בנייד</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-[#DEC699]" aria-hidden="true" />
                      <span>העתק קישור לפתיחה בנייד</span>
                    </>
                  )}
                </button>

                <a
                  href="/pwa-512x512.png"
                  download="kupat-hamispara-icon.png"
                  className="w-full min-h-[44px] rounded-2xl border border-line bg-[#FAF6EE] hover:bg-[#F3ECDE] text-charcoal text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Download className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  <span>שמור את תמונת האייקון (PNG)</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
