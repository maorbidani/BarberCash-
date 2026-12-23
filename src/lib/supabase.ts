import {createClient, type SupabaseClient} from '@supabase/supabase-js';

/**
 * =====================================================================
 *  הגדרת מפתחות חיבור ל-Supabase
 * ---------------------------------------------------------------------
 *  הזינו את שני הערכים בקובץ .env בשורש הפרויקט או בחלונית Secrets:
 *
 *    VITE_SUPABASE_URL="https://YOUR_PROJECT_ID.supabase.co"
 *    VITE_SUPABASE_ANON_KEY="YOUR_ANON_OR_PUBLISHABLE_KEY"
 *
 *  שימו לב: ניתן להשתמש גם במשתנה VITE_SUPABASE_PUBLISHABLE_KEY
 *  עבור מפתח ה-Publishable החדש של Supabase (מתחיל ב-sb_publishable_).
 *  לעולם אל תזינו כאן מפתח secret / service_role.
 *
 *  כל עוד הערכים ריקים או לא תקינים, האפליקציה שומרת נתונים מקומית במכשיר.
 *  לאחר הזנת המפתחות והפעלה מחדש, הנתונים יסונכרנו מול טבלת daily_earnings.
 * =====================================================================
 */
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
export const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  '';

const hasValidUrl =
  SUPABASE_URL.length > 0 &&
  /^https:\/\/[^\s]+\.[^\s]+/.test(SUPABASE_URL) &&
  !SUPABASE_URL.includes('YOUR_PROJECT_ID');

const hasValidKey =
  SUPABASE_ANON_KEY.length > 10 &&
  !SUPABASE_ANON_KEY.includes('YOUR_');

export const isSupabaseConfigured = hasValidUrl && hasValidKey;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;
