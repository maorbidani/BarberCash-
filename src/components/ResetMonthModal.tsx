import {RotateCcw, X} from 'lucide-react';
import {useEffect} from 'react';
import {formatShekels} from '../lib/dailyEarningsRepository';

interface ResetMonthModalProps {
  isOpen: boolean;
  monthLabel: string;
  workedDays: number;
  monthlyTotal: number;
  isResetting: boolean;
  errorMessage: string | null;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

export function ResetMonthModal({
  isOpen,
  monthLabel,
  workedDays,
  monthlyTotal,
  isResetting,
  errorMessage,
  onCancel,
  onConfirm,
}: ResetMonthModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isResetting) onCancel();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, isResetting, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2A2620]/30 backdrop-blur-[3px]"
      onClick={() => {
        if (!isResetting) onCancel();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-month-title"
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
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="h-9 w-9 rounded-xl bg-expense-soft text-expense flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <RotateCcw className="h-4 w-4" />
              </span>
              <h2
                id="reset-month-title"
                className="text-xl sm:text-2xl font-semibold text-charcoal leading-tight"
                style={{fontFamily: 'var(--font-display)'}}
              >
                האם למחוק את כל הנתונים של החודש?
              </h2>
            </div>

            <button
              type="button"
              onClick={onCancel}
              disabled={isResetting}
              aria-label="סגור"
              className="min-h-[42px] min-w-[42px] -ml-1.5 -mt-1 flex items-center justify-center rounded-full text-muted hover:bg-cream hover:text-charcoal transition-colors shrink-0 disabled:opacity-50"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-4 text-sm text-muted leading-relaxed">
            {workedDays > 0 ? (
              <>
                כל ההכנסות שהוזנו עבור{' '}
                <strong className="text-charcoal">{monthLabel}</strong> (
                <span className="tabular-nums font-medium text-charcoal">
                  {workedDays === 1 ? 'יום אחד' : `${workedDays} ימים`}
                </span>
                {' · '}
                <span className="tabular-nums font-semibold text-sage-deep">
                  {formatShekels(monthlyTotal)}
                </span>
                ) יימחקו לצמיתות. חודשים אחרים לא יושפעו.
              </>
            ) : (
              <>
                בחודש <strong className="text-charcoal">{monthLabel}</strong> לא מוצגים כרגע נתונים. לחיצה על אישור תנקה את כל הרשומות של החודש ממסד הנתונים.
              </>
            )}
          </p>

          {errorMessage && (
            <p
              role="alert"
              className="mt-4 text-sm font-medium text-expense bg-expense-soft border border-expense/20 rounded-xl px-4 py-2.5 text-center"
            >
              {errorMessage}
            </p>
          )}

          <div className="mt-6 flex items-center gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              disabled={isResetting}
              className="flex-1 min-h-[50px] rounded-2xl border border-line bg-[#FAF6EE] hover:bg-[#F3ECDE] text-charcoal text-sm font-medium transition-colors disabled:opacity-60"
            >
              ביטול
            </button>
            <button
              type="button"
              onClick={() => void onConfirm()}
              disabled={isResetting}
              className="flex-1 min-h-[50px] rounded-2xl bg-expense text-[#FFFDF9] text-sm font-semibold hover:opacity-90 active:scale-[0.985] transition-all disabled:opacity-60"
            >
              {isResetting ? 'מוחק...' : 'אישור'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
