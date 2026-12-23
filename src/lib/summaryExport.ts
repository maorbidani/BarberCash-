import {
  HEBREW_MONTHS,
  HEBREW_WEEKDAYS_SHORT,
  formatCompactShekels,
  formatShekels,
  toISODate,
} from './dailyEarningsRepository';

export interface SummaryExportInput {
  year: number;
  monthIndex: number;
  earningsMap: Record<string, number>;
  monthlyTotal: number;
  workedDays: number;
}

export interface RenderedSummaryImage {
  blob: Blob;
  dataUrl: string;
  fileName: string;
}

export function buildWhatsAppSummaryText({
  year,
  monthIndex,
  earningsMap,
  monthlyTotal,
  workedDays,
}: SummaryExportInput): string {
  const monthLabel = `${HEBREW_MONTHS[monthIndex]} ${year}`;
  const dailyAvg = workedDays > 0 ? Math.round(monthlyTotal / workedDays) : 0;

  const lines: string[] = [
    `*קופת המספרה — סיכום ${monthLabel}*`,
    '',
    `סה״כ הכנסות מצטברות: *${formatShekels(monthlyTotal)}*`,
  ];

  if (workedDays > 0) {
    lines.push(`ימי עבודה שהוזנו: ${workedDays}`);
    lines.push(`ממוצע ליום עבודה: ${formatShekels(dailyAvg)}`);
    lines.push('');
    lines.push('*פירוט יומי:*');

    const sortedDates = Object.entries(earningsMap)
      .filter(([, amount]) => amount > 0)
      .sort(([a], [b]) => a.localeCompare(b));

    for (const [iso, amount] of sortedDates) {
      const [y, m, d] = iso.split('-').map(Number);
      const weekday = new Intl.DateTimeFormat('he-IL', {weekday: 'short'}).format(
        new Date(y, m - 1, d)
      );
      lines.push(`• ${d}/${m} (${weekday}): ${formatShekels(amount)}`);
    }
  } else {
    lines.push('עדיין לא הוזנו הכנסות בחודש זה.');
  }

  return lines.join('\n');
}

