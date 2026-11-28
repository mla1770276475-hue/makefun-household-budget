// Hand-written SVG charts. No library: a donut for category share and grouped bars for the month trend.

export function donutChart(slices, size) {
  const total = slices.reduce((a, s) => a + s.value, 0);
  if (total <= 0) return '<p class="muted">No spending yet this month.</p>';
  const r = 70;
  const cx = 90;
  const cy = 90;
  const stroke = 30;
  const circumference = 2 * Math.PI * r;
  let offset = 0;
  const parts = slices.map((s) => {
    const frac = s.value / total;
    const len = frac * circumference;
    const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="${stroke}" stroke-dasharray="${len.toFixed(2)} ${(circumference - len).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"><title>${s.label}: ${Math.round(frac * 100)}%</title></circle>`;
    offset += len;
    return seg;
  });
  const w = size || 180;
  return `<svg class="chart" viewBox="0 0 180 180" width="${w}" height="${w}" role="img" aria-label="Spending by category">${parts.join('')}<text x="90" y="86" text-anchor="middle" class="chart-big">${Math.round(total).toLocaleString('en-US')}</text><text x="90" y="106" text-anchor="middle" class="chart-small">spent in $</text></svg>`;
}

// Compact dollar label for bar tops, e.g. 8210 -> "$8.2k", so values are readable without hovering.
function shortMoney(n) {
  return n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${Math.round(n)}`;
}

export function trendChart(months) {
  const max = Math.max(...months.flatMap((m) => [m.income, m.spending])) * 1.12;
  const plotH = 170;
  const baseY = 190;
  const groupW = 86;
  const barW = 30;
  const width = months.length * groupW + 20;
  const bars = months.map((m, i) => {
    const x = 10 + i * groupW;
    const ih = Math.round((m.income / max) * plotH);
    const sh = Math.round((m.spending / max) * plotH);
    return `<rect x="${x}" y="${baseY - ih}" width="${barW}" height="${ih}" rx="4" fill="#2f6f5e"><title>${m.month} income $${m.income.toLocaleString('en-US')}</title></rect>` +
      `<rect x="${x + barW + 6}" y="${baseY - sh}" width="${barW}" height="${sh}" rx="4" fill="#e07a5f"><title>${m.month} spending $${m.spending.toLocaleString('en-US')}</title></rect>` +
      `<text x="${x + barW / 2}" y="${baseY - ih - 5}" text-anchor="middle" class="chart-small" style="font-size:10px">${shortMoney(m.income)}</text>` +
      `<text x="${x + barW + 6 + barW / 2}" y="${baseY - sh - 5}" text-anchor="middle" class="chart-small" style="font-size:10px">${shortMoney(m.spending)}</text>` +
      `<text x="${x + barW + 3}" y="${baseY + 20}" text-anchor="middle" class="chart-small">${m.month}</text>`;
  });
  return `<svg class="chart wide" viewBox="0 0 ${width} 220" role="img" aria-label="Income and spending by month"><line x1="4" y1="${baseY}" x2="${width - 4}" y2="${baseY}" stroke="#c9d4ce" stroke-width="1.5"/>${bars.join('')}</svg>` +
    '<p class="legend"><span class="swatch" style="background:#2f6f5e"></span> Income <span class="swatch" style="background:#e07a5f"></span> Spending</p>';
}
