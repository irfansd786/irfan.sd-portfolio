import { useEffect, useRef, useState } from 'react';

interface VenomButtonStageProps {
  title: string;
  buttonLabel: string;
  onEnter: () => void;
}

const OPTS = {
  strands: 7,
  sense: 290,
  reach: 140,
  release: 215,
  cursor: 'glove' as 'glove' | 'native',
  autoplay: true,
};

const GLOVE =
  'M9 14V3.6a2.5 2.5 0 0 1 5 0V12.2a2.2 2.2 0 0 1 4.4 0.4a2.2 2.2 0 0 1 4.4 0.8a2.2 2.2 0 0 1 4.2 1.6V22c0 4-2.6 7-6 7H14.6c-3 0-5.4-1.8-6.6-4.4L4.1 18.6a2.3 2.3 0 0 1 3.6-2.8L9 17.4Z';
const GLOVE_LINES = 'M18.4 12.6V17.2M22.8 13.4V17.6M14 12.2V16.6';
const CUFF =
  'M12.6 28.6h12.2a1.6 1.6 0 0 1 1.6 1.6v3.4a1.6 1.6 0 0 1-1.6 1.6H12.6a1.6 1.6 0 0 1-1.6-1.6v-3.4a1.6 1.6 0 0 1 1.6-1.6Z';
const CUFF_LINES = 'M15.4 29.2v5.4M18.7 29.2v5.4M22 29.2v5.4';
const HOT_X = 11.5;
const HOT_Y = 1;

const GRIPS: readonly [number, number][] = [
  [11.5, 3.6],
  [16.2, 13.2],
  [20.6, 14],
  [24.9, 15.8],
  [5.6, 18],
  [11.5, 10],
  [18.5, 22],
  [18.7, 31.6],
];
const BANDS: readonly [number, number][] = [
  [0, 5.6],
  [0, 4.6],
  [0, 4.6],
  [0, 4.4],
  [Math.PI / 4, 4.8],
  [0, 5.6],
  [0.08, 11],
  [0, 15],
];
const NATIVE_GRIPS: readonly [number, number][] = [
  [0, 0],
  [5, 7],
  [-4, 6],
  [8, 13],
  [-2, 12],
  [3, 3],
  [6, 18],
  [0, 16],
];
const NATIVE_BANDS: readonly [number, number][] = GRIPS.map(() => [0, 0]);

const MS = 7;
const NP = 12;
const MSPK = 8;
const MDROP = 6;

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform vec4 uPill;
uniform vec4 uPts[${MS * NP}];
uniform float uCount;
uniform vec4 uSpk[${MSPK}];
uniform vec4 uSpkR[${MSPK}];
uniform vec4 uDrop[${MDROP}];
uniform vec4 uMound;
uniform vec2 uMoundR;
uniform float uLean;

vec2 smin(vec2 a, vec2 b, float k){
  float h = clamp(0.5 + 0.5 * (b.x - a.x) / k, 0.0, 1.0);
  return vec2(mix(b.x, a.x, h) - k * h * (1.0 - h), mix(b.y, a.y, h));
}
float cone(vec2 p, vec2 a, vec2 b, float ra, float rb, out float r){
  vec2 pb = b - a;
  p -= a;
  float h = dot(pb, pb);
  float t = clamp(dot(p, pb) / (h + 1e-4), 0.0, 1.0);
  r = mix(ra, rb, t);
  float bb = ra - rb;
  if (h <= bb * bb + 1e-3) {
    return ra > rb ? length(p) - ra : length(p - pb) - rb;
  }
  vec2 q = vec2(dot(p, vec2(pb.y, -pb.x)), dot(p, pb)) / h;
  q.x = abs(q.x);
  vec2 c = vec2(sqrt(h - bb * bb), bb);
  float k = c.x * q.y - c.y * q.x;
  float m = dot(c, q);
  float n = dot(q, q);
  if (k < 0.0) return sqrt(h * n) - ra;
  if (k > c.x) return sqrt(h * (n + 1.0 - 2.0 * q.y)) - rb;
  return m - ra;
}
vec2 field(vec2 p){
  float rr = uPill.w * 0.5;
  vec2 c = vec2(uPill.x + uPill.z * 0.5, uPill.y + rr);
  float a = max(0.0, uPill.z * 0.5 - rr);
  vec2 q = p - c;
  vec2 body = vec2(length(q - vec2(clamp(q.x, -a, a), 0.0)) - rr, rr);
  float r;
  if (uMoundR.x > 0.01) {
    float dm = cone(p, uMound.xy, uMound.zw, uMoundR.x, uMoundR.y, r);
    body = smin(body, vec2(dm, rr), 14.0);
  }
  vec2 st = vec2(1e5, 2.0);
  for (int s = 0; s < ${MS}; s++) {
    if (float(s) >= uCount) break;
    vec2 one = vec2(1e5, 2.0);
    for (int i = 0; i < ${NP - 1}; i++) {
      vec4 A = uPts[s * ${NP} + i];
      vec4 B = uPts[s * ${NP} + i + 1];
      float d = cone(p, A.xy, B.xy, A.z, B.z, r);
      if (d < one.x) one = vec2(d, r + 0.3);
    }
    st = smin(st, one, 3.5);
  }
  for (int k = 0; k < ${MSPK}; k++) {
    if (uSpkR[k].y < 0.5) continue;
    float d = cone(p, uSpk[k].xy, uSpk[k].zw, uSpkR[k].x, 0.35, r);
    st = smin(st, vec2(d, r + 1.0), 3.0);
  }
  for (int k = 0; k < ${MDROP}; k++) {
    if (uDrop[k].w < 0.5) continue;
    st = smin(st, vec2(length(p - uDrop[k].xy) - uDrop[k].z, uDrop[k].z), 5.0);
  }
  vec2 res = smin(body, st, 11.0);
  res.y = max(res.y, body.y * clamp(-body.x / 6.0, 0.0, 1.0));
  return res;
}
float dist(vec2 p){ return field(p).x; }

