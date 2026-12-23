import {Trash2, X} from 'lucide-react';
import {useEffect, useRef, useState, type FormEvent} from 'react';
import {formatFullHebrewDate, formatShekels} from '../lib/dailyEarningsRepository';

interface DayAmountModalProps {
  isoDate: string | null;
  currentAmount: number;
  isSaving: boolean;
  onClose: () => void;
  onSave: (isoDate: string, amount: number) => Promise<void>;
  onDelete: (isoDate: string) => Promise<void>;
}

export function DayAmountModal({
  isoDate,
  currentAmount,
  isSaving,
  onClose,
  onSave,
  onDelete,
}: DayAmountModalProps) {
  const [amountText, setAmountText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isoDate) return;
    setAmountText(currentAmount > 0 ? String(currentAmount) : '');
    setError(null);
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isoDate, currentAmount]);

  useEffect(() => {
    if (!isoDate) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isoDate, onClose]);

  if (!isoDate) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = amountText.replace(/,/g, '.').trim();
    if (cleaned === '') {
      setError('נא להזין סכום.');
      return;
    }
    const numeric = Number(cleaned);
    if (!Number.isFinite(numeric) || numeric < 0) {
      setError('נא להזין סכום תקין.');
      return;
    }

    setError(null);
    try {
      await onSave(isoDate, numeric);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'שמירת הסכום נכשלה.');
    }
  };

  const handleClear = async () => {
    setError(null);
    try {
      await onDelete(isoDate);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'מחיקת הסכום נכשלה.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-[#2A2620]/30 backdrop-blur-[3px] px-3 pt-6 sm:p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="day-modal-title"
    >
      <div
        className="luxury-plaque relative w-full max-w-sm rounded-[26px] sm:rounded-[28px] border border-line animate-modal-pop overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top brushed gold decorative rule */}
        <div aria-hidden="true" className="h-[2px] w-full luxury-gold-rule" />

        <div className="p-4 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#9A7A42]">
                {formatFullHebrewDate(isoDate)}
              </p>
              <h2
                id="day-modal-title"
                className="mt-1 text-xl sm:text-[26px] font-semibold text-charcoal leading-tight"
                style={{fontFamily: 'var(--font-display)'}}
              >
                כמה הרווחת ביום זה?
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="סגור"
              className="min-h-[40px] min-w-[40px] -ml-1 -mt-1 flex items-center justify-center rounded-full border border-transparent text-muted hover:border-line hover:bg-cream hover:text-charcoal transition-colors shrink-0"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 sm:mt-6 space-y-3 sm:space-y-4">
            <div className="relative flex items-center">
              <span
                aria-hidden="true"
                className="absolute right-4 sm:right-5 text-2xl sm:text-3xl font-medium text-gold select-none"
                style={{fontFamily: 'var(--font-display)'}}
              >
                ₪
              </span>
              <input
                ref={inputRef}
                type="number"
                inputMode="decimal"
                enterKeyHint="done"
                min="0"
                step="1"
                placeholder="0"
                value={amountText}
                onChange={(e) => {
                  setAmountText(e.target.value);
                  setError(null);
                }}
                aria-label="סכום הכנסה יומית בשקלים"
                className="w-full min-h-[60px] sm:min-h-[76px] rounded-2xl bg-[#F7F2E9] border border-[#DDD1BC] pr-11 sm:pr-12 pl-5 sm:pl-6 text-3xl sm:text-4xl font-semibold text-sage-deep tabular-nums text-center placeholder:text-muted/30 focus:outline-none focus:bg-[#FFFDF9] focus:ring-2 focus:ring-gold/45 focus:border-gold transition-colors"
                style={{fontFamily: 'var(--font-display)'}}
              />
            </div>

            {error && (
              <p
                role="alert"
                className="text-xs sm:text-sm font-medium text-expense bg-expense-soft border border-expense/20 rounded-xl px-4 py-2 text-center"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="luxury-btn-primary w-full min-h-[50px] sm:min-h-[56px] rounded-2xl text-[#FFFDF9] text-base sm:text-lg font-medium tracking-wide active:scale-[0.985] transition-all disabled:opacity-60"
            >
              {isSaving ? 'שומר...' : 'שמור'}
            </button>

            {currentAmount > 0 && (
              <button
                type="button"
                onClick={() => void handleClear()}
                disabled={isSaving}
                className="w-full min-h-[38px] sm:min-h-[42px] flex items-center justify-center gap-1.5 rounded-xl text-xs font-medium text-expense hover:bg-expense-soft transition-colors disabled:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>מחק סכום ({formatShekels(currentAmount)})</span>
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
