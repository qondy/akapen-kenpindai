/** 直近30日の棒グラフ。ライブラリなしのSVGで描く（文字列は textContent / 属性で入れるのでXSS対策済み） */

const DAYS = 30;
const SVG_NS = 'http://www.w3.org/2000/svg';
const VIEW_W = 300;
const VIEW_H = 100;
const SLOT = VIEW_W / DAYS;
const BAR_W = SLOT * 0.7;

export interface DailyChartOptions {
  /** 何の件数か（例：「サインした検品」） */
  label: string;
  unit: string;
}

function dayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** ミリ秒の日時の配列 → 日ごとの件数 */
export function countByDay(times: number[]): Map<string, number> {
  const map = new Map<string, number>();
  times.forEach((t) => {
    if (!t) return;
    const key = dayKey(new Date(t));
    map.set(key, (map.get(key) ?? 0) + 1);
  });
  return map;
}

function mdLabel(d: Date): string {
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export function renderDailyChart(container: HTMLElement, counts: Map<string, number>, options: DailyChartOptions): void {
  const now = new Date();
  const days: { date: Date; count: number }[] = [];
  for (let i = DAYS - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    days.push({ date: d, count: counts.get(dayKey(d)) ?? 0 });
  }
  const max = Math.max(1, ...days.map((d) => d.count));
  const total = days.reduce((s, d) => s + d.count, 0);
  const activeDays = days.filter((d) => d.count > 0).length;

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${VIEW_W} ${VIEW_H}`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('class', 'daily-chart__svg');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `直近30日の${options.label}：${total}${options.unit}`);

  const base = document.createElementNS(SVG_NS, 'line');
  base.setAttribute('x1', '0');
  base.setAttribute('x2', String(VIEW_W));
  base.setAttribute('y1', String(VIEW_H - 0.5));
  base.setAttribute('y2', String(VIEW_H - 0.5));
  base.setAttribute('class', 'daily-chart__base');
  svg.appendChild(base);

  days.forEach((d, i) => {
    if (d.count <= 0) return;
    const h = (d.count / max) * (VIEW_H - 4);
    const r = document.createElementNS(SVG_NS, 'rect');
    r.setAttribute('x', (i * SLOT + (SLOT - BAR_W) / 2).toFixed(2));
    r.setAttribute('y', (VIEW_H - h).toFixed(2));
    r.setAttribute('width', BAR_W.toFixed(2));
    r.setAttribute('height', h.toFixed(2));
    r.setAttribute('rx', '1');
    r.setAttribute('class', 'daily-chart__bar');
    const title = document.createElementNS(SVG_NS, 'title');
    title.textContent = `${mdLabel(d.date)}：${d.count}${options.unit}`;
    r.appendChild(title);
    svg.appendChild(r);
  });

  const axis = document.createElement('div');
  axis.className = 'daily-chart__axis';
  [days[0], days[Math.floor(DAYS / 2)], days[DAYS - 1]].forEach((d, i) => {
    const span = document.createElement('span');
    span.textContent = i === 2 ? '今日' : mdLabel(d.date);
    axis.appendChild(span);
  });

  const summary = document.createElement('p');
  summary.className = 'daily-chart__summary';
  summary.textContent = `30日で ${total}${options.unit}（${activeDays}日）`;

  container.replaceChildren(svg, axis, summary);
}