export function buildWhatsAppHref(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export async function renderSummaryImage(
  input: SummaryExportInput
): Promise<RenderedSummaryImage> {
  const {year, monthIndex, earningsMap, monthlyTotal, workedDays} = input;

  // Ensure web fonts are ready before painting Hebrew typography onto canvas
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback to system Hebrew fonts safely
    }
  }

  const firstWeekday = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const weekRows = Math.ceil((firstWeekday + daysInMonth) / 7);

  const width = 1080;
  const padX = 76;
  const cellGap = 14;
  const calInnerW = width - padX * 2 - 64;
  const cellW = (calInnerW - cellGap * 6) / 7;
  const cellH = 112;
  const calGridH = weekRows * cellH + (weekRows - 1) * cellGap;

  const calHeaderY = 620;
  const calBoxH = 88 + calGridH + 40;
  const height = calHeaderY + calBoxH + 116;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('לא הצלחנו ליצור תמונת סיכום.');
  }

  // Shift calendar & plaque cleanly to fit Yosef's luxury circular crest
  const logoCenterY = 128;
  const logoRadius = 62;
  const titleOffsetY = 98;
  const adjustedCalHeaderY = calHeaderY + titleOffsetY;
  const adjustedHeight = height + titleOffsetY;
  canvas.height = adjustedHeight;

  // Luxury silk alabaster backdrop
  const bg = ctx.createLinearGradient(0, 0, width, adjustedHeight);
  bg.addColorStop(0, '#FBF8F1');
  bg.addColorStop(0.5, '#F5EFE3');
  bg.addColorStop(1, '#EDE4D3');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, adjustedHeight);

  // Subtle ambient warm glows
  const glowTop = ctx.createRadialGradient(width / 2, 160, 40, width / 2, 160, 580);
  glowTop.addColorStop(0, 'rgba(255, 253, 249, 0.85)');
  glowTop.addColorStop(1, 'rgba(255, 253, 249, 0)');
  ctx.fillStyle = glowTop;
  ctx.fillRect(0, 0, width, 740);

  // Outer fine gold frame
  ctx.strokeStyle = 'rgba(182, 146, 83, 0.55)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 32, 32, width - 64, adjustedHeight - 64, 38);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(182, 146, 83, 0.22)';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, 44, 44, width - 88, adjustedHeight - 88, 30);
  ctx.stroke();

  // Top gold crown rule
  const ruleGrad = ctx.createLinearGradient(200, 0, width - 200, 0);
  ruleGrad.addColorStop(0, 'rgba(182,146,83,0)');
  ruleGrad.addColorStop(0.5, 'rgba(182,146,83,0.85)');
  ruleGrad.addColorStop(1, 'rgba(182,146,83,0)');
  ctx.fillStyle = ruleGrad;
  ctx.fillRect(200, 56, width - 400, 2);

  // Draw Yosef's circular medallion crest (with safe fallback)
  try {
    const logoImg = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('logo load failed'));
      img.src = '/src/assets/images/yosef_barber_logo_1798013756305.jpg';
    });

    ctx.save();
    ctx.beginPath();
    ctx.arc(width / 2, logoCenterY, logoRadius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    const drawSize = logoRadius * 2 * 1.14;
    ctx.drawImage(
      logoImg,
      width / 2 - drawSize / 2,
      logoCenterY - drawSize / 2,
      drawSize,
      drawSize
    );
    ctx.restore();

    ctx.strokeStyle = 'rgba(198, 164, 104, 0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(width / 2, logoCenterY, logoRadius + 2, 0, Math.PI * 2);
    ctx.stroke();
  } catch {
    ctx.fillStyle = '#2E5A44';
    ctx.beginPath();
    ctx.arc(width / 2, logoCenterY, logoRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Brand title
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#2E5A44';
  ctx.font = '600 32px "Frank Ruhl Libre", Georgia, serif';
  ctx.fillText('קופת המספרה', width / 2, 118 + titleOffsetY);

  const monthLabel = `${HEBREW_MONTHS[monthIndex]} ${year}`;
  ctx.fillStyle = '#9A7A42';
  ctx.font = '500 28px "Heebo", system-ui, sans-serif';
  ctx.fillText(`סיכום חודשי · ${monthLabel}`, width / 2, 166 + titleOffsetY);

  // Hero summary ivory plaque
  const plaqueX = padX;
  const plaqueY = 208 + titleOffsetY;
  const plaqueW = width - padX * 2;
  const plaqueH = 374;

  ctx.save();
  ctx.shadowColor = 'rgba(63, 49, 29, 0.12)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#FFFDF9';
  drawRoundedRect(ctx, plaqueX, plaqueY, plaqueW, plaqueH, 34);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#E3D8C5';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, plaqueX, plaqueY, plaqueW, plaqueH, 34);
  ctx.stroke();

  // Top plaque gold hairline
  ctx.fillStyle = ruleGrad;
  ctx.fillRect(plaqueX + 90, plaqueY, plaqueW - 180, 3);

  ctx.fillStyle = '#6E6A60';
  ctx.font = '500 26px "Heebo", system-ui, sans-serif';
  ctx.fillText('סה״כ הכנסות מצטברות החודש', width / 2, plaqueY + 72);

  // Giant total number
  const totalFormatted = formatShekels(monthlyTotal);
  ctx.fillStyle = '#224634';
  ctx.font = '700 112px "Frank Ruhl Libre", Georgia, serif';
  ctx.fillText(totalFormatted, width / 2, plaqueY + 178);

  // Divider inside plaque
  ctx.strokeStyle = '#ECE4D6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(plaqueX + 80, plaqueY + 258);
  ctx.lineTo(plaqueX + plaqueW - 80, plaqueY + 258);
  ctx.stroke();

  const dailyAvg = workedDays > 0 ? Math.round(monthlyTotal / workedDays) : 0;

  // Center vertical divider
  ctx.beginPath();
  ctx.moveTo(width / 2, plaqueY + 282);
  ctx.lineTo(width / 2, plaqueY + 344);
  ctx.stroke();

  // Right metric (RTL): Worked days
  const rightCenter = width / 2 + plaqueW / 4 - 20;
  ctx.fillStyle = '#6E6A60';
  ctx.font = '400 22px "Heebo", system-ui, sans-serif';
  ctx.fillText('ימים שהוזנו', rightCenter, plaqueY + 296);
  ctx.fillStyle = '#2B2D29';
  ctx.font = '600 34px "Heebo", system-ui, sans-serif';
  ctx.fillText(String(workedDays), rightCenter, plaqueY + 334);

  // Left metric (RTL): Daily average
  const leftCenter = width / 2 - plaqueW / 4 + 20;
  ctx.fillStyle = '#6E6A60';
  ctx.font = '400 22px "Heebo", system-ui, sans-serif';
  ctx.fillText('ממוצע ליום עבודה', leftCenter, plaqueY + 296);
  ctx.fillStyle = '#2E5A44';
  ctx.font = '600 34px "Heebo", system-ui, sans-serif';
  ctx.fillText(formatShekels(dailyAvg), leftCenter, plaqueY + 334);

  // Calendar plaque
  const calX = padX;
  const calY = adjustedCalHeaderY;
  const calW = width - padX * 2;

  ctx.save();
  ctx.shadowColor = 'rgba(63, 49, 29, 0.1)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#FFFDF9';
  drawRoundedRect(ctx, calX, calY, calW, calBoxH, 32);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#E3D8C5';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, calX, calY, calW, calBoxH, 32);
  ctx.stroke();

  // Weekday headers (RTL: index 0 Sunday א' on RIGHT to index 6 Saturday ש' on LEFT)
  const gridStartX = calX + 32;
  const gridStartY = calY + 86;

  for (let col = 0; col < 7; col++) {
    const x = gridStartX + (6 - col) * (cellW + cellGap);
    ctx.fillStyle = col === 6 ? '#9F7D43' : '#6E6A60';
    ctx.font = '600 24px "Heebo", system-ui, sans-serif';
    ctx.fillText(HEBREW_WEEKDAYS_SHORT[col], x + cellW / 2, calY + 46);
  }

  ctx.strokeStyle = '#ECE4D6';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(gridStartX, calY + 68);
  ctx.lineTo(gridStartX + calInnerW, calY + 68);
  ctx.stroke();

  // Day tiles
  for (let day = 1; day <= daysInMonth; day++) {
    const offset = firstWeekday + (day - 1);
    const row = Math.floor(offset / 7);
    const col = offset % 7; // 0 = Sunday (rightmost)

    const x = gridStartX + (6 - col) * (cellW + cellGap);
    const y = gridStartY + row * (cellH + cellGap);
    const iso = toISODate(year, monthIndex, day);
    const amount = earningsMap[iso] ?? 0;
    const hasAmount = amount > 0;

    if (hasAmount) {
      const tileGrad = ctx.createLinearGradient(x, y, x, y + cellH);
      tileGrad.addColorStop(0, '#F4FAF5');
      tileGrad.addColorStop(1, '#E6F1E9');
      ctx.fillStyle = tileGrad;
      drawRoundedRect(ctx, x, y, cellW, cellH, 18);
      ctx.fill();
      ctx.strokeStyle = '#B8CEBE';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(248, 243, 234, 0.75)';
      drawRoundedRect(ctx, x, y, cellW, cellH, 18);
      ctx.fill();
      ctx.strokeStyle = 'rgba(227, 216, 197, 0.65)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.fillStyle = hasAmount ? '#2B2D29' : col === 6 ? '#8F703B' : '#736E63';
    ctx.font = `${hasAmount ? '600' : '500'} 25px "Heebo", system-ui, sans-serif`;
    ctx.fillText(String(day), x + cellW / 2, hasAmount ? y + 36 : y + cellH / 2);

    if (hasAmount) {
      ctx.fillStyle = '#224634';
      ctx.font = '700 22px "Heebo", system-ui, sans-serif';
      ctx.fillText(formatCompactShekels(amount), x + cellW / 2, y + 76);
    }
  }

  // Footer stamp
  const todayFormatted = new Intl.DateTimeFormat('he-IL', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  }).format(new Date());
  ctx.fillStyle = '#7D776A';
  ctx.font = '400 20px "Heebo", system-ui, sans-serif';
  ctx.fillText(`הופק מתוך קופת המספרה · ${todayFormatted}`, width / 2, adjustedHeight - 64);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error('ייצוא התמונה נכשל.'));
    }, 'image/png');
  });

  const monthStr = String(monthIndex + 1).padStart(2, '0');
  return {
    blob,
    dataUrl: canvas.toDataURL('image/png'),
    fileName: `kupat-hamispara-${year}-${monthStr}.png`,
  };
}
