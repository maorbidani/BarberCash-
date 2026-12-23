-- סכמת Supabase למעקב הכנסות יומיות
-- העתיקו והריצו קוד זה ב-SQL Editor בפרויקט ה-Supabase שלכם.

create table if not exists public.daily_earnings (
  date date primary key,
  amount numeric(12, 2) not null default 0 check (amount >= 0)
);

-- הערה לאבטחה: לפני עלייה לאוויר עם משתמשים נוספים, מומלץ להפעיל RLS
-- ולהגדיר מדיניות גישה מתאימה למשתמשים מאומתים (auth.uid()).
