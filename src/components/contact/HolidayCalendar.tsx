import { useEffect, useRef, useState } from 'react';
import { Clock, X } from 'lucide-react';
import './HolidayCalendar.css';

export interface ScheduledSlot {
  dateLabel: string;
  isoDate: string;
  time: string;
}

interface HolidayCalendarProps {
  selectedSchedule: ScheduledSlot | null;
  onScheduleChange: (slot: ScheduledSlot | null) => void;
}

interface DateObj {
  y: number;
  m: number;
  d: number;
}

interface HolidayEntry {
  name: string;
  theme: string;
}

interface ThemeDef {
  bg: [string, string, string];
  glow: string;
  acc: string;
  ic: keyof typeof IC;
}

const W = 340;
const H = 410;
const CW = 292 / 7;
const RH = 38;
const GX = 24;
const GY = 84;

const MN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const WD = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

const TIME_PRESETS = [
  '09:30 AM',
  '11:00 AM',
  '02:00 PM',
  '04:30 PM',
  '06:00 PM',
  '08:00 PM',
] as const;

const key = (y: number, m: number, d: number) => y * 10000 + (m + 1) * 100 + d;
const dim = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
const dow = (y: number, m: number, d: number) => new Date(y, m, d).getDay();
const addDays = (o: DateObj, n: number): DateObj => {
  const t = new Date(o.y, o.m, o.d + n);
  return { y: t.getFullYear(), m: t.getMonth(), d: t.getDate() };
};
const nth = (y: number, m: number, wd: number, n: number) => {
  if (n > 0) return 1 + ((wd - dow(y, m, 1) + 7) % 7) + (n - 1) * 7;
  const l = dim(y, m);
  return l - ((dow(y, m, l) - wd + 7) % 7);
};
const easter = (y: number): [number, number] => {
  const a = y % 19;
  const b = Math.floor(y / 100);
  const c = y % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mo = Math.floor((h + l - 7 * m + 114) / 31);
  const da = ((h + l - 7 * m + 114) % 31) + 1;
  return [mo - 1, da];
};

const HAN: Record<number, [number, number]> = {
  2024: [11, 25], 2025: [11, 14], 2026: [11, 4], 2027: [11, 24], 2028: [11, 12],
  2029: [11, 1], 2030: [11, 20], 2031: [11, 9], 2032: [10, 27], 2033: [11, 16], 2034: [11, 6],
};
const LNY: Record<number, [number, number]> = {
  2024: [1, 10], 2025: [0, 29], 2026: [1, 17], 2027: [1, 6], 2028: [0, 26],
  2029: [1, 13], 2030: [1, 3], 2031: [0, 23], 2032: [1, 11], 2033: [0, 31], 2034: [1, 19],
};
const DIW: Record<number, [number, number]> = {
  2024: [10, 1], 2025: [9, 20], 2026: [10, 8], 2027: [9, 29], 2028: [9, 17],
  2029: [10, 5], 2030: [9, 26], 2031: [10, 14], 2032: [10, 2], 2033: [9, 22], 2034: [10, 10],
};

const HC: Record<number, Record<number, HolidayEntry>> = {};
function hol(y: number): Record<number, HolidayEntry> {
  if (HC[y]) return HC[y];
  const map: Record<number, HolidayEntry> = {};
  const add = (m: number, d: number, name: string, theme: string) => {
    const k = key(y, m, d);
    if (!map[k]) map[k] = { name, theme };
  };
  add(0, 1, "New Year's Day", 'nye');
  add(0, nth(y, 0, 1, 3), 'Martin Luther King Jr. Day', 'stars');
  if (LNY[y]) add(LNY[y][0], LNY[y][1], 'Lunar New Year', 'lunar');
  add(1, 14, "Valentine's Day", 'love');
  add(1, nth(y, 1, 1, 3), "Presidents' Day", 'stars');
  add(2, 17, "St. Patrick's Day", 'clover');
  const [em, ed] = easter(y);
  add(em, ed, 'Easter', 'easter');
  add(4, nth(y, 4, 0, 2), "Mother's Day", 'petals');
  add(4, nth(y, 4, 1, -1), 'Memorial Day', 'stars');
  add(5, 19, 'Juneteenth', 'juneteenth');
  add(5, nth(y, 5, 0, 3), "Father's Day", 'stars');
  add(6, 4, 'Independence Day', 'july4');
  add(8, nth(y, 8, 1, 1), 'Labor Day', 'stars');
  add(9, 31, 'Halloween', 'halloween');
  if (DIW[y]) add(DIW[y][0], DIW[y][1], 'Diwali', 'diwali');
  add(10, nth(y, 10, 4, 4), 'Thanksgiving', 'autumn');
  if (HAN[y]) add(HAN[y][0], HAN[y][1], 'Hanukkah begins', 'hanukkah');
  add(11, 25, 'Christmas Day', 'christmas');
  add(11, 26, 'Kwanzaa begins', 'kwanzaa');
  add(11, 31, "New Year's Eve", 'nye');
  HC[y] = map;
  return map;
}

const holOf = (o: DateObj) => hol(o.y)[key(o.y, o.m, o.d)] || null;
function nextHoliday(o: DateObj) {
  for (let i = 1; i < 420; i++) {
    const t = addDays(o, i);
    const h = holOf(t);
    if (h) return { h, n: i };
  }
  return null;
}

const IC = {
  star6: ['<path d="M12 4 19 16H5zM12 20 5 8h14z"/>', 0],
  tree: ['<path d="M12 3 7.5 10H10l-4 6h5v4h2v-4h5l-4-6h2.5z"/>', 1],
  kinara: ['<path d="M4 20h16M12 20v-3M5 9v5M8.5 8v6M12 7v7M15.5 8v6M19 9v5M4 14h16"/>', 0],
  glass: ['<path d="M8 4h4l-.4 5.5a1.6 1.6 0 0 1-3.2 0zM10 11.5V18M7 20h6"/><path d="M16 5v3M14.5 6.5h3M18 11v2M17 12h2"/>', 0],
  burst: ['<path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.6 5.6l3.3 3.3M15.1 15.1l3.3 3.3M18.4 5.6l-3.3 3.3M8.9 15.1l-3.3 3.3"/>', 0],
  heart: ['<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', 1],
  clover: ['<circle cx="9" cy="9" r="3.2"/><circle cx="15" cy="9" r="3.2"/><circle cx="9" cy="14.5" r="3.2"/><circle cx="15" cy="14.5" r="3.2"/><path d="M12 13c0 4 1 6 3 8"/>', 0],
  egg: ['<path d="M12 3c3.5 0 6 6 6 10a6 6 0 0 1-12 0c0-4 2.5-10 6-10zM6.5 14l2.5-2 3 2 3-2 2.5 2"/>', 0],
  flower: ['<circle cx="12" cy="7" r="3"/><circle cx="17" cy="11" r="3"/><circle cx="15" cy="17" r="3"/><circle cx="9" cy="17" r="3"/><circle cx="7" cy="11" r="3"/><circle cx="12" cy="12" r="1.6"/>', 0],
  star: ['<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>', 1],
  bat: ['<path d="M12 8c-1 0-1.5-1-2-2-.6 1.6-2 2-4 2-2 0-3 1-4 3 2-.5 3.5 0 4.5 1.5.8 1.5 2.3 2 2.8 4 .5-1 1.2-1.5 2-2 .8.5 1.5 1 2 2 .5-2 2-2.5 2.8-4 1-1.5 2.5-2 4.5-1.5-1-2-2-3-4-3-2 0-3.4-.4-4-2-.5 1-1 2-2 2z"/>', 1],
  flame: ['<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.2 1 2 2 2-.5-3 0-6 1-8z"/>', 1],
  leaf: ['<path d="M5 19C5 10 10 5 20 4c0 10-5 15-14 15zM5 19l9-9"/>', 0],
  lantern: ['<path d="M9 3h6M8 5h8a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM12 16v4M10 20h4"/>', 0],
} as const;

const iconHtml = (n: keyof typeof IC) => {
  const [d, f] = IC[n];
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="${f ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
};

