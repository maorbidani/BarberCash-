import {Check, Copy, Download, MessageCircle, Share2, X} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {HEBREW_MONTHS} from '../lib/dailyEarningsRepository';
import {
  buildWhatsAppHref,
  buildWhatsAppSummaryText,
  renderSummaryImage,
  type RenderedSummaryImage,
} from '../lib/summaryExport';

interface ShareSummaryModalProps {
  isOpen: boolean;
  year: number;
  monthIndex: number;
  earningsMap: Record<string, number>;
  monthlyTotal: number;
  workedDays: number;
  onClose: () => void;
}

export function ShareSummaryModal({
  isOpen,
  year,
  monthIndex,
  earningsMap,
  monthlyTotal,
  workedDays,
  onClose,
}: ShareSummaryModalProps) {
  const [rendered, setRendered] = useState<RenderedSummaryImage | null>(null);
  const [isRendering, setIsRendering] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState(false);

  const summaryText = useMemo(
    () =>
      buildWhatsAppSummaryText({
        year,
        monthIndex,
        earningsMap,
        monthlyTotal,
        workedDays,
      }),
    [year, monthIndex, earningsMap, monthlyTotal, workedDays]
  );

  const whatsappHref = useMemo(
    () => buildWhatsAppHref(summaryText),
    [summaryText]
  );

  const canNativeShareFile = useMemo(() => {
    if (!rendered || typeof navigator === 'undefined' || !navigator.canShare) {
      return false;
    }
    try {
      const file = new File([rendered.blob], rendered.fileName, {
        type: 'image/png',
      });
      return navigator.canShare({files: [file]});
    } catch {
      return false;
    }
  }, [rendered]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setIsRendering(true);
    setRenderError(null);
    setRendered(null);

    renderSummaryImage({
      year,
      monthIndex,
      earningsMap,
      monthlyTotal,
      workedDays,
    })
      .then((result) => {
        if (!cancelled) setRendered(result);
      })
      .catch((err) => {
        if (!cancelled) {
          setRenderError(
            err instanceof Error ? err.message : 'לא הצלחנו ליצור תמונת סיכום.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsRendering(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, year, monthIndex, earningsMap, monthlyTotal, workedDays]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!copiedText) return;
    const id = window.setTimeout(() => setCopiedText(false), 2200);
    return () => window.clearTimeout(id);
  }, [copiedText]);

  if (!isOpen) return null;

  const monthLabel = `${HEBREW_MONTHS[monthIndex]} ${year}`;

  const handleShareImage = async () => {
    if (!rendered || !navigator.share) return;
    try {
      const file = new File([rendered.blob], rendered.fileName, {
        type: 'image/png',
      });
      await navigator.share({
        title: `סיכום ${monthLabel} — קופת המספרה`,
        text: summaryText,
        files: [file],
      });
    } catch {
      // User dismissed native share sheet
    }
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedText(true);
    } catch {
      setCopiedText(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2A2620]/35 backdrop-blur-[3px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-summary-title"
    >
      <div
        className="luxury-plaque relative w-full sm:max-w-md max-h-[92dvh] flex flex-col rounded-t-[28px] sm:rounded-[28px] border border-line animate-sheet-up sm:animate-modal-pop overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div aria-hidden="true" className="h-[2px] w-full luxury-gold-rule shrink-0" />

        <div className="sm:hidden pt-3 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1 rounded-full bg-line" aria-hidden="true" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-6 pt-2 sm:pt-5 pb-3 border-b border-line-soft shrink-0">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#9A7A42]">סיכום {monthLabel}</p>
            <h2
              id="share-summary-title"
              className="mt-0.5 text-2xl font-semibold text-charcoal leading-tight"
              style={{fontFamily: 'var(--font-display)'}}
            >
              שליחה וייצוא תמונה
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="סגור"
            className="min-h-[42px] min-w-[42px] -ml-1.5 -mt-1 flex items-center justify-center rounded-full text-muted hover:bg-cream hover:text-charcoal transition-colors shrink-0"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 pb-safe">
          {/* Generated PNG preview */}
          <div className="rounded-2xl border border-line bg-[#FAF6EE] p-2.5 overflow-hidden">
            {isRendering ? (
              <div
                className="aspect-[4/4.3] w-full rounded-xl bg-surface-muted/70 animate-pulse flex items-center justify-center"
                aria-busy="true"
              >
                <span className="text-xs font-medium text-muted">
                  יוצר תמונת סיכום מעוצבת...
                </span>
              </div>
            ) : renderError ? (
              <div className="py-10 px-4 text-center text-sm text-expense">
                {renderError}
              </div>
            ) : rendered ? (
              <img
                src={rendered.dataUrl}
                alt={`תמונת סיכום חודשית עבור ${monthLabel}`}
                className="w-full h-auto rounded-xl border border-line-soft shadow-xs"
              />
            ) : null}
          </div>

          {/* Primary Actions */}
          <div className="space-y-2.5">
            {canNativeShareFile && rendered && (
              <button
                type="button"
                onClick={() => void handleShareImage()}
                className="luxury-btn-primary w-full min-h-[54px] rounded-2xl text-[#FFFDF9] text-base font-semibold inline-flex items-center justify-center gap-2.5 active:scale-[0.985] transition-all"
              >
                <Share2 className="h-5 w-5 text-[#DEC699]" aria-hidden="true" />
                <span>שתף תמונה לוואטסאפ / אנשי קשר</span>
              </button>
            )}

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full min-h-[52px] rounded-2xl text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2.5 active:scale-[0.985] transition-all ${
                canNativeShareFile
                  ? 'border border-[#B8CEBE] bg-[#EFF6F1] text-sage-deep hover:bg-[#E4EFE7]'
                  : 'luxury-btn-primary text-[#FFFDF9]'
              }`}
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              <span>שלח סיכום בוואטסאפ (בחירת איש קשר)</span>
            </a>

            <div className="grid grid-cols-2 gap-2.5">
              {rendered ? (
                <a
                  href={rendered.dataUrl}
                  download={rendered.fileName}
                  className="min-h-[46px] px-3 rounded-2xl border border-[#D4BC90] bg-[#FAF6EE] hover:bg-[#F3EBD8] text-charcoal text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Download className="h-4 w-4 text-gold shrink-0" aria-hidden="true" />
                  <span>הורד כתמונה</span>
                </a>
              ) : (
                <span className="min-h-[46px] px-3 rounded-2xl border border-line bg-surface-muted/50 text-muted text-xs inline-flex items-center justify-center">
                  מכין תמונה...
                </span>
              )}

              <button
                type="button"
                onClick={() => void handleCopyText()}
                className="min-h-[46px] px-3 rounded-2xl border border-line bg-[#FFFDF9] hover:bg-cream text-charcoal text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                {copiedText ? (
                  <>
                    <Check className="h-4 w-4 text-sage shrink-0" aria-hidden="true" />
                    <span>הועתק</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-gold shrink-0" aria-hidden="true" />
                    <span>העתק טקסט</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
