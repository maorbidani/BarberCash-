import {isSupabaseConfigured, supabase} from './supabase';

export interface DailyEarning {
  date: string; // YYYY-MM-DD
  amount: number;
}

const STORAGE_KEY = 'barber_daily_earnings_v1';

export const HEBREW_MONTHS: readonly string[] = [
  'ינואר',
  'פברואר',
  'מרץ',
  'אפריל',
  'מאי',
  'יוני',
  'יולי',
  'אוגוסט',
  'ספטמבר',
  'אוקטובר',
  'נובמבר',
  'דצמבר',
];

export const HEBREW_WEEKDAYS_SHORT: readonly string[] = [
  "א'",
  "ב'",
  "ג'",
  "ד'",
  "ה'",
  "ו'",
  "ש'",
];

export function formatShekels(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  const formatted = new Intl.NumberFormat('he-IL', {
    maximumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
  }).format(safe);
  return `₪${formatted}`;
}

export function formatCompactShekels(value: number): string {
  const safe = Math.round(Number.isFinite(value) ? value : 0);
  const formatted = new Intl.NumberFormat('he-IL', {
    maximumFractionDigits: 0,
  }).format(safe);
  return `₪${formatted}`;
}

export function toISODate(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function getTodayISO(): string {
  const now = new Date();
  return toISODate(now.getFullYear(), now.getMonth(), now.getDate());
}

export function formatFullHebrewDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(y, m - 1, d);
  const weekday = new Intl.DateTimeFormat('he-IL', {weekday: 'long'}).format(dateObj);
  return `${weekday}, ${d} ב${HEBREW_MONTHS[m - 1]} ${y}`;
}

function getMonthBounds(year: number, monthIndex: number): {start: string; end: string} {
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  return {
    start: toISODate(year, monthIndex, 1),
    end: toISODate(year, monthIndex, lastDay),
  };
}

function readLocalMap(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const map: Record<string, number> = {};
    for (const [key, val] of Object.entries(parsed)) {
      const num = Number(val);
      if (Number.isFinite(num) && num > 0) {
        map[key] = num;
      }
    }
    return map;
  } catch {
    return {};
  }
}

function writeLocalMap(map: Record<string, number>): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
}

export async function fetchMonthlyEarnings(
  year: number,
  monthIndex: number
): Promise<Record<string, number>> {
  const {start, end} = getMonthBounds(year, monthIndex);

  if (isSupabaseConfigured && supabase) {
    const {data, error} = await supabase
      .from('daily_earnings')
      .select('date, amount')
      .gte('date', start)
      .lte('date', end);

    if (error) {
      throw new Error('לא הצלחנו לטעון את הנתונים מהשרת. בדקו את החיבור ונסו שוב.');
    }

    const result: Record<string, number> = {};
    for (const row of data ?? []) {
      const dateKey = String(row.date).slice(0, 10);
      const amount = Number(row.amount);
      if (Number.isFinite(amount) && amount > 0) {
        result[dateKey] = amount;
      }
    }
    return result;
  }

  const all = readLocalMap();
  const filtered: Record<string, number> = {};
  for (const [dateKey, amount] of Object.entries(all)) {
    if (dateKey >= start && dateKey <= end && amount > 0) {
      filtered[dateKey] = amount;
    }
  }
  return filtered;
}

export async function upsertDailyEarning(
  date: string,
  amount: number
): Promise<DailyEarning> {
  const cleanAmount = Math.max(0, Math.round(amount * 100) / 100);

  if (isSupabaseConfigured && supabase) {
    const {data, error} = await supabase
      .from('daily_earnings')
      .upsert({date, amount: cleanAmount}, {onConflict: 'date'})
      .select('date, amount')
      .single();

    if (error || !data) {
      throw new Error('שמירת הסכום נכשלה. ודאו שטבלת daily_earnings קיימת ב-Supabase.');
    }

    return {
      date: String(data.date).slice(0, 10),
      amount: Number(data.amount) || 0,
    };
  }

  const map = readLocalMap();
  if (cleanAmount <= 0) {
    delete map[date];
  } else {
    map[date] = cleanAmount;
  }
  writeLocalMap(map);
  return {date, amount: cleanAmount};
}

export async function deleteDailyEarning(date: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const {error} = await supabase.from('daily_earnings').delete().eq('date', date);
    if (error) {
      throw new Error('מחיקת הסכום נכשלה. נסו שוב.');
    }
    return;
  }

  const map = readLocalMap();
  delete map[date];
  writeLocalMap(map);
}

export async function deleteMonthlyEarnings(
  year: number,
  monthIndex: number
): Promise<void> {
  const {start, end} = getMonthBounds(year, monthIndex);

  if (isSupabaseConfigured && supabase) {
    const {error} = await supabase
      .from('daily_earnings')
      .delete()
      .gte('date', start)
      .lte('date', end);

    if (error) {
      throw new Error('איפוס נתוני החודש נכשל. נסו שוב.');
    }
    return;
  }

  const map = readLocalMap();
  for (const key of Object.keys(map)) {
    if (key >= start && key <= end) {
      delete map[key];
    }
  }
  writeLocalMap(map);
}