float env(vec3 R){
  R.x += uLean * 0.18;
  float up = -R.y;
  float e = 0.015;
  e += smoothstep(0.3, 0.5, up) * smoothstep(0.75, 0.55, up) * smoothstep(0.8, 0.5, abs(R.x)) * 2.6;
  e += smoothstep(0.8, 0.95, up) * 0.6;
  e += smoothstep(-0.5, -0.7, R.x) * smoothstep(0.5, 0.25, abs(R.y)) * 1.1;
  e += smoothstep(0.6, 0.85, R.x) * smoothstep(0.6, 0.2, abs(R.y)) * 0.5;
  e += smoothstep(0.25, 0.7, R.y) * 1.25;
  return e;
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec2 f = field(p);
  float d = f.x;
  float aa = clamp(0.5 - d * uDpr, 0.0, 1.0);

  float sh = 0.0;
  if (aa < 1.0) {
    float ds = dist(p - vec2(2.0, 9.0));
    sh = (1.0 - smoothstep(-4.0, 16.0, ds)) * 0.2;
  }

  vec3 col = vec3(0.0);
  if (aa > 0.0) {
    float B = max(f.y, 0.8);
    float s = clamp(-d, 0.0, B);
    float z = sqrt(max(1e-3, s * (2.0 * B - s)));
    float slope = min((B - s) / z, 6.0);
    float e = 0.5;
    vec2 g = vec2(dist(p + vec2(e, 0.0)) - d, dist(p + vec2(0.0, e)) - d);
    g = length(g) > 1e-6 ? normalize(g) : vec2(0.0);
    vec3 n = normalize(vec3(g * slope, 1.0));
    vec3 R = reflect(vec3(0.0, 0.0, -1.0), n);
    float fres = 0.05 + 0.95 * pow(1.0 - max(n.z, 0.0), 3.0);
    col = vec3(0.008, 0.008, 0.01) + min(env(R) * fres, 1.0) * vec3(0.93, 0.94, 0.97);
    col += pow(max(dot(R, normalize(vec3(-0.35, -0.75, 0.56))), 0.0), 70.0) * 1.2;
    col += pow(max(dot(R, normalize(vec3(0.55, -0.35, 0.76))), 0.0), 140.0) * 0.55;
  }
  float alpha = aa + (1.0 - aa) * sh;
  gl_FragColor = vec4(col * aa, alpha);
}`;

interface StrandState {
  x: Float32Array;
  y: Float32Array;
  px: Float32Array;
  py: Float32Array;
  spread: number;
  s: number;
  slack: number;
  width: number;
  grip: readonly [number, number];
  band: readonly [number, number];
  gi: number;
  reachK: number;
  ex: number;
  ey: number;
  follow: number;
  seg: number;
  phase: number;
  hair: boolean;
}

interface SpikeState {
  s: number;
  tilt: number;
  len: number;
  age: number;
  life: number;
}

interface DropState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  age: number;
}

const GHOST: readonly [number, number, number][] = [
  [0.5, 0.8, 1.1],
  [0.36, 0.74, 1.0],
  [0.6, 0.82, 0.9],
  [0.8, 0.64, 0.55],
  [0.98, 0.97, 1.4],
  [0.86, 0.28, 1.1],
  [0.7, 0.18, 1.0],
  [0.5, 0.12, 1.0],
  [0.3, 0.2, 0.55],
  [0.03, 0.04, 1.4],
  [0.16, 0.58, 1.1],
  [0.32, 0.86, 1.0],
];

export function VenomButtonStage({ title, buttonLabel, onEnter }: VenomButtonStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const glcRef = useRef<HTMLCanvasElement>(null);
  const fxcRef = useRef<HTMLCanvasElement>(null);
  const hcRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const btn = btnRef.current;
    const glc = glcRef.current;
    const fxc = fxcRef.current;
    const hc = hcRef.current;
    if (!stage || !btn || !glc || !fxc || !hc) return;

    const fx = fxc.getContext('2d');
    const hx = hc.getContext('2d');
    if (!fx || !hx) {
      setFallback(true);
      return;
    }

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const glove = OPTS.cursor === 'glove' && !reduced;
    const { strands, sense, reach, release } = OPTS;

    const gl = glc.getContext('webgl', {
      premultipliedAlpha: true,
      antialias: false,
      alpha: true,
    });

    let prog: WebGLProgram | null = null;
    if (gl) {
      const compile = (type: number, src: string) => {
        const s = gl.createShader(type);
        if (!s) return null;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      const p = gl.createProgram();
      const vs = compile(gl.VERTEX_SHADER, VERT);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG);
      if (p && vs && fs) {
        gl.attachShader(p, vs);
        gl.attachShader(p, fs);
        gl.linkProgram(p);
        if (gl.getProgramParameter(p, gl.LINK_STATUS)) {
          prog = p;
        }
      }
    }

    if (!gl || !prog) {
      setFallback(true);
      return;
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    glc.addEventListener('webglcontextlost', onContextLost);

    gl.useProgram(prog);
    const uniformNames = [
      'uRes',
      'uDpr',
      'uPill',
      'uPts',
      'uCount',
      'uSpk',
      'uSpkR',
      'uDrop',
      'uMound',
      'uMoundR',
      'uLean',
    ] as const;
    const U: Record<(typeof uniformNames)[number], WebGLUniformLocation | null> = {
      uRes: null,
      uDpr: null,
      uPill: null,
      uPts: null,
      uCount: null,
      uSpk: null,
      uSpkR: null,
      uDrop: null,
      uMound: null,
      uMoundR: null,
      uLean: null,
    };
    for (const n of uniformNames) {
      U[n] = gl.getUniformLocation(prog, n);
    }

    const quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    const aLoc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(aLoc);
    gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);

    const quadData = new Float32Array(8);
    const pts = new Float32Array(MS * NP * 4);
    const spk = new Float32Array(MSPK * 4);
    const spkR = new Float32Array(MSPK * 4);
    const drp = new Float32Array(MDROP * 4);

    let w = 0;
    let h = 0;
    let dpr = 1;

    const gloveP = new Path2D(GLOVE);
    const gloveL = new Path2D(GLOVE_LINES);
    const cuffP = new Path2D(CUFF);
    const cuffL = new Path2D(CUFF_LINES);
    const handClip = new Path2D();
    handClip.addPath(gloveP);
    handClip.addPath(cuffP);

    const pill = { x: 0, y: 0, w: 0, h: 0, r: 0, ls: 0, P: 1 };
    const measure = () => {
      const a = stage.getBoundingClientRect();
      const b = btn.getBoundingClientRect();
      const k = stage.offsetWidth ? a.width / stage.offsetWidth : 1;
      pill.x = (b.left - a.left) / k;
      pill.y = (b.top - a.top) / k;
      pill.w = b.width / k;
      pill.h = b.height / k;
      pill.r = pill.h / 2;
      pill.ls = Math.max(0, pill.w - pill.h);
      pill.P = 2 * pill.ls + 2 * Math.PI * pill.r || 1;
    };

    const at = (sVal: number) => {
      const { x, y, w: W, h: H, r, ls, P } = pill;
      let s = ((sVal % P) + P) % P;
      if (s < ls) return { x: x + r + s, y, nx: 0, ny: -1 };
      s -= ls;
      if (s < Math.PI * r) {
        const a = -Math.PI / 2 + s / r;
        return {
          x: x + W - r + Math.cos(a) * r,
          y: y + r + Math.sin(a) * r,
          nx: Math.cos(a),
          ny: Math.sin(a),
        };
      }
      s -= Math.PI * r;
      if (s < ls) return { x: x + W - r - s, y: y + H, nx: 0, ny: 1 };
      s -= ls;
      const a = Math.PI / 2 + s / r;
      return {
        x: x + r + Math.cos(a) * r,
        y: y + r + Math.sin(a) * r,
        nx: Math.cos(a),
        ny: Math.sin(a),
      };
    };

    const nearest = (qx: number, qy: number) => {
      const { x, w: W, r, ls } = pill;
      const cy = pill.y + r;
      const cx = Math.max(x + r, Math.min(x + W - r, qx));
      const distVal = Math.hypot(qx - cx, qy - cy) - r;
      let s: number;
      if (qx > x + W - r) {
        s = ls + (Math.atan2(qy - cy, qx - cx) + Math.PI / 2) * r;
      } else if (qx < x + r) {
        let a = Math.atan2(qy - cy, qx - cx);
        if (a < -Math.PI / 2) a += Math.PI * 2;
        s = 2 * ls + Math.PI * r + (a - Math.PI / 2) * r;
      } else {
        s = qy < cy ? qx - (x + r) : ls + Math.PI * r + (x + W - r - qx);
      }
      return { s, dist: distVal };
    };

    const loopDiff = (a: number, b: number) => {
      const P = pill.P;
      let d = (b - a) % P;
      if (d > P / 2) d -= P;
      if (d < -P / 2) d += P;
      return d;
    };

    const fit = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = stage.offsetWidth;
      h = stage.offsetHeight;
      for (const c of [glc, fxc, hc]) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      gl.viewport(0, 0, glc.width, glc.height);
      measure();
    };

    const touchOnly = matchMedia('(hover: none) and (pointer: coarse)').matches;
    const LINGER = 1700;
    const FINGER_LIFT = 52;
    const ptr = { x: -999, y: -999, inside: false, touch: false, down: false, upAt: 0, last: 0 };
    let touched = false;

    const place = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      const k = stage.offsetWidth ? r.width / stage.offsetWidth : 1;
      ptr.x = (e.clientX - r.left) / k;
      ptr.y = (e.clientY - r.top) / k;
      ptr.inside = ptr.x >= 0 && ptr.y >= 0 && ptr.x <= w && ptr.y <= h;
      if (ptr.inside) {
        touched = true;
        ptr.last = performance.now();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        if (!ptr.down || !e.isPrimary) return;
        ptr.touch = true;
      } else {
        ptr.touch = false;
      }
      place(e);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch' || !e.isPrimary) return;
      ptr.touch = true;
      ptr.down = true;
      place(e);
    };

    const onPointerUpOrCancel = (e: PointerEvent) => {
      if (e.pointerType !== 'touch' || !e.isPrimary || !ptr.down) return;
      ptr.down = false;
      ptr.upAt = performance.now();
      if (e.type === 'pointercancel') {
        ptr.inside = false;
        ptr.last = ptr.upAt;
      }
    };

    const onDocMouseLeave = () => {
      if (!ptr.touch) ptr.inside = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    stage.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUpOrCancel, { passive: true });
    window.addEventListener('pointercancel', onPointerUpOrCancel, { passive: true });
    document.documentElement.addEventListener('mouseleave', onDocMouseLeave);

    const ghostTotal = GHOST.reduce((acc, p) => acc + p[2], 0);
    const ghostAt = (t: number) => {
      let u = t % ghostTotal;
      let i = 0;
      while (u > GHOST[i][2]) {
        u -= GHOST[i][2];
        i++;
      }
      const f = u / GHOST[i][2];
      const e = f * f * (3 - 2 * f);
      const p = (k: number) => GHOST[(k + GHOST.length) % GHOST.length];
      const p0 = p(i - 1);
      const p1 = p(i);
      const p2 = p(i + 1);
      const p3 = p(i + 2);
      const cr = (a: number, b: number, c: number, d: number) =>
        0.5 *
        (2 * b +
          (-a + c) * e +
          (2 * a - 5 * b + 4 * c - d) * e * e +
          (-a + 3 * b - 3 * c + d) * e * e * e);
      return {
        x: cr(p0[0], p1[0], p2[0], p3[0]) * w,
        y: cr(p0[1], p1[1], p2[1], p3[1]) * h,
      };
    };

    let mode: 'idle' | 'seek' | 'grow' | 'hold' | 'snap' = 'idle';
    let violentSnap = false;
    let grow = 0;
    let seekF = 0;
    let list: StrandState[] = [];
    let webs: [number, number, number, number, number][] = [];
    const spikes: SpikeState[] = [];
    const drops: DropState[] = [];
    let near = { s: 0, dist: 999 };
    let hand = { x: -999, y: -999 };
    let anchor = { x: 0, y: 0 };
    let stretch = 0;
    let mound = 0;
    let moundV = 0;
    let moundS = 0;
    let moundDir = { x: 0, y: 1 };
    let lean = 0;
    const sc = 1.55;
    const grips = glove ? GRIPS : NATIVE_GRIPS;
    const bands = glove ? BANDS : NATIVE_BANDS;
    const coat = new Float32Array(GRIPS.length);

    const gripAt = (g: readonly [number, number]) =>
      glove
        ? { x: hand.x + (g[0] - HOT_X) * sc, y: hand.y + (g[1] - HOT_Y) * sc }
        : { x: hand.x + g[0], y: hand.y + g[1] };

    const spawn = () => {
      list = [];
      const main = Math.max(2, Math.min(MS, Math.round(strands)));
      const total = main * 2 - 1;
      const root = at(near.s);
      for (let k = 0; k < total; k++) {
        const hair = k % 2 === 1;
        const mi = Math.floor(k / 2);
        const g: [number, number] = hair
          ? [
              (grips[mi % grips.length][0] + grips[(mi + 1) % grips.length][0]) / 2,
              (grips[mi % grips.length][1] + grips[(mi + 1) % grips.length][1]) / 2,
            ]
          : [grips[mi % grips.length][0], grips[mi % grips.length][1]];

        list.push({
          x: new Float32Array(NP).fill(root.x),
          y: new Float32Array(NP).fill(root.y),
          px: new Float32Array(NP).fill(root.x),
          py: new Float32Array(NP).fill(root.y),
          spread: (k / (total - 1)) * 2 - 1 + (Math.random() - 0.5) * 0.15,
          s: near.s,
          slack: 1.02 + Math.random() * (hair ? 0.2 : 0.12),
          width: hair ? 0.5 : 0.8 + Math.random() * 0.45,
          grip: g,
          band: hair ? [0, 0] : bands[mi % bands.length],
          gi: hair ? -1 : mi % grips.length,
          reachK: hair ? 0.35 : 0.55 + Math.random() * 0.4,
          ex: root.x,
          ey: root.y,
          follow: 9 + Math.random() * 8,
          seg: 0,
          phase: Math.random() * 10,
          hair,
        });
      }
      webs = [];
      for (let k = 0; k < list.length - 1; k++) {
        const count = 1 + Math.floor(Math.random() * 2);
        for (let c = 0; c < count; c++) {
          const i = 3 + Math.floor(Math.random() * (NP - 5));
          const j = Math.max(2, Math.min(NP - 2, i + Math.round((Math.random() - 0.5) * 3)));
          webs.push([k, k + 1, i, j, (Math.random() - 0.5) * 5]);
        }
      }
      grow = 0;
      mode = 'seek';
    };

    const snap = (violent: boolean) => {
      if (mode === 'idle' || mode === 'snap') return;
      mode = 'snap';
      violentSnap = violent;
      if (!violent) return;
      moundV -= 90;
      const seen = new Set<number>();
      for (const st of list) {
        if (st.hair) continue;
        const key = Math.round(st.s / 8);
        if (seen.has(key) || spikes.length >= MSPK) continue;
        seen.add(key);
        spikes.push({
          s: st.s,
          tilt: (Math.random() - 0.5) * 0.8,
          len: 10 + Math.random() * 16,
          age: 0,
          life: 1.1 + Math.random() * 0.6,
        });
        if (Math.random() < 0.6 && drops.length < MDROP) {
          const i = 4 + Math.floor(Math.random() * 4);
          const root = at(st.s);
          drops.push({
            x: st.x[i],
            y: st.y[i],
            vx: (root.x - st.x[i]) * 2,
            vy: (root.y - st.y[i]) * 2 - 40,
            r: 2 + Math.random() * 2.2,
            age: 0,
          });
        }
      }
    };

    let raf = 0;
    let visible = true;
    let prev = performance.now();
    const t0 = prev;

    const draw = (now: number) => {
      const dt = Math.max(1 / 240, Math.min(0.033, (now - prev) / 1000));
      prev = now;
      if (!w || !h) return;
      measure();
      const time = (now - t0) / 1000;

      if (ptr.touch && !ptr.down && ptr.inside && now - ptr.upAt > LINGER) {
        ptr.inside = false;
        ptr.last = now;
      }
      const ghost =
        OPTS.autoplay &&
        !reduced &&
        !ptr.down &&
        (!touched || (!ptr.inside && now - ptr.last > 2500));
      let live = ptr.inside;
      if (ghost) {
        hand = ghostAt(time);
        live = true;
      } else {
        hand = { x: ptr.x, y: ptr.touch ? ptr.y - FINGER_LIFT : ptr.y };
      }

      // Keep cursor visible: when glove is active on stage, the canvas glove renders at hand.x/hand.y;
      // when using native or reduced motion, keep standard cursor visible.
      stage.style.cursor = glove && !ghost && live ? 'none' : 'default';
      btn.style.cursor = glove && !ghost && live ? 'none' : 'pointer';

      anchor = glove
        ? { x: hand.x + (16 - HOT_X) * sc, y: hand.y + (18 - HOT_Y) * sc }
        : { x: hand.x, y: hand.y };
      near = nearest(anchor.x, anchor.y);
      const D = Math.max(0, near.dist);
      const dk = ptr.touch || (touchOnly && ghost) ? Math.max(0.55, Math.min(1, w / 560)) : 1;
      const sn = sense * dk;
      const rc = reach;
      const rl = release;
      const cx = pill.x + pill.w / 2;
      lean += ((live ? Math.max(-1, Math.min(1, (hand.x - cx) / (pill.w * 1.5))) : 0) - lean) *
        Math.min(1, dt * 4);

      if (!reduced) {
        if (mode === 'idle' && live && D < sn) spawn();
        else if (mode === 'snap' && !violentSnap && live && D < sn) mode = 'seek';
        else if (mode === 'seek' && (!live || D > sn + 25)) snap(false);
        else if (mode === 'seek' && D < rc) {
          mode = 'grow';
          grow = 0;
        } else if ((mode === 'grow' || mode === 'hold') && (!live || D > rl)) {
          snap(true);
        }
      }

      const holding = mode === 'hold' || mode === 'grow';
      const seeking = mode === 'seek';
      const fT = seeking
        ? Math.max(0, Math.min(1, (sn - D) / Math.max(1, sn - rc)))
        : holding
        ? 1
        : 0;
      seekF += (fT - seekF) * Math.min(1, dt * 5);
      stretch = holding ? Math.min(1, D / rl) : 0;
      if (mode === 'grow') {
        grow = Math.min(1, grow + dt / 0.3);
        if (grow >= 1) mode = 'hold';
      }

      const spreadPx = Math.max(14, Math.min(pill.w * 0.3, D * 0.4 + 14)) * (seeking ? 0.65 : 1);
      let alive = 0;
      for (const st of list) {
        const target = near.s + st.spread * spreadPx;
        st.s += loopDiff(st.s, target) * Math.min(1, dt * (mode === 'snap' ? 1.5 : 6));
        const root = at(st.s);
        const rx = root.x - root.nx * 3;
        const ry = root.y - root.ny * 3;
        let pinTip = false;
        const gp = gripAt(st.grip);
        if (seeking) {
          const vx = gp.x - rx;
          const vy = gp.y - ry;
          const vl = Math.hypot(vx, vy) || 1;
          const ease = seekF * seekF * (3 - 2 * seekF);
          const dart = Math.pow(Math.max(0, Math.sin(time * 1.9 + st.phase * 3.1)), 10) * 0.28;
          const len = Math.max(3, vl * st.reachK * 0.85 * ease * (1 + dart));
          const sway =
            Math.sin(time * 2.7 + st.phase) * (3 + 9 * ease) +
            Math.sin(time * 5.3 + st.phase * 2) * 2 * ease;
          const tx = rx + (vx / vl) * len - (vy / vl) * sway;
          const ty = ry + (vy / vl) * len + (vx / vl) * sway;
          const k = 1 - Math.exp(-dt * 6);
          st.ex += (tx - st.ex) * k;
          st.ey += (ty - st.ey) * k;
          pinTip = true;
          st.seg = (Math.hypot(st.ex - rx, st.ey - ry) * (st.slack + 0.06)) / (NP - 1);
        } else if (holding) {
          let gx = gp.x;
          let gy = gp.y;
          if (mode === 'grow') {
            const coil = Math.pow(1 - grow, 1.6) * (st.hair ? 7 : 13);
            const a = st.phase + grow * Math.PI * 2.6;
            gx += Math.cos(a) * coil;
            gy += Math.sin(a) * coil * 0.8;
          }
          const k = 1 - Math.exp(-dt * (mode === 'grow' ? 20 + st.follow : st.follow * 1.4));
          st.ex += (gx - st.ex) * k;
          st.ey += (gy - st.ey) * k;
          pinTip = true;
          st.seg = (Math.hypot(st.ex - rx, st.ey - ry) * st.slack) / (NP - 1);
        } else {
          st.seg *= Math.exp(-dt * 5.5);
          if (st.seg * (NP - 1) > 1.5) alive++;
        }

        const damp = mode === 'snap' ? 0.86 : 0.92;
        for (let i = 1; i < NP; i++) {
          const vx = (st.x[i] - st.px[i]) * damp;
          const vy = (st.y[i] - st.py[i]) * damp;
          st.px[i] = st.x[i];
          st.py[i] = st.y[i];
          const mid = Math.sin((i / (NP - 1)) * Math.PI);
          const wx = Math.sin(time * 1.6 + st.phase + i * 0.55) * 14 * mid;
          const wy = Math.cos(time * 1.3 + st.phase * 1.3 + i * 0.45) * 14 * mid;
          st.x[i] += vx + wx * dt * dt;
          st.y[i] += vy + (260 + wy) * dt * dt;
        }
        st.x[0] = st.px[0] = rx;
        st.y[0] = st.py[0] = ry;
        if (pinTip) {
          st.x[NP - 1] = st.ex;
          st.y[NP - 1] = st.ey;
        }

        const len = Math.max(0.01, st.seg);
        for (let it = 0; it < 14; it++) {
          for (let i = 0; i < NP - 1; i++) {
            const dx = st.x[i + 1] - st.x[i];
            const dy = st.y[i + 1] - st.y[i];
            const d = Math.hypot(dx, dy) || 0.0001;
            const diff = (d - len) / d;
            const a = i === 0 ? 0 : 0.5;
            const b = pinTip && i + 1 === NP - 1 ? 0 : i === 0 ? 1 : 0.5;
            const m = a + b || 1;
            st.x[i] += dx * diff * (a / m);
            st.y[i] += dy * diff * (a / m);
            st.x[i + 1] -= dx * diff * (b / m);
            st.y[i + 1] -= dy * diff * (b / m);
          }
        }
        for (let pass = 0; pass < 2; pass++) {
          for (let i = 1; i < NP - 1; i++) {
            st.x[i] += ((st.x[i - 1] + st.x[i + 1]) / 2 - st.x[i]) * 0.22;
            st.y[i] += ((st.y[i - 1] + st.y[i + 1]) / 2 - st.y[i]) * 0.22;
          }
        }
        if (!Number.isFinite(st.x[NP - 1])) {
          st.x.fill(rx);
          st.y.fill(ry);
          st.px.fill(rx);
          st.py.fill(ry);
        }
      }

      if (mode === 'snap' && alive === 0) {
        mode = 'idle';
        list = [];
        webs = [];
      }

      const moundTarget = holding ? 5 + 16 * stretch : seeking ? 3 + 9 * seekF : 0;
      moundV += ((moundTarget - mound) * 150 - moundV * 9) * dt;
      mound += moundV * dt;
      if (holding || seeking) {
        moundS += loopDiff(moundS, near.s) * Math.min(1, dt * 6);
        const e = at(moundS);
        const tx = anchor.x - e.x;
        const ty = anchor.y - e.y;
        const tl = Math.hypot(tx, ty) || 1;
        moundDir = {
          x: e.nx * 0.55 + (tx / tl) * 0.45,
          y: e.ny * 0.55 + (ty / tl) * 0.45,
        };
      }

      for (let k = spikes.length - 1; k >= 0; k--) {
        spikes[k].age += dt;
        if (spikes[k].age > spikes[k].life) spikes.splice(k, 1);
      }
      for (let k = drops.length - 1; k >= 0; k--) {
        const d = drops[k];
        d.age += dt;
        d.vy += 520 * dt;
        d.vx *= Math.exp(-dt * 2);
        d.vy *= Math.exp(-dt);
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.r *= Math.exp(-dt * 1.5);
        if (d.age > 0.9 || nearest(d.x, d.y).dist < -d.r) drops.splice(k, 1);
      }

      const thin = 1 - 0.5 * stretch;
      const mains = list.filter((s) => !s.hair).slice(0, MS);
      let minX = pill.x;
      let minY = pill.y;
      let maxX = pill.x + pill.w;
      let maxY = pill.y + pill.h;
      const grow2 = seeking ? 0.55 + 0.45 * seekF : 1;

      mains.forEach((st, si) => {
        for (let i = 0; i < NP; i++) {
          const f = i / (NP - 1);
          let r = st.width * (3.0 - 1.9 * f) * thin * grow2;
          if (holding) r *= 1 + 0.24 * Math.sin(f * 9 - time * 6 + st.phase) * Math.sin(f * Math.PI);
          if (mode === 'snap') r *= 1.15;
          const o = (si * NP + i) * 4;
          pts[o] = st.x[i];
          pts[o + 1] = st.y[i];
          pts[o + 2] = Math.max(0.55, r);
          pts[o + 3] = 1;
          minX = Math.min(minX, st.x[i]);
          maxX = Math.max(maxX, st.x[i]);
          minY = Math.min(minY, st.y[i]);
          maxY = Math.max(maxY, st.y[i]);
        }
      });

      spk.fill(0);
      spkR.fill(0);
      spikes.forEach((sp, k) => {
        const p = sp.age / sp.life;
        const up =
          p < 0.15
            ? 1 - Math.pow(1 - p / 0.15, 3)
            : p > 0.45
            ? Math.max(0, 1 - (p - 0.45) / 0.55)
            : 1;
        const len = sp.len * (p > 0.45 ? up * up * (3 - 2 * up) : up);
        const b = at(sp.s);
        const sway = Math.sin(sp.age * 14) * Math.exp(-sp.age * 3) * 0.35;
        const ang = Math.atan2(b.ny, b.nx) + sp.tilt + sway;
        const tx = b.x + Math.cos(ang) * len;
        const ty = b.y + Math.sin(ang) * len;
        spk[k * 4] = b.x - b.nx * 2;
        spk[k * 4 + 1] = b.y - b.ny * 2;
        spk[k * 4 + 2] = tx;
        spk[k * 4 + 3] = ty;
        spkR[k * 4] = 2.6 * Math.min(1, up + 0.2);
        spkR[k * 4 + 1] = len > 0.6 ? 1 : 0;
        minX = Math.min(minX, tx);
        maxX = Math.max(maxX, tx);
        minY = Math.min(minY, ty);
        maxY = Math.max(maxY, ty);
      });

      drp.fill(0);
      drops.forEach((d, k) => {
        drp[k * 4] = d.x;
        drp[k * 4 + 1] = d.y;
        drp[k * 4 + 2] = d.r;
        drp[k * 4 + 3] = 1;
        minX = Math.min(minX, d.x);
        maxX = Math.max(maxX, d.x);
        minY = Math.min(minY, d.y);
        maxY = Math.max(maxY, d.y);
      });

      const me = at(moundS);
      const mlen = Math.max(0, mound);
      const mr = mlen > 0.3 ? (9 + spreadPx * 0.32) * Math.min(1, mound / 6) : 0;
      const mtx = me.x + moundDir.x * mlen;
      const mty = me.y + moundDir.y * mlen;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.uRes, glc.width, glc.height);
      gl.uniform1f(U.uDpr, dpr);
      gl.uniform4f(U.uPill, pill.x, pill.y, pill.w, pill.h);
      gl.uniform4fv(U.uPts, pts);
      gl.uniform1f(U.uCount, mains.length);
      gl.uniform4fv(U.uSpk, spk);
      gl.uniform4fv(U.uSpkR, spkR);
      gl.uniform4fv(U.uDrop, drp);
      gl.uniform4f(U.uMound, me.x - me.nx * 6, me.y - me.ny * 6, mtx, mty);
      gl.uniform2f(U.uMoundR, mr, mr * 0.45);
      gl.uniform1f(U.uLean, lean);

      const pad = 34;
      const x0 = Math.max(0, minX - pad);
      const x1 = Math.min(w, maxX + pad);
      const y0 = Math.max(0, minY - pad);
      const y1 = Math.min(h, maxY + pad + 10);
      const X = (v: number) => (v / w) * 2 - 1;
      const Y = (v: number) => 1 - (v / h) * 2;
      quadData.set([X(x0), Y(y0), X(x1), Y(y0), X(x0), Y(y1), X(x1), Y(y1)]);
      gl.bufferData(gl.ARRAY_BUFFER, quadData, gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      fx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fx.clearRect(0, 0, w, h);
      fx.lineCap = 'round';
      fx.lineJoin = 'round';
      if (list.length && (holding || mode === 'snap')) {
        fx.strokeStyle = 'rgba(6,6,8,0.9)';
        for (const st of list) {
          if (!st.hair) continue;
          fx.lineWidth = 0.7 * thin;
          fx.beginPath();
          fx.moveTo(st.x[0], st.y[0]);
          for (let i = 1; i < NP - 1; i++) {
            fx.quadraticCurveTo(
              st.x[i],
              st.y[i],
              (st.x[i] + st.x[i + 1]) / 2,
              (st.y[i] + st.y[i + 1]) / 2
            );
          }
          fx.lineTo(st.x[NP - 1], st.y[NP - 1]);
          fx.stroke();
        }
        if (mode === 'hold') {
          fx.strokeStyle = 'rgba(10,10,12,0.6)';
          fx.lineWidth = 0.5;
          for (const [a, b, i, j, kink] of webs) {
            const A = list[a];
            const B = list[b];
            if (!A || !B) continue;
            fx.beginPath();
            fx.moveTo(A.x[i], A.y[i]);
            fx.lineTo((A.x[i] + B.x[j]) / 2 + kink, (A.y[i] + B.y[j]) / 2 - Math.abs(kink) * 0.4);
            fx.lineTo(B.x[j], B.y[j]);
            fx.stroke();
          }
        }
      }

      for (let g = 0; g < coat.length; g++) {
        const caught =
          holding &&
          list.some(
            (st) =>
              st.gi === g && Math.hypot(st.ex - gripAt(st.grip).x, st.ey - gripAt(st.grip).y) < 6
          );
        coat[g] = caught ? Math.min(1, coat[g] + dt * 0.5) : Math.max(0, coat[g] - dt * 1.4);
      }

      hx.setTransform(dpr, 0, 0, dpr, 0, 0);
      hx.clearRect(0, 0, w, h);
      if (glove && live) {
        hx.save();
        hx.translate(hand.x - HOT_X * sc, hand.y - HOT_Y * sc);
        hx.scale(sc, sc);
        hx.save();
        hx.translate(2.5, 4.5);
        hx.fillStyle = 'rgba(0,0,0,0.15)';
        hx.fill(gloveP);
        hx.fill(cuffP);
        hx.restore();
        hx.fillStyle = '#ffffff';
        hx.fill(cuffP);
        hx.fill(gloveP);

        if (coat.some((c) => c > 0.01)) {
          hx.save();
          hx.clip(handClip);
          for (let g = 0; g < coat.length; g++) {
            const c = coat[g];
            if (c < 0.01) continue;
            const e = c * c * (3 - 2 * c);
            const [gx0, gy0] = GRIPS[g];
            const cx0 = gx0 + (17 - gx0) * e * 0.35;
            const cy0 = gy0 + (20 - gy0) * e * 0.35;
            const R = 2.4 + e * 7.5;
            hx.beginPath();
            for (let k = 0; k <= 28; k++) {
              const a = (k / 28) * Math.PI * 2;
              const rr =
                R *
                (1 +
                  0.17 * Math.sin(4 * a + g * 1.7 + time * 2.2) +
                  0.08 * Math.sin(7 * a - time * 3.1 + g));
              const x = cx0 + Math.cos(a) * rr;
              const y = cy0 + Math.sin(a) * rr;
              if (k === 0) hx.moveTo(x, y);
              else hx.lineTo(x, y);
            }
            hx.closePath();
            const grad = hx.createRadialGradient(cx0 - R * 0.35, cy0 - R * 0.4, 0, cx0, cy0, R * 1.15);
            grad.addColorStop(0, '#56565b');
            grad.addColorStop(0.28, '#141416');
            grad.addColorStop(1, '#050506');
            hx.fillStyle = grad;
            hx.fill();
          }
          hx.restore();
        }
        hx.strokeStyle = '#0b0b0b';
        hx.lineWidth = 1.9;
        hx.stroke(cuffP);
        hx.lineWidth = 1.1;
        hx.stroke(cuffL);
        hx.lineWidth = 1.9;
        hx.stroke(gloveP);
        hx.lineWidth = 1.1;
        hx.stroke(gloveL);
        hx.restore();
      }

      if (holding && list.length) {
        hx.lineCap = 'round';
        hx.lineJoin = 'round';
        for (const st of list) {
          const gp = gripAt(st.grip);
          const gap = Math.hypot(st.ex - gp.x, st.ey - gp.y);
          const on = Math.max(0, Math.min(1, 1 - gap / 14));
          if (on <= 0) continue;
          const from = NP - 4;
          hx.globalAlpha = on;
          hx.strokeStyle = '#060607';
          for (let i = from; i < NP - 1; i++) {
            const f = i / (NP - 1);
            hx.lineWidth =
              Math.max(0.6, st.width * (3.0 - 1.9 * f) * thin * 2) * (st.hair ? 0.45 : 1);
            const x0 = i === from ? st.x[i] : (st.x[i - 1] + st.x[i]) / 2;
            const y0 = i === from ? st.y[i] : (st.y[i - 1] + st.y[i]) / 2;
            const last = i === NP - 2;
            hx.beginPath();
            hx.moveTo(x0, y0);
            hx.quadraticCurveTo(
              st.x[i],
              st.y[i],
              last ? st.x[NP - 1] : (st.x[i] + st.x[i + 1]) / 2,
              last ? st.y[NP - 1] : (st.y[i] + st.y[i + 1]) / 2
            );
            hx.stroke();
          }
          hx.globalAlpha = 1;
        }
      }
    };

    const frame = (now: number) => {
      raf = visible ? requestAnimationFrame(frame) : 0;
      if (visible) draw(now);
    };

    const ro = new ResizeObserver(() => {
      fit();
      if (reduced) draw(performance.now());
    });
    ro.observe(stage);
    if (reduced) ro.observe(btn);
    fit();

    let io: IntersectionObserver | null = null;
    if (reduced) {
      draw(performance.now());
    } else {
      raf = requestAnimationFrame(frame);
      io = new IntersectionObserver(([en]) => {
        visible = en.isIntersecting;
        if (visible && !raf) {
          prev = performance.now();
          raf = requestAnimationFrame(frame);
        }
      });
      io.observe(stage);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUpOrCancel);
      window.removeEventListener('pointercancel', onPointerUpOrCancel);
      document.documentElement.removeEventListener('mouseleave', onDocMouseLeave);
      glc.removeEventListener('webglcontextlost', onContextLost);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      style={{
        background: 'linear-gradient(180deg, #f5f4f6 0%, #efeef1 55%, #e4e3e6 100%)',
        touchAction: 'pan-y',
      }}
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
    >
      <canvas
        ref={hcRef}
        className="pointer-events-none absolute inset-0 z-30 h-full w-full"
      />
      <canvas
        ref={glcRef}
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      />
      <canvas
        ref={fxcRef}
        className="pointer-events-none absolute inset-0 z-[25] h-full w-full"
      />

      <div className="relative z-20 flex flex-col items-center gap-8 px-4 text-center">
        <h1 className="pointer-events-none select-none font-display text-4xl sm:text-6xl font-bold tracking-[-0.04em] text-[#0b0b0c]">
          {title}
        </h1>

        <button
          ref={btnRef}
          type="button"
          onClick={onEnter}
          style={{
            background: fallback
              ? 'linear-gradient(180deg,#1c1c1e 0%,#0a0a0a 42%,#020202 100%)'
              : 'transparent',
            boxShadow: fallback
              ? 'inset 0 1px 0 rgba(255,255,255,.14),inset 0 -1.5px 0 rgba(255,255,255,.22),0 18px 28px -14px rgba(0,0,0,.55)'
              : undefined,
            textShadow: '0 1px 0 rgba(0,0,0,.75),0 -.5px 0 rgba(255,255,255,.25)',
            WebkitTapHighlightColor: 'transparent',
          }}
          className="relative h-16 rounded-full border-0 px-9 font-sans text-xl font-bold leading-none tracking-[-0.02em] text-[#f4f4f4] outline-none transition-transform duration-200 ease-[cubic-bezier(.3,1.6,.5,1)] active:scale-[0.96] focus-visible:shadow-[0_0_0_4px_rgba(0,0,0,0.25)]"
        >
          {buttonLabel}
        </button>
      </div>
    </div>
  );
}
