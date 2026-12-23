import {useMemo} from 'react';
import {
  HEBREW_WEEKDAYS_SHORT,
  formatCompactShekels,
  getTodayISO,
  toISODate,
} from '../lib/dailyEarningsRepository';

interface MonthlyCalendarProps {
  year: number;
  monthIndex: number;
  earningsMap: Record<string, number>;
  selectedDate: string | null;
  isLoading: boolean;
  onSelectDay: (isoDate: string) => void;
}

export function MonthlyCalendar({
  year,
  monthIndex,
  earningsMap,
  selectedDate,
  isLoading,
  onSelectDay,
}: MonthlyCalendarProps) {
  const todayISO = useMemo(() => getTodayISO(), []);

  const {cells, weekRows} = useMemo(() => {
    const firstWeekday = new Date(year, monthIndex, 1).getDay(); // 0 = Sunday (א')
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

    const list: Array<{day: number; isoDate: string} | null> = [];
    for (let i = 0; i < firstWeekday; i++) {
      list.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      list.push({day: d, isoDate: toISODate(year, monthIndex, d)});
    }
    const remainder = list.length % 7;
    if (remainder !== 0) {
      for (let i = 0; i < 7 - remainder; i++) {
        list.push(null);
      }
    }
    return {
      cells: list,
      weekRows: Math.max(1, list.length / 7),
    };
  }, [year, monthIndex]);

  return (
    <section
      aria-label="לוח שנה חודשי"
      className="luxury-calendar relative flex-1 min-h-0 flex flex-col border border-line rounded-[24px] sm:rounded-[26px] p-2.5 sm:p-6 overflow-hidden"
    >
      {/* Subtle top hairline sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-10 h-[1px] luxury-gold-rule opacity-75"
      />

      {/* Weekday header row */}
      <div className="shrink-0 grid grid-cols-7 gap-1.5 sm:gap-2.5 pb-2 sm:pb-3 border-b border-line-soft">
        {HEBREW_WEEKDAYS_SHORT.map((dayLabel, idx) => (
          <div
            key={dayLabel}
            className={`text-center text-xs sm:text-sm font-medium py-0.5 select-none ${
              idx === 6 ? 'text-[#9F7D43]' : 'text-muted'
            }`}
          >
            {dayLabel}
          </div>
        ))}
      </div>

      {/* Days grid — stretches proportionally to fill available screen height on mobile */}
      <div
        className={`flex-1 min-h-0 grid grid-cols-7 gap-1.5 sm:gap-2.5 pt-2.5 sm:pt-4 transition-opacity duration-200 ${
          isLoading ? 'opacity-45 pointer-events-none' : 'opacity-100'
        }`}
        style={{gridTemplateRows: `repeat(${weekRows}, minmax(0, 1fr))`}}
      >
        {cells.map((cell, index) => {
          if (!cell) {
            return (
              <div
                key={`empty-${index}`}
                className="h-full min-h-[42px] sm:min-h-[84px]"
                aria-hidden="true"
              />
            );
          }

          const amount = earningsMap[cell.isoDate] ?? 0;
          const hasAmount = amount > 0;
          const isToday = cell.isoDate === todayISO;
          const isSelected = cell.isoDate === selectedDate;
          const isSaturday = index % 7 === 6;

          return (
            <button
              key={cell.isoDate}
              type="button"
              onClick={() => onSelectDay(cell.isoDate)}
              aria-label={
                hasAmount
                  ? `יום ${cell.day}, הכנסה ${formatCompactShekels(amount)}. לחץ לעריכה`
                  : `יום ${cell.day}, עדיין לא הוזן סכום. לחץ להוספה`
              }
              className={`group relative h-full min-h-[42px] sm:min-h-[84px] w-full rounded-xl sm:rounded-2xl px-0.5 sm:px-1 py-2 sm:py-2.5 flex flex-col items-center justify-between border transition-all duration-150 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage ${
                isSelected
                  ? 'bg-sage-soft border-sage ring-1 ring-sage/25'
                  : hasAmount
                  ? 'luxury-day-filled border-[#BFD3C4] hover:border-sage/70'
                  : isToday
                  ? 'bg-[#FAF3E4]/85 border-[#D6BA87] hover:border-gold'
                  : 'bg-[#FAF6EE]/65 border-[#EFE8DA]/80 hover:bg-[#FFFDF9] hover:border-[#D5C09A]'
              }`}
            >
              <span
                className={`text-xs sm:text-sm font-medium tabular-nums leading-none ${
                  isToday
                    ? 'inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-full bg-sage text-[#FFFDF9] ring-2 ring-[#DEC699]/60 font-semibold shadow-xs'
                    : hasAmount
                    ? 'text-charcoal font-semibold'
                    : isSaturday
                    ? 'text-[#8F703B]'
                    : 'text-charcoal/80'
                }`}
              >
                {cell.day}
              </span>

              {hasAmount ? (
                <span className="w-full text-center text-[11px] sm:text-sm font-semibold text-sage-deep tabular-nums leading-tight truncate px-0.5">
                  {formatCompactShekels(amount)}
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="h-3 text-[11px] text-[#C8B899]/65 opacity-0 group-hover:opacity-100 transition-opacity select-none"
                >
                  +
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