const T: Record<string, ThemeDef> = {
  hanukkah: { bg: ['#1a2040', '#25336b', '#3b5bab'], glow: 'rgba(90,140,255,.45)', acc: '#4f8cff', ic: 'star6' },
  christmas: { bg: ['#0e1838', '#1b2e66', '#3a5aa8'], glow: 'rgba(120,160,255,.45)', acc: '#34c759', ic: 'tree' },
  kwanzaa: { bg: ['#3a2420', '#5c3b31', '#9d6c59'], glow: 'rgba(255,170,120,.4)', acc: '#34c759', ic: 'kinara' },
  nye: { bg: ['#09091d', '#15133a', '#2c1b60'], glow: 'rgba(150,80,255,.4)', acc: '#b66bff', ic: 'glass' },
  july4: { bg: ['#0a1230', '#13224f', '#3a1c4a'], glow: 'rgba(255,90,90,.3)', acc: '#ff5a5f', ic: 'burst' },
  love: { bg: ['#3a0f2a', '#7a1d4a', '#e0557f'], glow: 'rgba(255,140,170,.45)', acc: '#ff8fb1', ic: 'heart' },
  clover: { bg: ['#06231a', '#0d4a30', '#20904f'], glow: 'rgba(120,255,170,.32)', acc: '#5be38a', ic: 'clover' },
  easter: { bg: ['#5461c8', '#9c78d8', '#f2a5c9'], glow: 'rgba(255,255,255,.38)', acc: '#ffe27a', ic: 'egg' },
  petals: { bg: ['#4a1f3a', '#9a4a63', '#f0a08c'], glow: 'rgba(255,200,180,.42)', acc: '#ffb3a7', ic: 'flower' },
  juneteenth: { bg: ['#2a0c10', '#6a1a1e', '#c0772a'], glow: 'rgba(255,200,90,.38)', acc: '#ffc83d', ic: 'star' },
  stars: { bg: ['#0b1232', '#16275a', '#2b4088'], glow: 'rgba(120,160,255,.38)', acc: '#8fb2ff', ic: 'star' },
  halloween: { bg: ['#140a24', '#2d1240', '#7c3b12'], glow: 'rgba(255,140,30,.45)', acc: '#ff9a2e', ic: 'bat' },
  diwali: { bg: ['#140a3a', '#2b1466', '#7c2f7c'], glow: 'rgba(255,190,80,.42)', acc: '#ffc24a', ic: 'flame' },
  autumn: { bg: ['#2d1608', '#6a3410', '#c27b2a'], glow: 'rgba(255,190,100,.38)', acc: '#ffb04a', ic: 'leaf' },
  lunar: { bg: ['#3a0608', '#7a0f14', '#c6381d'], glow: 'rgba(255,200,90,.42)', acc: '#ffd24a', ic: 'lantern' },
};

interface ParticleSpec {
  rate: number;
  pre?: number;
}

interface SceneConfig {
  stars?: number;
  shoot?: number;
  fw?: 'nye' | 'july4' | 'lunar';
  snow?: ParticleSpec;
  heart?: ParticleSpec;
  clover?: ParticleSpec;
  petal?: ParticleSpec;
  leaf?: ParticleSpec;
  egg?: ParticleSpec;
  bat?: ParticleSpec;
  lantern?: ParticleSpec;
  confetti?: ParticleSpec;
  spark?: ParticleSpec;
}

const SP: Record<string, SceneConfig> = {
  hanukkah: { stars: 50, spark: { rate: 2.5 } },
  christmas: { stars: 26, snow: { rate: 15, pre: 48 } },
  kwanzaa: { spark: { rate: 4 } },
  nye: { stars: 40, fw: 'nye' },
  july4: { stars: 30, fw: 'july4' },
  love: { heart: { rate: 5, pre: 10 } },
  clover: { clover: { rate: 4, pre: 10 }, spark: { rate: 3 } },
  easter: { egg: { rate: 1.3, pre: 5 }, petal: { rate: 3, pre: 6 } },
  petals: { petal: { rate: 8, pre: 16 } },
  juneteenth: { confetti: { rate: 12, pre: 22 }, fw: 'lunar' },
  stars: { stars: 90, shoot: 1 },
  halloween: { stars: 18, bat: { rate: 0.8 } },
  diwali: { spark: { rate: 9 } },
  autumn: { leaf: { rate: 6, pre: 12 } },
  lunar: { lantern: { rate: 1.2, pre: 4 }, spark: { rate: 5 }, fw: 'lunar' },
};

const PAL: Record<'nye' | 'july4' | 'lunar', [string, string][]> = {
  nye: [
    ['#ffd36a', '#fff1b8'],
    ['#b26bff', '#e0c4ff'],
    ['#4cffb0', '#b8ffe0'],
    ['#ff6fb5', '#ffc0dd'],
    ['#ffffff', '#cfe0ff'],
  ],
  july4: [
    ['#ff4d5a', '#ffb3b8'],
    ['#ffffff', '#cfe0ff'],
    ['#4d8dff', '#b3d1ff'],
  ],
  lunar: [
    ['#ffd24a', '#fff0b0'],
    ['#ff5a3c', '#ffb09a'],
    ['#ffe9a0', '#ffffff'],
  ],
};

