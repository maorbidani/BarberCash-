import {AlertCircle, ChevronLeft, ChevronRight, RotateCcw, Share2} from 'lucide-react';
import {useCallback, useEffect, useMemo, useState} from 'react';
import {BrandLogo} from './components/BrandLogo';
import {DayAmountModal} from './components/DayAmountModal';
import {MonthlyCalendar} from './components/MonthlyCalendar';
import {OfflineBanner} from './components/OfflineBanner';
import {PWAInstallButton} from './components/PWAInstallButton';
import {ResetMonthModal} from './components/ResetMonthModal';
import {ShareSummaryModal} from './components/ShareSummaryModal';
import {
  HEBREW_MONTHS,
  deleteDailyEarning,
  deleteMonthlyEarnings,
  fetchMonthlyEarnings,
  formatShekels,
  upsertDailyEarning,
} from './lib/dailyEarningsRepository';
import {isSupabaseConfigured} from './lib/supabase';

export default function App() {
  const now = useMemo(() => new Date(), []);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth()); // 0-indexed

  const [earningsMap, setEarningsMap] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [activeDate, setActiveDate] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isResettingMonth, setIsResettingMonth] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const loadMonth = useCallback(async () => {
    setIsLoading(true);
    setErrorBanner(null);
    try {
      const data = await fetchMonthlyEarnings(selectedYear, selectedMonth);
      setEarningsMap(data);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'לא הצלחנו לטעון את הנתונים.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [selectedYear, selectedMonth]);

  useEffect(() => {
    void loadMonth();
  }, [loadMonth]);

  const isCurrentMonth =
    selectedYear === now.getFullYear() && selectedMonth === now.getMonth();

  const {monthlyTotal, workedDays} = useMemo(() => {
    let total = 0;
    let days = 0;
    for (const amount of Object.values(earningsMap)) {
      if (amount > 0) {
        total += amount;
        days += 1;
      }
    }
    return {monthlyTotal: total, workedDays: days};
  }, [earningsMap]);

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedYear((y) => y - 1);
      setSelectedMonth(11);
    } else {
      setSelectedMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedYear((y) => y + 1);
      setSelectedMonth(0);
    } else {
      setSelectedMonth((m) => m + 1);
    }
  };

  const handleGoCurrentMonth = () => {
    setSelectedYear(now.getFullYear());
    setSelectedMonth(now.getMonth());
  };

  const handleSaveDay = async (isoDate: string, amount: number) => {
    setIsSaving(true);
    try {
      const saved = await upsertDailyEarning(isoDate, amount);
      setEarningsMap((prev) => {
        const next = {...prev};
        if (saved.amount > 0) {
          next[saved.date] = saved.amount;
        } else {
          delete next[saved.date];
        }
        return next;
      });
      setActiveDate(null);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteDay = async (isoDate: string) => {
    setIsSaving(true);
    try {
      await deleteDailyEarning(isoDate);
      setEarningsMap((prev) => {
        const next = {...prev};
        delete next[isoDate];
        return next;
      });
      setActiveDate(null);
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetMonth = async () => {
    setIsResettingMonth(true);
    setResetError(null);
    try {
      await deleteMonthlyEarnings(selectedYear, selectedMonth);
      setEarningsMap({});
      setIsResetModalOpen(false);
    } catch (err) {
      setResetError(
        err instanceof Error ? err.message : 'איפוס נתוני החודש נכשל.'
      );
    } finally {
      setIsResettingMonth(false);
    }
  };

  const monthLabel = `${HEBREW_MONTHS[selectedMonth]} ${selectedYear}`;
  const formattedTotalNumber = new Intl.NumberFormat('he-IL', {
    maximumFractionDigits: Number.isInteger(monthlyTotal) ? 0 : 2,
    minimumFractionDigits: Number.isInteger(monthlyTotal) ? 0 : 2,
  }).format(monthlyTotal);
  const dailyAverage = workedDays > 0 ? Math.round(monthlyTotal / workedDays) : 0;

  return (
    <div dir="rtl" className="min-h-dvh flex flex-col text-charcoal">
      {/* Serene Luxury Header */}
      <header className="sticky top-0 z-30 h-16 bg-[#F5F0E6]/88 backdrop-blur-md border-b border-line/75">
        <div className="max-w-3xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <BrandLogo sizeClass="h-10 w-10 sm:h-11 sm:w-11" />
            <span
              className="text-lg sm:text-[22px] font-semibold text-charcoal tracking-tight whitespace-nowrap truncate"
              style={{fontFamily: 'var(--font-display)'}}
            >
              קופת המספרה
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsShareModalOpen(true)}
              aria-label="שליחת סיכום חודשי לוואטסאפ או ייצוא כתמונה"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 sm:px-3.5 rounded-full bg-sage text-[#FFFDF9] text-xs sm:text-sm font-medium shadow-xs hover:bg-sage-deep active:scale-[0.97] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
            >
              <Share2 className="h-3.5 w-3.5 text-[#DEC699] shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">שלח סיכום</span>
              <span className="sm:hidden">סיכום</span>
            </button>
            <PWAInstallButton />
          </div>
        </div>
      </header>

      {/* Single-Screen Luxury Workspace */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-3.5 sm:px-6 pt-5 sm:pt-7 pb-10 space-y-5 sm:space-y-6">
        {errorBanner && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-2xl bg-expense-soft border border-expense/25 px-4 py-3 text-sm text-expense"
          >
            <div className="flex items-center gap-2 min-w-0">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{errorBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => void loadMonth()}
              className="text-xs font-semibold underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              נסה שוב
            </button>
          </div>
        )}

        {/* Top Luxury Plaque: Month Navigation & Cumulative Total */}
        <section
          aria-label="סיכום הכנסות חודשי"
          className="luxury-plaque relative border border-line rounded-[28px] overflow-hidden"
        >
          {/* Delicate antique-gold crown rule */}
          <div aria-hidden="true" className="h-[2px] w-full luxury-gold-rule" />

          <div className="px-4 sm:px-8 pt-5 pb-6 sm:pt-6 sm:pb-7 text-center">
            {/* Signature Yosef Portrait Seal */}
            <div className="flex justify-center mb-3.5 sm:mb-4">
              <BrandLogo
                sizeClass="h-18 w-18 sm:h-22 sm:w-22"
                showHalo
              />
            </div>

            {/* Month Ribbon */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="חודש קודם"
                className="min-h-[46px] min-w-[46px] flex items-center justify-center rounded-full border border-line bg-[#FAF6EE] hover:bg-[#FFFDF9] hover:border-[#CFB483] text-charcoal active:scale-95 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="flex flex-col items-center min-w-0 px-2">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="hidden sm:block h-[1px] w-7 bg-[#DEC699]"
                  />
                  <p
                    className="text-xl sm:text-2xl font-semibold text-charcoal leading-tight whitespace-nowrap"
                    style={{fontFamily: 'var(--font-display)'}}
                  >
                    {monthLabel}
                  </p>
                  <span
                    aria-hidden="true"
                    className="hidden sm:block h-[1px] w-7 bg-[#DEC699]"
                  />
                </div>
                {!isCurrentMonth && (
                  <button
                    type="button"
                    onClick={handleGoCurrentMonth}
                    className="mt-1 text-xs font-medium text-[#9A7A42] hover:text-sage underline underline-offset-4 whitespace-nowrap transition-colors"
                  >
                    חזרה לחודש הנוכחי
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="חודש הבא"
                className="min-h-[46px] min-w-[46px] flex items-center justify-center rounded-full border border-line bg-[#FAF6EE] hover:bg-[#FFFDF9] hover:border-[#CFB483] text-charcoal active:scale-95 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Ornamental divider */}
            <div className="my-5 flex items-center justify-center gap-3" aria-hidden="true">
              <div className="h-[1px] flex-1 max-w-[110px] bg-gradient-to-l from-[#DEC699] to-transparent" />
              <span className="h-1.5 w-1.5 rotate-45 bg-[#C6A468]" />
              <div className="h-[1px] flex-1 max-w-[110px] bg-gradient-to-r from-[#DEC699] to-transparent" />
            </div>

            {/* Hero Cumulative Number */}
            <p className="text-xs sm:text-sm font-medium text-muted tracking-wide">
              סה״כ הכנסות מצטברות החודש
            </p>
            <h1
              className="mt-1.5 flex items-baseline justify-center gap-1.5 leading-none tabular-nums"
              style={{fontFamily: 'var(--font-display)'}}
            >
              <span className="text-5xl sm:text-7xl font-bold text-sage-deep tracking-tight">
                {formattedTotalNumber}
              </span>
              <span className="text-2xl sm:text-3xl font-semibold text-gold">
                ₪
              </span>
            </h1>

            {/* Subtle unboxed summary line */}
            {workedDays === 0 ? (
              <p className="mt-4 text-xs sm:text-sm text-muted">
                לחצו על יום בלוח השנה להזנת הכנסה
              </p>
            ) : (
              <div className="mt-5 pt-4 border-t border-line-soft max-w-sm mx-auto grid grid-cols-2 divide-x divide-x-reverse divide-line-soft">
                <div className="pl-3">
                  <p className="text-[11px] sm:text-xs text-muted">ימים שהוזנו</p>
                  <p className="mt-0.5 text-base sm:text-lg font-semibold text-charcoal tabular-nums">
                    {workedDays}
                  </p>
                </div>
                <div className="pr-3">
                  <p className="text-[11px] sm:text-xs text-muted">ממוצע ליום עבודה</p>
                  <p className="mt-0.5 text-base sm:text-lg font-semibold text-sage tabular-nums">
                    {formatShekels(dailyAverage)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Center Section: Artisan Monthly Calendar */}
        <MonthlyCalendar
          year={selectedYear}
          monthIndex={selectedMonth}
          earningsMap={earningsMap}
          selectedDate={activeDate}
          isLoading={isLoading}
          onSelectDay={(isoDate) => setActiveDate(isoDate)}
        />

        {/* Reset whole month action — always visible below the calendar */}
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => {
              setResetError(null);
              setIsResetModalOpen(true);
            }}
            className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-full border border-[#DFC9C2] bg-[#FFFDF9]/90 text-expense text-xs sm:text-sm font-medium shadow-xs hover:bg-expense-soft hover:border-expense/45 active:scale-[0.98] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-expense"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>איפוס נתונים</span>
          </button>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="max-w-3xl w-full mx-auto px-4 sm:px-6 pb-8 pt-1 text-center">
        <p className="text-xs text-muted/90">
          {isSupabaseConfigured
            ? 'מסונכרן מול טבלת daily_earnings ב-Supabase'
            : 'שמירה מקומית במכשיר · הגדירו VITE_SUPABASE_URL ו-VITE_SUPABASE_ANON_KEY ב-.env לסנכרון בענן'}
        </p>
      </footer>

      <OfflineBanner />

      <DayAmountModal
        isoDate={activeDate}
        currentAmount={activeDate ? earningsMap[activeDate] ?? 0 : 0}
        isSaving={isSaving}
        onClose={() => setActiveDate(null)}
        onSave={handleSaveDay}
        onDelete={handleDeleteDay}
      />

      <ResetMonthModal
        isOpen={isResetModalOpen}
        monthLabel={monthLabel}
        workedDays={workedDays}
        monthlyTotal={monthlyTotal}
        isResetting={isResettingMonth}
        errorMessage={resetError}
        onCancel={() => setIsResetModalOpen(false)}
        onConfirm={handleResetMonth}
      />

      <ShareSummaryModal
        isOpen={isShareModalOpen}
        year={selectedYear}
        monthIndex={selectedMonth}
        earningsMap={earningsMap}
        monthlyTotal={monthlyTotal}
        workedDays={workedDays}
        onClose={() => setIsShareModalOpen(false)}
      />
    </div>
  );
}