function formatTime12h(time24: string): string {
  const [hhStr, mmStr] = time24.split(':');
  const hh = Number(hhStr);
  const mm = Number(mmStr);
  if (Number.isNaN(hh) || Number.isNaN(mm)) return time24;
  const period = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${String(h12).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${period}`;
}

function formatDateObj(o: DateObj) {
  const dt = new Date(o.y, o.m, o.d);
  const dateLabel = `${WD[dt.getDay()].slice(0, 3)}, ${MN[o.m].slice(0, 3)} ${o.d}, ${o.y}`;
  const isoDate = `${o.y}-${String(o.m + 1).padStart(2, '0')}-${String(o.d).padStart(2, '0')}`;
  return { dateLabel, isoDate };
}

export function HolidayCalendar({ selectedSchedule, onScheduleChange }: HolidayCalendarProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const bgARef = useRef<HTMLDivElement>(null);
  const bgBRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ttlRef = useRef<HTMLHeadingElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const selRef = useRef<HTMLDivElement>(null);
  const bigRef = useRef<HTMLDivElement>(null);
  const dlRef = useRef<HTMLDivElement>(null);
  const ev2Ref = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);
  const curRef = useRef<HTMLDivElement>(null);
  const prvRef = useRef<HTMLButtonElement>(null);
  const nxtRef = useRef<HTMLButtonElement>(null);
  const tdyRef = useRef<HTMLButtonElement>(null);
  const rstRef = useRef<HTMLButtonElement>(null);

  const [pickedDate, setPickedDate] = useState<DateObj | null>(null);
  const [pickedTime, setPickedTime] = useState<string>('11:00 AM');
  const [customTime, setCustomTime] = useState<string>('11:00');
  const [timePickerOpen, setTimePickerOpen] = useState(false);

  const onScheduleChangeRef = useRef(onScheduleChange);
  const pickedTimeRef = useRef(pickedTime);

  useEffect(() => {
    onScheduleChangeRef.current = onScheduleChange;
  }, [onScheduleChange]);

  useEffect(() => {
    pickedTimeRef.current = pickedTime;
  }, [pickedTime]);

  useEffect(() => {
    const card = cardRef.current;
    const grid = gridRef.current;
    const selEl = selRef.current;
    const cv = canvasRef.current;
    const cur = curRef.current;
    const bgA = bgARef.current;
    const bgB = bgBRef.current;
    const ttl = ttlRef.current;
    const big = bigRef.current;
    const dl = dlRef.current;
    const ev2 = ev2Ref.current;
    const live = liveRef.current;
    const prv = prvRef.current;
    const nxt = nxtRef.current;
    const tdy = tdyRef.current;
    const rst = rstRef.current;

    if (
      !card || !grid || !selEl || !cv || !cur || !bgA || !bgB || !ttl || !big || !dl || !ev2 || !live || !prv || !nxt || !tdy || !rst
    ) {
      return undefined;
    }

    const ctx = cv.getContext('2d');
    if (!ctx) return undefined;

    const reduce = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const pick = <TItem,>(arr: readonly TItem[]): TItem => arr[(Math.random() * arr.length) | 0];
    const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

    const nowDate = new Date();
    const TODAY: DateObj = { y: nowDate.getFullYear(), m: nowDate.getMonth(), d: nowDate.getDate() };
    const S: { view: { y: number; m: number }; sel: DateObj; theme: string | null; layer: number } = {
      view: { y: TODAY.y, m: TODAY.m },
      sel: { ...TODAY },
      theme: null,
      layer: 0,
    };

    let auto = false;
    let autoId = 0;
    let alive = true;
    const timers: number[] = [];

    // Clear existing grid cells while keeping selEl
    Array.from(grid.querySelectorAll('.c')).forEach((el) => el.remove());

    const cells: HTMLButtonElement[] = [];
    for (let i = 0; i < 42; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'c x';
      b.tabIndex = -1;
      b.setAttribute('role', 'gridcell');
      b.innerHTML = '<span class="n"></span><i class="dot"></i>';
      b.dataset.i = String(i);
      grid.appendChild(b);
      cells.push(b);
    }

    const fmtRel = (n: number) => (n === 1 ? 'tomorrow' : `in ${n} days`);

    const placeSel = () => {
      const { y, m } = S.view;
      const s = S.sel;
      cells.forEach((c) => c.classList.remove('on'));
      if (s.y === y && s.m === m) {
        const i = dow(y, m, 1) + s.d - 1;
        selEl.style.transform = `translate(${(i % 7) * CW + (CW - 34) / 2}px,${Math.floor(i / 7) * RH + 2}px)`;
        selEl.style.opacity = '1';
        cells[i].classList.add('on');
        cells.forEach((c, k) => {
          c.tabIndex = k === i ? 0 : -1;
        });
      } else {
        selEl.style.opacity = '0';
        const f = dow(y, m, 1);
        cells.forEach((c, k) => {
          c.tabIndex = k === f ? 0 : -1;
        });
      }
    };

    const render = (dir: number) => {
      const { y, m } = S.view;
      const f = dow(y, m, 1);
      const n = dim(y, m);
      const map = hol(y);
      ttl.innerHTML = `<b>${MN[m]}</b><span>${y}</span>`;
      for (let i = 0; i < 42; i++) {
        const c = cells[i];
        const d = i - f + 1;
        const ok = d >= 1 && d <= n;
        c.classList.toggle('x', !ok);
        if (!ok) {
          c.className = 'c x';
          continue;
        }
        const e = map[key(y, m, d)];
        const we = i % 7 === 0 || i % 7 === 6;
        c.className =
          'c' +
          (we ? ' we' : '') +
          (e ? ' ev' : '') +
          (y === TODAY.y && m === TODAY.m && d === TODAY.d ? ' td' : '');
        const numSpan = c.firstElementChild as HTMLElement;
        const dotEl = c.lastElementChild as HTMLElement;
        numSpan.textContent = String(d);
        dotEl.style.background = e ? T[e.theme].acc : '';
        c.dataset.d = String(d);
        c.setAttribute(
          'aria-label',
          `${WD[i % 7]}, ${MN[m]} ${d}, ${y}${e ? ', ' + e.name : ''}`
        );
      }
      if (dir) {
        grid.classList.remove('in-l', 'in-r');
        void grid.offsetWidth;
        grid.classList.add(dir > 0 ? 'in-r' : 'in-l');
      }
      placeSel();
    };

    const footer = (anim: boolean) => {
      const s = S.sel;
      const h = holOf(s);
      const dt = new Date(s.y, s.m, s.d);
      big.textContent = String(s.d);
      dl.textContent = `${WD[dt.getDay()]}, ${MN[s.m]} ${s.y}`;
      let html = '';
      if (h) {
        html = `${iconHtml(T[h.theme].ic)}<b>${h.name}</b>`;
      } else {
        const nx = nextHoliday(s);
        html = nx ? `<b>${nx.h.name}</b><span class="rel">${fmtRel(nx.n)}</span>` : '';
      }
      ev2.innerHTML = html;
      live.textContent = `${WD[dt.getDay()]}, ${MN[s.m]} ${s.d}${h ? ', ' + h.name : ''}`;
      if (anim) {
        for (const el of [big, dl, ev2]) {
          el.classList.remove('sw');
          void el.offsetWidth;
          el.classList.add('sw');
        }
      }
    };

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);

    interface Particle {
      k: string;
      x: number;
      y: number;
      vx: number;
      vy: number;
      rot: number;
      vr: number;
      sz: number;
      c: string;
      ph: number;
      life: number;
      max: number;
      al: number;
      big?: boolean;
      st?: number;
      base?: number;
      dead?: boolean;
    }

    interface Rocket {
      x: number;
      y: number;
      vy: number;
      ty: number;
      dead?: boolean;
    }

    interface BurstDot {
      x: number;
      y: number;
      px: number;
      py: number;
      vx: number;
      vy: number;
      life: number;
      max: number;
      c: string;
      g: number;
      d: number;
    }

    interface Flash {
      x: number;
      y: number;
      t: number;
      c: string;
    }

    interface SceneState {
      id: string;
      a: number;
      tg: number;
      t: number;
      P: Particle[];
      stars: { x: number; y: number; r: number; ph: number; sp: number }[];
      rk: Rocket[];
      bu: BurstDot[];
      fl: Flash[];
      next: number;
      shoot: { x: number; y: number; t: number } | null;
      shootT: number;
      dead?: boolean;
    }

    const scenes: SceneState[] = [];
    const sparks: { x: number; y: number; vx: number; vy: number; life: number; max: number; sz: number }[] = [];
    let raf = 0;
    let last = 0;
    let visible = true;

    const HEARTC = ['#ff8fb1', '#ff5c8a', '#ffc2d4', '#ffffff', '#ff7aa2'];
    const CLOVC = ['#5be38a', '#2fbf6a', '#9bf0b4', '#ffd24a'];
    const PETC = ['#ffc1cf', '#ffd9c7', '#ff9fb5', '#ffe9e0', '#ffb3a7'];
    const LEAFC = ['#ff9a2e', '#e8531f', '#ffc83d', '#b5461a', '#f27d2a'];
    const EGGC = ['#ffd6e8', '#c9f0ff', '#fff3b0', '#d9c8ff', '#c8ffd9'];
    const CONF = ['#ff4d5a', '#ffd24a', '#34c759', '#fff', '#ff9a2e', '#2d2d2d'];

    const spawn = (s: SceneState, k: string, warm: boolean) => {
      const p: Particle = {
        k,
        x: rnd(0, W),
        y: warm ? rnd(0, H) : -12,
        vx: 0,
        vy: 0,
        rot: rnd(0, 6.28),
        vr: 0,
        sz: 6,
        c: '#fff',
        ph: rnd(0, 6.28),
        life: 0,
        max: 0,
        al: 1,
      };
      switch (k) {
        case 'snow': {
          const isBig = Math.random() < 0.14;
          p.sz = isBig ? rnd(4, 7) : rnd(0.9, 2.6);
          p.big = isBig;
          p.vy = rnd(18, 44);
          p.vx = rnd(-5, 5);
          p.vr = rnd(-1, 1);
          p.al = rnd(0.55, 1);
          break;
        }
        case 'heart':
          p.y = warm ? p.y : H + 14;
          p.vy = -rnd(24, 52);
          p.sz = rnd(5, 12);
          p.c = pick(HEARTC);
          p.al = rnd(0.45, 0.9);
          p.vr = rnd(-0.5, 0.5);
          break;
        case 'clover':
          p.vy = rnd(18, 36);
          p.vr = rnd(-1.2, 1.2);
          p.sz = rnd(8, 14);
          p.c = pick(CLOVC);
          p.al = rnd(0.6, 0.95);
          break;
        case 'petal':
          p.vy = rnd(20, 40);
          p.vx = rnd(-4, 10);
          p.vr = rnd(-1.5, 1.5);
          p.sz = rnd(4, 8);
          p.c = pick(PETC);
          p.al = rnd(0.6, 0.95);
          break;
        case 'leaf':
          p.vy = rnd(24, 48);
          p.vx = rnd(6, 24);
          p.vr = rnd(-2, 2);
          p.sz = rnd(5, 9);
          p.c = pick(LEAFC);
          p.al = rnd(0.75, 1);
          break;
        case 'egg':
          p.y = warm ? p.y : H + 16;
          p.vy = -rnd(14, 28);
          p.sz = rnd(7, 11);
          p.c = pick(EGGC);
          p.vr = rnd(-0.4, 0.4);
          p.al = 0.9;
          p.st = (Math.random() * 3) | 0;
          break;
        case 'bat': {
          const left = Math.random() < 0.5;
          p.x = left ? -16 : W + 16;
          p.y = rnd(40, 200);
          p.vx = (left ? 1 : -1) * rnd(50, 90);
          p.sz = rnd(7, 12);
          p.base = p.y;
          p.al = 0.95;
          break;
        }
        case 'lantern':
          p.y = warm ? p.y : H + 20;
          p.vy = -rnd(10, 22);
          p.sz = rnd(9, 17);
          p.c = Math.random() < 0.75 ? '#ff4b2b' : '#ffb43a';
          p.al = rnd(0.7, 1);
          break;
        case 'confetti':
          p.vy = rnd(30, 70);
          p.vx = rnd(-10, 10);
          p.vr = rnd(-6, 6);
          p.sz = rnd(3, 6);
          p.c = pick(CONF);
          break;
        case 'spark':
          p.y = rnd(0, H);
          p.vy = -rnd(4, 12);
          p.max = rnd(0.9, 2);
          p.sz = rnd(1.4, 3.2);
          p.c = pick(['#ffd98a', '#fff1c4', '#ffffff']);
          break;
      }
      s.P.push(p);
    };

    const mkScene = (id: string): SceneState => {
      const cfg = SP[id] || {};
      const s: SceneState = {
        id,
        a: reduce ? 1 : 0,
        tg: 1,
        t: 0,
        P: [],
        stars: [],
        rk: [],
        bu: [],
        fl: [],
        next: 0.35,
        shoot: null,
        shootT: rnd(1.5, 3.5),
      };
      for (let i = 0; i < (cfg.stars || 0); i++) {
        s.stars.push({ x: rnd(0, W), y: rnd(0, H * 0.78), r: rnd(0.5, 1.7), ph: rnd(0, 6.28), sp: rnd(1, 3) });
      }
      const specKeys = ['snow', 'heart', 'clover', 'petal', 'leaf', 'egg', 'bat', 'lantern', 'confetti', 'spark'] as const;
      for (const k of specKeys) {
        const spec = cfg[k];
        if (spec?.pre) {
          for (let i = 0; i < spec.pre; i++) spawn(s, k, true);
        }
      }
      return s;
    };

    const launch = (s: SceneState) => {
      s.rk.push({ x: rnd(W * 0.14, W * 0.86), y: H + 8, vy: -rnd(240, 330), ty: rnd(H * 0.1, H * 0.42) });
    };

    const burst = (s: SceneState, x: number, y: number) => {
      const fwKey = SP[s.id]?.fw;
      if (!fwKey) return;
      const c = pick(PAL[fwKey]);
      const type = pick(['peony', 'peony', 'ring', 'willow', 'dual'] as const);
      const n = type === 'ring' ? 60 : type === 'willow' ? 80 : 110;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + rnd(-0.04, 0.04);
        let sp = type === 'ring' ? 150 : type === 'willow' ? rnd(70, 170) : rnd(70, 185);
        if (type === 'dual' && i % 2) sp *= 0.55;
        s.bu.push({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0,
          max: type === 'willow' ? rnd(2, 2.7) : rnd(1.3, 2.1),
          c: type === 'willow' ? '#ffd98a' : i % 5 === 0 ? c[1] : c[0],
          g: type === 'willow' ? 46 : 80,
          d: type === 'willow' ? 1.25 : 1.55,
        });
      }
      s.fl.push({ x, y, t: 0, c: c[0] });
    };

    const heartShape = (g: CanvasRenderingContext2D, s: number) => {
      g.beginPath();
      g.moveTo(0, s * 0.9);
      g.bezierCurveTo(-s * 1.8, -s * 0.2, -s * 0.9, -s * 1.3, 0, -s * 0.35);
      g.bezierCurveTo(s * 0.9, -s * 1.3, s * 1.8, -s * 0.2, 0, s * 0.9);
      g.fill();
    };

    const flameShape = (g: CanvasRenderingContext2D, x: number, y: number, sz: number, t: number, ph: number) => {
      const fl = Math.sin(t * 9 + ph) * 0.6 + Math.sin(t * 15 + ph * 2) * 0.4;
      const gl = g.createRadialGradient(x, y - sz, 0, x, y - sz, sz * 6);
      gl.addColorStop(0, 'rgba(255,196,90,.55)');
      gl.addColorStop(1, 'rgba(255,160,40,0)');
      g.fillStyle = gl;
      g.fillRect(x - sz * 6, y - sz * 7, sz * 12, sz * 12);
      g.beginPath();
      g.moveTo(x, y + sz * 0.7);
      g.bezierCurveTo(x - sz * 0.95, y + sz * 0.1, x - sz * 0.55, y - sz * 0.9, x + fl * sz * 0.35, y - sz * 1.9);
      g.bezierCurveTo(x + sz * 0.55, y - sz * 0.9, x + sz * 0.95, y + sz * 0.1, x, y + sz * 0.7);
      const fg = g.createLinearGradient(x, y - sz * 1.9, x, y + sz * 0.7);
      fg.addColorStop(0, '#fff6c9');
      fg.addColorStop(0.45, '#ffc94a');
      fg.addColorStop(1, '#ff8a1f');
      g.fillStyle = fg;
      g.fill();
    };

    const drawMenorah = (g: CanvasRenderingContext2D, s: SceneState, a: number) => {
      const cx = W / 2;
      const yb = 276;
      const sp = 31;
      const gold = 'rgba(222,178,92,.85)';
      g.save();
      g.globalAlpha = a;
      g.strokeStyle = gold;
      g.lineWidth = 1.6;
      g.lineCap = 'round';
      for (let k = 1; k <= 4; k++) {
        g.beginPath();
        g.ellipse(cx, yb, k * sp, 10 + k * 6, 0, 0, Math.PI);
        g.stroke();
      }
      g.beginPath();
      g.moveTo(cx, yb + 34);
      g.lineTo(cx, yb + 46);
      g.moveTo(cx - 20, yb + 46);
      g.lineTo(cx + 20, yb + 46);
      g.stroke();
      const order = [4, 0, 1, 2, 3, 5, 6, 7, 8];
      for (let i = 0; i < 9; i++) {
        const x = cx + (i - 4) * sp;
        const h = i === 4 ? 56 : 46;
        const top = yb - h;
        const cg = g.createLinearGradient(x - 3.5, 0, x + 3.5, 0);
        cg.addColorStop(0, 'rgba(170,200,255,.55)');
        cg.addColorStop(0.5, 'rgba(230,240,255,.8)');
        cg.addColorStop(1, 'rgba(150,180,240,.5)');
        g.fillStyle = cg;
        g.beginPath();
        g.roundRect(x - 3.5, top, 7, h, 2);
        g.fill();
        g.strokeStyle = gold;
        g.beginPath();
        g.moveTo(x - 6, yb);
        g.lineTo(x + 6, yb);
        g.stroke();
        const lt = reduce ? 99 : s.t - (0.4 + order.indexOf(i) * 0.32);
        if (lt > 0) flameShape(g, x, top - 4, 3.6 * Math.min(1, lt * 3), s.t, i);
      }
      g.restore();
    };

    const drawKinara = (g: CanvasRenderingContext2D, s: SceneState, a: number) => {
      const cx = W / 2;
      const yb = 282;
      const sp = 38;
      const gold = 'rgba(214,170,90,.85)';
      g.save();
      g.globalAlpha = a;
      const cols = ['#e0453f', '#e0453f', '#e0453f', '#16100f', '#2fa84f', '#2fa84f', '#2fa84f'];
      const order = [3, 0, 6, 1, 5, 2, 4];
      g.strokeStyle = gold;
      g.lineWidth = 1.8;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(cx - 3 * sp - 10, yb + 5);
      g.lineTo(cx + 3 * sp + 10, yb + 5);
      g.moveTo(cx, yb + 5);
      g.lineTo(cx, yb + 44);
      g.moveTo(cx - 22, yb + 44);
      g.lineTo(cx + 22, yb + 44);
      g.stroke();
      for (let i = 0; i < 7; i++) {
        const x = cx + (i - 3) * sp;
        const top = yb - 48;
        g.fillStyle = cols[i];
        g.globalAlpha = a * 0.9;
        g.beginPath();
        g.roundRect(x - 4.5, top, 9, 50, 2);
        g.fill();
        if (i === 3) {
          g.strokeStyle = 'rgba(255,255,255,.22)';
          g.lineWidth = 1;
          g.stroke();
          g.strokeStyle = gold;
          g.lineWidth = 1.8;
        }
        g.globalAlpha = a;
        const lt = reduce ? 99 : s.t - (0.4 + order.indexOf(i) * 0.42);
        if (lt > 0) flameShape(g, x, top - 4, 4 * Math.min(1, lt * 3), s.t, i);
      }
      g.restore();
    };

    const drawDiyas = (g: CanvasRenderingContext2D, s: SceneState, a: number) => {
      g.save();
      g.globalAlpha = a;
      for (let i = 0; i < 5; i++) {
        const x = 42 + i * 64;
        const y = 302 + (i % 2 ? 4 : 0);
        const lt = reduce ? 99 : s.t - (0.3 + i * 0.35);
        const bg = g.createLinearGradient(0, y, 0, y + 14);
        bg.addColorStop(0, '#e8923a');
        bg.addColorStop(1, '#8a3f1c');
        g.fillStyle = bg;
        g.beginPath();
        g.moveTo(x - 18, y);
        g.quadraticCurveTo(x, y + 20, x + 18, y);
        g.quadraticCurveTo(x, y + 4, x - 18, y);
        g.fill();
        g.fillStyle = 'rgba(255,200,120,.5)';
        g.beginPath();
        g.ellipse(x, y, 18, 3, 0, 0, 6.283);
        g.fill();
        if (lt > 0) flameShape(g, x, y - 5, 4.2 * Math.min(1, lt * 3), s.t, i * 1.7);
      }
      g.restore();
    };

    const drawHalloween = (g: CanvasRenderingContext2D, s: SceneState, a: number) => {
      g.save();
      g.globalAlpha = a;
      const mg = g.createRadialGradient(272, 64, 6, 272, 64, 74);
      mg.addColorStop(0, 'rgba(255,220,150,.5)');
      mg.addColorStop(1, 'rgba(255,190,90,0)');
      g.fillStyle = mg;
      g.fillRect(190, 0, 150, 150);
      g.fillStyle = '#ffe7b0';
      g.globalAlpha = a * 0.85;
      g.beginPath();
      g.arc(272, 64, 19, 0, 6.283);
      g.fill();
      g.fillStyle = 'rgba(214,160,80,.35)';
      for (const [dx, dy, r] of [
        [-6, -4, 4],
        [5, 5, 3.4],
        [4, -8, 2.2],
      ] as const) {
        g.beginPath();
        g.arc(272 + dx, 64 + dy, r, 0, 6.283);
        g.fill();
      }
      g.globalAlpha = a * 0.62;
      const px = W / 2;
      const py = 292;
      const fl = 1 + Math.sin(s.t * 7) * 0.06 + Math.sin(s.t * 13) * 0.04;
      const pg = g.createRadialGradient(px, py, 6, px, py, 70);
      pg.addColorStop(0, '#ffa23a');
      pg.addColorStop(1, '#a84a10');
      g.fillStyle = pg;
      for (const [dx, rx] of [
        [-26, 34],
        [26, 34],
        [0, 38],
      ] as const) {
        g.beginPath();
        g.ellipse(px + dx, py, rx, 34, 0, 0, 6.283);
        g.fill();
      }
      g.fillStyle = '#4b6b1d';
      g.fillRect(px - 4, py - 42, 8, 11);
      g.globalAlpha = a * (0.75 * fl);
      g.fillStyle = '#ffe27a';
      g.beginPath();
      g.moveTo(px - 24, py - 8);
      g.lineTo(px - 10, py - 8);
      g.lineTo(px - 17, py - 22);
      g.fill();
      g.beginPath();
      g.moveTo(px + 24, py - 8);
      g.lineTo(px + 10, py - 8);
      g.lineTo(px + 17, py - 22);
      g.fill();
      g.beginPath();
      g.moveTo(px - 26, py + 8);
      for (let i = 0; i <= 6; i++) g.lineTo(px - 26 + i * 8.7, py + (i % 2 ? 24 : 12));
      g.lineTo(px + 26, py + 8);
      g.closePath();
      g.fill();
      g.restore();
    };

    const drawRainbow = (g: CanvasRenderingContext2D, a: number) => {
      g.save();
      g.globalAlpha = a * 0.22;
      g.lineWidth = 7;
      ['#ff4d4d', '#ff9a2e', '#ffd24a', '#5be38a', '#4d9dff', '#9a6bff'].forEach((c, i) => {
        g.strokeStyle = c;
        g.beginPath();
        g.arc(W / 2, 400, 235 - i * 7, Math.PI * 1.12, Math.PI * 1.88);
        g.stroke();
      });
      g.restore();
    };

    const twinkle = (g: CanvasRenderingContext2D, s: SceneState, a: number) => {
      for (const t of s.stars) {
        const v = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.t * t.sp + t.ph));
        g.globalAlpha = a * v;
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(t.x, t.y, t.r, 0, 6.283);
        g.fill();
      }
      g.globalAlpha = 1;
    };

    const drawP = (g: CanvasRenderingContext2D, p: Particle, a: number) => {
      g.save();
      g.translate(p.x, p.y);
      g.globalAlpha = a * p.al;
      switch (p.k) {
        case 'snow':
          if (p.big) {
            g.rotate(p.rot);
            g.strokeStyle = '#fff';
            g.lineWidth = 1;
            g.lineCap = 'round';
            g.beginPath();
            for (let i = 0; i < 3; i++) {
              const an = (i * Math.PI) / 3;
              g.moveTo(Math.cos(an) * p.sz, Math.sin(an) * p.sz);
              g.lineTo(-Math.cos(an) * p.sz, -Math.sin(an) * p.sz);
            }
            g.stroke();
          } else {
            g.fillStyle = '#fff';
            g.beginPath();
            g.arc(0, 0, p.sz, 0, 6.283);
            g.fill();
          }
          break;
        case 'heart':
          g.rotate(Math.sin(p.ph) * 0.3);
          g.fillStyle = p.c;
          heartShape(g, p.sz * 0.55);
          break;
        case 'clover':
          g.rotate(p.rot);
          g.fillStyle = p.c;
          for (let i = 0; i < 4; i++) {
            g.save();
            g.rotate((i * Math.PI) / 2);
            g.translate(0, -p.sz * 0.3);
            heartShape(g, p.sz * 0.4);
            g.restore();
          }
          g.strokeStyle = p.c;
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(p.sz * 0.4, p.sz * 1.1);
          g.stroke();
          break;
        case 'petal':
          g.rotate(p.rot);
          g.scale(1, 0.45 + 0.55 * Math.abs(Math.sin(p.ph)));
          g.fillStyle = p.c;
          g.beginPath();
          g.ellipse(0, 0, p.sz, p.sz * 0.55, 0, 0, 6.283);
          g.fill();
          break;
        case 'leaf':
          g.rotate(p.rot);
          g.scale(1, 0.5 + 0.5 * Math.abs(Math.cos(p.ph)));
          g.fillStyle = p.c;
          g.beginPath();
          g.moveTo(-p.sz, 0);
          g.quadraticCurveTo(0, -p.sz * 0.9, p.sz, 0);
          g.quadraticCurveTo(0, p.sz * 0.9, -p.sz, 0);
          g.fill();
          g.strokeStyle = 'rgba(0,0,0,.25)';
          g.lineWidth = 0.7;
          g.beginPath();
          g.moveTo(-p.sz, 0);
          g.lineTo(p.sz, 0);
          g.stroke();
          break;
        case 'egg':
          g.rotate(Math.sin(p.ph) * 0.25);
          g.fillStyle = p.c;
          g.beginPath();
          g.ellipse(0, 0, p.sz * 0.72, p.sz, 0, 0, 6.283);
          g.fill();
          g.strokeStyle = 'rgba(255,255,255,.75)';
          g.lineWidth = 1.2;
          g.beginPath();
          if (p.st === 0) {
            g.moveTo(-p.sz * 0.7, -p.sz * 0.1);
            for (let i = 0; i < 5; i++) {
              g.lineTo(-p.sz * 0.7 + (i + 1) * p.sz * 0.28, -p.sz * 0.1 + (i % 2 ? -p.sz * 0.22 : p.sz * 0.22));
            }
          } else if (p.st === 1) {
            g.moveTo(-p.sz * 0.7, p.sz * 0.25);
            g.lineTo(p.sz * 0.7, p.sz * 0.25);
            g.moveTo(-p.sz * 0.62, -p.sz * 0.3);
            g.lineTo(p.sz * 0.62, -p.sz * 0.3);
          } else {
            g.arc(0, 0, p.sz * 0.35, 0, 6.283);
          }
          g.stroke();
          break;
        case 'bat': {
          const fl = Math.sin(p.ph * 9) * 0.6 + 0.4;
          const d = Math.sign(p.vx) || 1;
          g.scale(d, 1);
          g.fillStyle = '#07030d';
          g.strokeStyle = 'rgba(255,150,60,.55)';
          g.lineWidth = 0.8;
          g.beginPath();
          g.moveTo(0, -p.sz * 0.25);
          g.quadraticCurveTo(p.sz * 0.6, -p.sz * (0.9 + fl), p.sz * 1.7, -p.sz * (0.4 + fl * 0.8));
          g.quadraticCurveTo(p.sz * 1.2, p.sz * 0.1, p.sz * 0.9, p.sz * 0.25);
          g.quadraticCurveTo(p.sz * 0.5, p.sz * 0.05, 0, p.sz * 0.5);
          g.quadraticCurveTo(-p.sz * 0.5, p.sz * 0.05, -p.sz * 0.9, p.sz * 0.25);
          g.quadraticCurveTo(-p.sz * 1.2, p.sz * 0.1, -p.sz * 1.7, -p.sz * (0.4 + fl * 0.8));
          g.quadraticCurveTo(-p.sz * 0.6, -p.sz * (0.9 + fl), 0, -p.sz * 0.25);
          g.fill();
          g.stroke();
          break;
        }
        case 'lantern': {
          const gl = g.createRadialGradient(0, 0, 0, 0, 0, p.sz * 3);
          gl.addColorStop(0, 'rgba(255,170,70,.55)');
          gl.addColorStop(1, 'rgba(255,120,40,0)');
          g.fillStyle = gl;
          g.fillRect(-p.sz * 3, -p.sz * 3, p.sz * 6, p.sz * 6);
          g.fillStyle = p.c;
          g.beginPath();
          g.roundRect(-p.sz * 0.6, -p.sz * 0.8, p.sz * 1.2, p.sz * 1.4, p.sz * 0.4);
          g.fill();
          g.fillStyle = '#ffd24a';
          g.fillRect(-p.sz * 0.3, -p.sz * 0.95, p.sz * 0.6, p.sz * 0.2);
          g.fillRect(-p.sz * 0.3, p.sz * 0.55, p.sz * 0.6, p.sz * 0.18);
          g.fillStyle = 'rgba(255,240,170,.5)';
          g.beginPath();
          g.ellipse(0, -p.sz * 0.1, p.sz * 0.22, p.sz * 0.5, 0, 0, 6.283);
          g.fill();
          break;
        }
        case 'confetti':
          g.rotate(p.rot);
          g.scale(1, Math.cos(p.ph * 3));
          g.fillStyle = p.c;
          g.fillRect(-p.sz, -p.sz * 0.5, p.sz * 2, p.sz);
          break;
        case 'spark': {
          const f = Math.sin(Math.PI * clamp(p.life / p.max, 0, 1));
          g.globalAlpha = a * f;
          g.fillStyle = p.c;
          g.beginPath();
          g.moveTo(0, -p.sz * 2);
          g.quadraticCurveTo(0, 0, p.sz * 2, 0);
          g.quadraticCurveTo(0, 0, 0, p.sz * 2);
          g.quadraticCurveTo(0, 0, -p.sz * 2, 0);
          g.quadraticCurveTo(0, 0, 0, -p.sz * 2);
          g.fill();
          break;
        }
      }
      g.restore();
    };

    const stepScene = (s: SceneState, dt: number) => {
      s.a += (s.tg - s.a) * Math.min(1, dt * 3.2);
      if (s.tg === 0 && s.a < 0.01) s.dead = true;
      s.t += dt;
      const cfg = SP[s.id] || {};
      if (s.tg) {
        const specKeys = ['snow', 'heart', 'clover', 'petal', 'leaf', 'egg', 'bat', 'lantern', 'confetti', 'spark'] as const;
        for (const k of specKeys) {
          const spec = cfg[k];
          if (spec && spec.rate && Math.random() < spec.rate * dt) spawn(s, k, false);
        }
      }
      for (const p of s.P) {
        p.life += dt;
        p.ph += dt * 2;
        p.x +=
          p.vx * dt +
          (p.k === 'snow' || p.k === 'petal' || p.k === 'heart' || p.k === 'egg' || p.k === 'lantern' || p.k === 'clover'
            ? Math.sin(p.ph * 0.8) * 8 * dt
            : 0);
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.k === 'bat' && p.base !== undefined) p.y = p.base + Math.sin(p.life * 2.2) * 16;
        if (p.k === 'spark' && p.life > p.max) p.dead = true;
        if (p.y > H + 24 || p.y < -30 || p.x < -30 || p.x > W + 30) p.dead = true;
      }
      s.P = s.P.filter((p) => !p.dead);
      if (cfg.fw && s.tg) {
        s.next -= dt;
        if (s.next <= 0) {
          launch(s);
          s.next = rnd(0.55, 1.2);
        }
      }
      for (const r of s.rk) {
        r.y += r.vy * dt;
        if (r.y <= r.ty) {
          r.dead = true;
          burst(s, r.x, r.y);
        }
      }
      s.rk = s.rk.filter((r) => !r.dead);
      for (const b of s.bu) {
        b.life += dt;
        b.px = b.x;
        b.py = b.y;
        b.vx *= Math.exp(-b.d * dt);
        b.vy = b.vy * Math.exp(-b.d * dt) + b.g * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
      }
      s.bu = s.bu.filter((b) => b.life < b.max);
      for (const f of s.fl) f.t += dt;
      s.fl = s.fl.filter((f) => f.t < 0.45);
      if (cfg.shoot && s.tg) {
        s.shootT -= dt;
        if (s.shootT <= 0) {
          s.shoot = { x: rnd(40, 200), y: rnd(10, 80), t: 0 };
          s.shootT = rnd(2.2, 4.5);
        }
      }
      if (s.shoot) {
        s.shoot.t += dt;
        if (s.shoot.t > 0.8) s.shoot = null;
      }
    };

    const drawScene = (g: CanvasRenderingContext2D, s: SceneState) => {
      const a = s.a;
      const id = s.id;
      if (id === 'clover') drawRainbow(g, a);
      if (SP[id]?.stars) twinkle(g, s, a);
      if (id === 'hanukkah') drawMenorah(g, s, a);
      else if (id === 'kwanzaa') drawKinara(g, s, a);
      else if (id === 'diwali') drawDiyas(g, s, a);
      else if (id === 'halloween') drawHalloween(g, s, a);
      for (const p of s.P) drawP(g, p, a);
      if (s.shoot) {
        const t = s.shoot.t / 0.8;
        const x = s.shoot.x + t * 130;
        const y = s.shoot.y + t * 60;
        const gr = g.createLinearGradient(x, y, x - 46, y - 21);
        gr.addColorStop(0, `rgba(255,255,255,${0.9 * (1 - t) * a})`);
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.strokeStyle = gr;
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - 46, y - 21);
        g.stroke();
      }
      if (SP[id]?.fw) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (const f of s.fl) {
          const k = 1 - f.t / 0.45;
          const gr = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, 90);
          gr.addColorStop(0, f.c);
          gr.addColorStop(1, 'rgba(0,0,0,0)');
          g.globalAlpha = 0.4 * k * a;
          g.fillStyle = gr;
          g.fillRect(f.x - 90, f.y - 90, 180, 180);
        }
        for (const r of s.rk) {
          const gr = g.createLinearGradient(r.x, r.y, r.x, r.y + 30);
          gr.addColorStop(0, 'rgba(255,235,170,.95)');
          gr.addColorStop(1, 'rgba(255,200,90,0)');
          g.globalAlpha = a;
          g.strokeStyle = gr;
          g.lineWidth = 1.5;
          g.beginPath();
          g.moveTo(r.x, r.y);
          g.lineTo(r.x, r.y + 30);
          g.stroke();
        }
        for (const b of s.bu) {
          const k = 1 - b.life / b.max;
          g.globalAlpha = a * Math.min(1, k * 1.6);
          g.strokeStyle = b.c;
          g.lineWidth = 1.9;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(b.x - b.vx * 0.03, b.y - b.vy * 0.03);
          g.lineTo(b.x, b.y);
          g.stroke();
          g.fillStyle = b.c;
          g.globalAlpha *= 0.6;
          g.beginPath();
          g.arc(b.x, b.y, 1.5 * k + 0.5, 0, 6.283);
          g.fill();
        }
        g.restore();
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (!alive) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (const s of scenes) {
        if (!reduce) stepScene(s, dt);
        else {
          s.a = s.tg ? 1 : 0;
          if (!s.tg) s.dead = true;
        }
      }
      for (let i = scenes.length - 1; i >= 0; i--) {
        if (scenes[i].dead) scenes.splice(i, 1);
      }
      for (const s of scenes) drawScene(ctx, s);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const p of sparks) {
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        const k = 1 - p.life / p.max;
        ctx.globalAlpha = Math.max(0, k);
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.sz * k + 0.3, 0, 6.283);
        ctx.fill();
      }
      ctx.restore();
      for (let i = sparks.length - 1; i >= 0; i--) {
        if (sparks[i].life >= sparks[i].max) sparks.splice(i, 1);
      }
      if ((scenes.length || sparks.length) && visible && !document.hidden && !reduce) {
        raf = requestAnimationFrame(frame);
      }
    };

    const kick = () => {
      if (!alive) return;
      if (reduce) {
        last = performance.now();
        frame(last);
        return;
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const poof = (x: number, y: number) => {
      for (let i = 0; i < 16; i++) {
        const a = rnd(0, 6.283);
        const v = rnd(20, 70);
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 10, life: 0, max: rnd(0.45, 0.9), sz: rnd(1.2, 2.6) });
      }
      kick();
    };

    const navFlare = (x: number, y: number) => {
      const s = scenes.find((q) => q.tg && SP[q.id]?.fw);
      if (s && !reduce) {
        burst(s, x, y + 8);
        burst(s, rnd(70, 270), rnd(40, 140));
        kick();
      }
    };

    const bgs = [bgA, bgB];
    const setTheme = (id: string | null, at: { x: number; y: number } | null) => {
      if (id === S.theme) {
        if (id && at && !reduce) poof(at.x, at.y);
        return;
      }
      S.theme = id;
      card.classList.toggle('dark', Boolean(id));
      if (id) {
        const t = T[id];
        S.layer ^= 1;
        const on = bgs[S.layer];
        const off = bgs[S.layer ^ 1];
        on.style.background = `radial-gradient(130% 55% at 50% 108%,${t.glow},transparent 70%),linear-gradient(180deg,${t.bg[0]} 0%,${t.bg[1]} 58%,${t.bg[2]} 100%)`;
        on.style.opacity = '1';
        off.style.opacity = '0';
        card.style.setProperty('--acc', t.acc);
      } else {
        bgs[0].style.opacity = '0';
        bgs[1].style.opacity = '0';
      }
      scenes.forEach((sc) => {
        sc.tg = 0;
      });
      if (id) scenes.push(mkScene(id));
      if (at && id && !reduce) poof(at.x, at.y);
      kick();
    };

    const cellCenter = (o: DateObj) => {
      const i = dow(o.y, o.m, 1) + o.d - 1;
      return { x: GX + (i % 7) * CW + CW / 2, y: GY + Math.floor(i / 7) * RH + 19 };
    };

    const relPos = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      const c = card.getBoundingClientRect();
      const k = c.width / card.offsetWidth || 1;
      return { x: (r.left + r.width / 2 - c.left) / k, y: (r.top + r.height / 2 - c.top) / k };
    };

    let lastKey = -1;
    const select = (o: DateObj, opts: { force?: boolean; view?: boolean; userPick?: boolean } = {}) => {
      const k = key(o.y, o.m, o.d);
      if (k === lastKey && !opts.force && !opts.userPick) return;
      lastKey = k;
      S.sel = { y: o.y, m: o.m, d: o.d };
      if (opts.view || S.view.y !== o.y || S.view.m !== o.m) {
        const dir = o.y * 12 + o.m - (S.view.y * 12 + S.view.m);
        S.view = { y: o.y, m: o.m };
        render(Math.sign(dir) || 0);
      } else {
        placeSel();
      }
      const h = holOf(o);
      footer(true);
      setTheme(h ? h.theme : null, h ? cellCenter(o) : null);

      if (opts.userPick) {
        const formatted = formatDateObj(o);
        setPickedDate(o);
        setTimePickerOpen(true);
        onScheduleChangeRef.current({
          ...formatted,
          time: pickedTimeRef.current,
        });
      }
    };

    const setView = (y: number, m: number, dir: number) => {
      S.view = { y, m };
      render(dir || 0);
      if (S.theme) {
        const p = dir > 0 ? nxt : prv;
        const r = relPos(p);
        navFlare(r.x, r.y);
      }
    };

    const shift = (dm: number) => {
      let m = S.view.m + dm;
      let y = S.view.y;
      while (m < 0) {
        m += 12;
        y--;
      }
      while (m > 11) {
        m -= 12;
        y++;
      }
      setView(y, m, dm);
    };

    const goToday = () => {
      lastKey = -1;
      S.view = { y: TODAY.y, m: TODAY.m };
      render(0);
      select(TODAY, { force: true, view: true });
    };

    const stopAuto = () => {
      if (!auto) return;
      auto = false;
      autoId++;
      cur.classList.remove('show');
    };

    const onPointerOver = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const c = target?.closest?.('.c') as HTMLButtonElement | null;
      if (!c || c.classList.contains('x') || e.pointerType === 'touch') return;
      select({ y: S.view.y, m: S.view.m, d: Number(c.dataset.d) });
    };

    const onPointerDown = (e: PointerEvent) => {
      stopAuto();
      const target = e.target as HTMLElement | null;
      const c = target?.closest?.('.c') as HTMLButtonElement | null;
      if (!c || c.classList.contains('x')) return;
      select({ y: S.view.y, m: S.view.m, d: Number(c.dataset.d) }, { force: true, userPick: true });
    };

    const onClick = (e: MouseEvent) => {
      if (e.detail !== 0) return; // keyboard activation only
      const target = e.target as HTMLElement | null;
      const c = target?.closest?.('.c') as HTMLButtonElement | null;
      if (c && !c.classList.contains('x')) {
        select({ y: S.view.y, m: S.view.m, d: Number(c.dataset.d) }, { force: true, userPick: true });
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      stopAuto();
      const s = S.sel;
      let n: DateObj | null = null;
      const step = (days: number) => addDays(s, days);
      if (e.key === 'ArrowRight') n = step(1);
      else if (e.key === 'ArrowLeft') n = step(-1);
      else if (e.key === 'ArrowDown') n = step(7);
      else if (e.key === 'ArrowUp') n = step(-7);
      else if (e.key === 'Home') n = { ...s, d: 1 };
      else if (e.key === 'End') n = { ...s, d: dim(s.y, s.m) };
      else if (e.key === 'PageDown' || e.key === 'PageUp') {
        const t = new Date(s.y, s.m + (e.key === 'PageDown' ? 1 : -1), 1);
        n = { y: t.getFullYear(), m: t.getMonth(), d: Math.min(s.d, dim(t.getFullYear(), t.getMonth())) };
      }
      if (!n) return;
      e.preventDefault();
      select(n, { view: true });
      requestAnimationFrame(() => {
        if (!n) return;
        const i = dow(n.y, n.m, 1) + n.d - 1;
        cells[i]?.focus();
      });
    };

    const onPrv = () => {
      stopAuto();
      shift(-1);
    };
    const onNxt = () => {
      stopAuto();
      shift(1);
    };
    const onTdy = () => {
      stopAuto();
      goToday();
    };

    const onMouseEnter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') stopAuto();
    };

    const sl = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timers.push(id);
      });

    const showcase = () => {
      const seen = new Set<string>();
      const out: (DateObj & { theme: string })[] = [];
      for (let i = 0; i < 400 && out.length < 8; i++) {
        const t = addDays(TODAY, i);
        const h = holOf(t);
        if (h && !seen.has(h.theme)) {
          seen.add(h.theme);
          out.push({ ...t, theme: h.theme });
        }
      }
      return out;
    };

    const plainDay = (ev: DateObj) => {
      for (const off of [3, -3, 5, -5, 2, -2, 7, -7]) {
        const d = ev.d + off;
        if (d >= 1 && d <= dim(ev.y, ev.m) && !hol(ev.y)[key(ev.y, ev.m, d)]) return d;
      }
      return null;
    };

    const moveCur = (x: number, y: number) => {
      cur.style.transform = `translate(${x - 4}px,${y - 3}px)`;
    };
    const pressCur = async () => {
      cur.classList.add('press');
      await sl(140);
      cur.classList.remove('press');
    };

    const runAuto = async (id: number) => {
      const isAlive = () => alive && auto && id === autoId;
      moveCur(250, 30);
      cur.classList.add('show');
      await sl(1200);
      if (!isAlive()) return;
      while (isAlive()) {
        for (const ev of showcase()) {
          if (!isAlive()) return;
          if (S.view.y !== ev.y || S.view.m !== ev.m) {
            const fwd = ev.y * 12 + ev.m > S.view.y * 12 + S.view.m;
            const p = relPos(fwd ? nxt : prv);
            moveCur(p.x, p.y);
            await sl(800);
            if (!isAlive()) return;
            await pressCur();
            setView(ev.y, ev.m, fwd ? 1 : -1);
            await sl(700);
            if (!isAlive()) return;
          }
          const pd = plainDay(ev);
          if (pd) {
            const c = cellCenter({ ...ev, d: pd });
            moveCur(c.x + 6, c.y + 6);
            await sl(760);
            if (!isAlive()) return;
            select({ y: ev.y, m: ev.m, d: pd });
            await sl(900);
            if (!isAlive()) return;
          }
          const c = cellCenter(ev);
          moveCur(c.x + 6, c.y + 6);
          await sl(760);
          if (!isAlive()) return;
          select(ev);
          await sl(ev.theme === 'nye' || ev.theme === 'july4' || ev.theme === 'lunar' ? 5200 : 4200);
        }
        if (!isAlive()) return;
        goToday();
        await sl(1800);
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) kick();
      },
      { threshold: 0.05 }
    );
    io.observe(card);

    const onVisibility = () => {
      if (!document.hidden) kick();
    };

    grid.addEventListener('pointerover', onPointerOver);
    grid.addEventListener('pointerdown', onPointerDown);
    grid.addEventListener('click', onClick);
    grid.addEventListener('keydown', onKeyDown);
    prv.addEventListener('click', onPrv);
    nxt.addEventListener('click', onNxt);
    tdy.addEventListener('click', onTdy);
    rst.addEventListener('click', onTdy);
    card.addEventListener('pointerenter', onMouseEnter);
    card.addEventListener('pointerdown', stopAuto, true);
    card.addEventListener('touchstart', stopAuto, { passive: true, capture: true });
    card.addEventListener('keydown', stopAuto, true);
    document.addEventListener('visibilitychange', onVisibility);

    render(0);
    footer(false);
    select(TODAY, { force: true });
    if (auto) runAuto(++autoId);

    return () => {
      alive = false;
      auto = false;
      autoId++;
      cancelAnimationFrame(raf);
      timers.forEach((id) => window.clearTimeout(id));
      io.disconnect();
      grid.removeEventListener('pointerover', onPointerOver);
      grid.removeEventListener('pointerdown', onPointerDown);
      grid.removeEventListener('click', onClick);
      grid.removeEventListener('keydown', onKeyDown);
      prv.removeEventListener('click', onPrv);
      nxt.removeEventListener('click', onNxt);
      tdy.removeEventListener('click', onTdy);
      rst.removeEventListener('click', onTdy);
      card.removeEventListener('pointerenter', onMouseEnter);
      card.removeEventListener('pointerdown', stopAuto, true);
      card.removeEventListener('touchstart', stopAuto, true);
      card.removeEventListener('keydown', stopAuto, true);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const handleSelectTime = (timeLabel: string) => {
    setPickedTime(timeLabel);
    if (pickedDate) {
      const formatted = formatDateObj(pickedDate);
      onScheduleChange({
        ...formatted,
        time: timeLabel,
      });
    }
  };

  const handleCustomTimeChange = (val: string) => {
    setCustomTime(val);
    if (!val) return;
    const formattedTime = formatTime12h(val);
    setPickedTime(formattedTime);
    if (pickedDate) {
      const formatted = formatDateObj(pickedDate);
      onScheduleChange({
        ...formatted,
        time: formattedTime,
      });
    }
  };

  const handleClearSchedule = () => {
    setTimePickerOpen(false);
    setPickedDate(null);
    onScheduleChange(null);
  };

  return (
    <div className="hc-wrap gsap-reveal">
      <div ref={cardRef} id="hc" role="application" aria-label="Schedule calendar">
        <div ref={bgARef} className="bg" id="bgA" />
        <div ref={bgBRef} className="bg" id="bgB" />
        <canvas ref={canvasRef} id="fx" />
        <div className="hd">
          <h2 ref={ttlRef} id="ttl">
            <b>December</b>
            <span>2026</span>
          </h2>
          <div className="ctl">
            <button ref={tdyRef} type="button" className="today" id="tdy">
              Today
            </button>
            <button ref={prvRef} type="button" id="prv" aria-label="Previous month">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m15 5-7 7 7 7" />
              </svg>
            </button>
            <button ref={nxtRef} type="button" id="nxt" aria-label="Next month">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 5 7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
        <div className="wk" aria-hidden="true">
          <span>S</span>
          <span>M</span>
          <span>T</span>
          <span>W</span>
          <span>T</span>
          <span>F</span>
          <span>S</span>
        </div>
        <div ref={gridRef} className="grid" id="grid" role="grid">
          <div ref={selRef} className="sel" id="sel" />
        </div>
        <div className="foot">
          <div ref={bigRef} className="big" id="big">
            1
          </div>
          <div className="meta">
            <div ref={dlRef} className="dl" id="dl" />
            <div ref={ev2Ref} className="ev2" id="ev2" />
          </div>
          <button ref={rstRef} type="button" id="rst" aria-label="Back to today">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>
        </div>
        <div ref={curRef} id="cur" aria-hidden="true" style={{ display: 'none' }}>
          <svg width="20" height="22" viewBox="0 0 20 22">
            <path
              d="M2.5 1.5v15.2l4-3.5 2.7 6.2 3-1.3-2.7-6 5.5-.3z"
              fill="#111"
              stroke="#fff"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div ref={liveRef} className="sr" id="live" aria-live="polite" />
      </div>

      {/* Time Picker Drawer — appears when user clicks a date */}
      {timePickerOpen && pickedDate && (
        <div className="mt-3 w-[340px] max-w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[var(--text-primary)]">
              <Clock className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Pick a Time · {formatDateObj(pickedDate).dateLabel}</span>
            </div>
            <button
              type="button"
              onClick={handleClearSchedule}
              aria-label="Clear selected date and time"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {TIME_PRESETS.map((slot) => {
              const active = selectedSchedule?.time === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => handleSelectTime(slot)}
                  aria-pressed={active}
                  className={`rounded-lg border px-2 py-1.5 font-mono text-[11px] transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)] font-semibold text-white'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
            <label
              htmlFor="hc-custom-time"
              className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]"
            >
              Custom time
            </label>
            <input
              id="hc-custom-time"
              type="time"
              value={customTime}
              onChange={(e) => handleCustomTimeChange(e.target.value)}
              className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-primary)] px-2.5 py-1 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}
