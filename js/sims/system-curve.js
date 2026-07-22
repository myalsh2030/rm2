// الفلتر المتّسخ يزيح نقطة التشغيل — منحنى الشبكة × منحنى المروحة، ثم قراءة الكتالوج
// الأرقام من الكتاب: نقطة البدء (4000 m³/h ، 350 Pa) عند 1300 rpm، وعند 3000 m³/h يصير الضغط 400 Pa.
// الكتالوج: عند 8000 m³/h و1000 Pa ← 1950 rpm و2.8 kW و81%.
// عقد الألوان: كل لون من kit.pal — لا hex صلب في هذا الملف.
import { SimKit, label, arrow, withAlpha } from './simkit.js';

// ═══ ثوابت الشبكة والمروحة (وحدة التصريف m³/h، الضغط Pa) ═══
const A_FAN = 50 / 7e6;          // معامل انحدار منحنى المروحة الصغيرة
const P0 = 350 + A_FAN * 16e6;   // ضغط القفل عند 1300 rpm ≈ 464.3 Pa
const Z0 = 350 / 16e6;           // معامل الشبكة النظيفة Z = ΔP/qv²
const N_REF = 1300;              // سرعة البدء rpm

// ═══ ثوابت مروحة الكتالوج (طرد مركزي بريش إلى الخلف) ═══
const A_CAT = 9.375e-6;          // انحدار منحنى الكتالوج
const P0_CAT = 1600;             // ضغط القفل عند 1950 rpm
const N_CAT = 1950;              // السرعة المرجعية
const QMAX_CAT = Math.sqrt(P0_CAT / A_CAT);   // سريان حر ≈ 13064 m³/h
const PHI_BEP = 8000 / QMAX_CAT;              // نسبة أعلى كفاءة ≈ 0.612
const PWR_LINES = [0.6, 0.8, 1.0, 1.5, 2.0, 2.8, 3.0, 4.0, 5.0, 6.0, 8.0, 10.0];

const QAX = 9000, PAX = 900;     // مديات محاور وضع الشبكة

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.66 });
  const read = kit.readout();

  let mode = 'system';
  let pulse = 0;
  let lastKey = '';
  const done = new Set();
  const marks = {};
  const parts = Array.from({ length: 22 }, (_, i) => ({ u: i / 22, v: (i % 3) - 1 }));

  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id); pulse = 1; ctx.completeMission(id);
  };

  // ═══ التحكمات ═══
  const modeBtns = kit.buttons([
    { label: 'الشبكة والفلتر', onclick: () => { mode = 'system'; sync(); } },
    { label: 'قراءة الكتالوج 📖', onclick: () => { mode = 'catalogue'; sync(); } },
  ]);

  const dirtSl = kit.slider({ label: 'اتساخ الفلتر', min: 0, max: 120, step: 1, value: 0, unit: '%' });
  const spdSl = kit.slider({ label: 'سرعة المروحة N', min: 700, max: 1800, step: 5, value: N_REF, unit: 'rpm' });
  const qcSl = kit.slider({ label: 'التصريف qv', min: 3000, max: 12000, step: 100, value: 5000, unit: 'm³/h' });
  const pcSl = kit.slider({ label: 'فقد ضغط الشبكة ΔP', min: 200, max: 1600, step: 20, value: 400, unit: 'Pa' });

  kit.buttons([{
    label: 'أعد ضبط نقطة البداية', cls: 'ghost',
    onclick: () => { dirtSl.set(0); spdSl.set(N_REF); },
  }]);

  const rowOf = sl => sl.input.parentElement;
  function sync() {
    modeBtns.forEach((b, i) => { b.className = `btn sm ${(i === 0) === (mode === 'system') ? '' : 'secondary'}`; });
    rowOf(dirtSl).style.display = rowOf(spdSl).style.display = mode === 'system' ? '' : 'none';
    rowOf(qcSl).style.display = rowOf(pcSl).style.display = mode === 'catalogue' ? '' : 'none';
    lastKey = '';
  }
  sync();

  // ═══ الفيزياء ═══
  const sysState = () => {
    const dirt = dirtSl.value, n = spdSl.value;
    const s = n / N_REF;
    const Z = Z0 * (1 + dirt / 100);
    const Q = s * Math.sqrt(P0 / (Z + A_FAN));   // Z·q² = s²·P0 − A·q²
    return { dirt, n, s, Z, Q, p: Z * Q * Q };
  };
  const catState = () => {
    const q = qcSl.value, dp = pcSl.value;
    const s = Math.sqrt((dp + A_CAT * q * q) / P0_CAT);
    const n = N_CAT * s;
    const phi = q / (s * QMAX_CAT);
    const eff = Math.max(0.15, Math.min(0.81, 0.81 - 3.2 * (phi - PHI_BEP) ** 2));
    const kw = (q / 3600) * dp / eff / 1000;
    const line = PWR_LINES.reduce((a, b) => Math.abs(b - kw) < Math.abs(a - kw) ? b : a);
    return { q, dp, n, eff, kw, line };
  };

  // ═══ منطق المهام في مؤقّت مستقل عن حلقة الرسم (لا يتجمّد خارج الشاشة) ═══
  const dwell = (key, cond, ms) => {
    const now = performance.now();
    if (!cond) { marks[key] = 0; return false; }
    if (!marks[key]) { marks[key] = now; return false; }
    return now - marks[key] >= ms;
  };
  const timer = setInterval(() => {
    const S = sysState(), C = catState();
    if (mode === 'system') {
      if (dwell('m1', S.dirt >= 50 && Math.abs(S.Q - 3000) <= 60, 600)) complete('dirty3000');
      if (dwell('m2', S.dirt >= 60 && Math.abs(S.Q - 4000) <= 60 && Math.abs(S.n - N_REF) >= 20, 600)) complete('restore');
    } else {
      if (dwell('m3', Math.abs(C.q - 8000) <= 150 && Math.abs(C.dp - 1000) <= 30, 800)) complete('catalogue');
    }
  }, 120);

  // ═══ الرسم ═══
  kit.loop((c, dt, t) => {
    const W = kit.W, H = kit.H, P = kit.pal;
    const x0 = 46, x1 = W - 14, y1 = H - 26;
    const y0 = mode === 'system' ? 64 : 34;
    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.2);

    if (mode === 'system') drawSystem(c, W, H, P, x0, x1, y0, y1, dt, t);
    else drawCatalogue(c, W, H, P, x0, x1, y0, y1);
  });

  // ── وضع الشبكة ──
  function drawSystem(c, W, H, P, x0, x1, y0, y1, dt, t) {
    const S = sysState();
    const X = q => x0 + (q / QAX) * (x1 - x0);
    const Y = p => y1 - (p / PAX) * (y1 - y0);

    // مجرى الهواء والفلتر أعلى اللوحة
    const dTop = 8, dBot = 44, fx = W * 0.46, fw = 26;
    c.fillStyle = withAlpha(P.text, .05); c.fillRect(x0, dTop, x1 - x0, dBot - dTop);
    c.strokeStyle = withAlpha(P.text, .35); c.lineWidth = 1.4;
    c.strokeRect(x0, dTop, x1 - x0, dBot - dTop);
    const frac = S.dirt / 120;
    c.fillStyle = withAlpha(frac > 0.55 ? P.bad : P.ok, .18 + .5 * frac);
    c.fillRect(fx, dTop + 2, fw, dBot - dTop - 4);
    c.strokeStyle = withAlpha(frac > 0.55 ? P.bad : P.ok, .9); c.lineWidth = 1.6;
    c.strokeRect(fx, dTop + 2, fw, dBot - dTop - 4);
    label(c, 'فلتر', fx + fw + 8, (dTop + dBot) / 2, { size: 10, color: P.text2, align: 'left' });

    // جسيمات محدودة (٢٢) — سرعتها بنسبة التصريف
    const spd = (S.Q / 4000) * 0.32;
    c.fillStyle = withAlpha(P.water2, .85);
    for (const pt of parts) {
      pt.u += dt * spd; if (pt.u > 1) pt.u -= 1;
      const px = x0 + pt.u * (x1 - x0), py = (dTop + dBot) / 2 + pt.v * 8;
      c.beginPath(); c.arc(px, py, px > fx && px < fx + fw ? 1.3 : 2.1, 0, 7); c.fill();
    }

    grid(c, P, x0, x1, y0, y1, [0, 3000, 6000, 9000], q => X(q), q => q, [0, 300, 600, 900], p => Y(p), p => p);
    label(c, 'التصريف m³/h', (x0 + x1) / 2, y1 + 16, { size: 11, color: P.text2, align: 'center' });
    label(c, 'ΔP', x0 - 6, y0 - 8, { size: 11, color: P.text2, align: 'center' });

    // منحنى المروحة عند السرعة الحالية
    curve(c, P.water, 2.4, q => S.s * S.s * P0 - A_FAN * q * q, X, Y, 0, QAX, y0, y1);
    // منحنى المروحة المرجعي عند 1300 rpm (شبح)
    if (Math.abs(S.n - N_REF) > 4)
      curve(c, withAlpha(P.water, .3), 1.4, q => P0 - A_FAN * q * q, X, Y, 0, QAX, y0, y1);
    // منحنى الشبكة النظيفة والحالية
    curve(c, withAlpha(P.amber, .35), 1.4, q => Z0 * q * q, X, Y, 0, QAX, y0, y1);
    curve(c, S.dirt > 5 ? P.bad : P.amber, 2.2, q => S.Z * q * q, X, Y, 0, QAX, y0, y1);

    // نقطة البداية المرجعية (4000 ، 350)
    ring(c, withAlpha(P.text2, .8), X(4000), Y(350), 4);
    label(c, 'البداية', X(4000), Y(350) - 12, { size: 10, color: P.text2, align: 'center' });

    // نقطة التشغيل
    const ox = X(S.Q), oy = Y(S.p);
    c.strokeStyle = withAlpha(P.text, .3); c.lineWidth = 1; c.setLineDash([3, 4]);
    c.beginPath(); c.moveTo(x0, oy); c.lineTo(ox, oy); c.lineTo(ox, y1); c.stroke();
    c.setLineDash([]);
    dot(c, P.ok, ox, oy, pulse > 0 ? 7 : 5);
    if (S.Q < 3900) arrow(c, X(4000), Y(350), ox, oy, { color: P.badge, width: 2, head: 6 });

    label(c, `${Math.round(S.Q)} m³/h — ${Math.round(S.p)} Pa`, ox, oy - 14,
      { size: 12, color: P.ok, align: ox > W * 0.6 ? 'right' : 'left', weight: 800 });

    let hint = 'ارفع الاتساخ وراقب هجرة نقطة التشغيل على منحنى المروحة';
    if (Math.abs(S.Q - 3000) <= 60 && S.dirt >= 50) hint = '✓ التصريف عند 3000 m³/h والضغط ارتفع إلى نحو 400 Pa';
    else if (S.dirt >= 60 && Math.abs(S.Q - 4000) <= 60) hint = '✓ عاد التصريف إلى 4000 m³/h — سجّل السرعة المعروضة';
    else if (S.dirt >= 60) hint = 'الفلتر متّسخ: اضبط السرعة وحدها حتى يعود التصريف إلى 4000 m³/h';
    label(c, hint, W / 2, y0 - 12, { size: 11, color: P.text2, align: 'center', weight: 700 });

    const key = `s${S.dirt}|${S.n}`;
    if (key !== lastKey) {
      lastKey = key;
      read.set([
        { label: 'التصريف', value: `${Math.round(S.Q)} m³/h`, color: P.ok },
        { label: 'الضغط', value: `${Math.round(S.p)} Pa`, color: P.amber },
        { label: 'السرعة', value: `${S.n} rpm`, color: P.water },
        { label: 'مقاومة الشبكة', value: `×${(1 + S.dirt / 100).toFixed(2)}`, color: P.bad },
      ]);
    }
  }

  // ── وضع الكتالوج (سلَّم لوغاريتمي كما في الكتاب) ──
  function drawCatalogue(c, W, H, P, x0, x1, y0, y1) {
    const C = catState();
    const lq0 = Math.log(3000), lq1 = Math.log(12000);
    const lp0 = Math.log(200), lp1 = Math.log(1600);
    const X = q => x0 + (Math.log(q) - lq0) / (lq1 - lq0) * (x1 - x0);
    const Y = p => y1 - (Math.log(p) - lp0) / (lp1 - lp0) * (y1 - y0);

    grid(c, P, x0, x1, y0, y1, [3000, 4000, 6000, 8000, 12000], X, q => q, [200, 400, 800, 1600], Y, p => p);
    label(c, 'qv  m³/h', (x0 + x1) / 2, y1 + 16, { size: 11, color: P.text2, align: 'center' });
    label(c, 'ΔPt  Pa', x0 - 6, y0 - 8, { size: 11, color: P.text2, align: 'center' });

    // منحنيات السرعة الحمراء
    for (const n of [1200, 1400, 1600, 1950, 2200, 2400]) {
      const s = n / N_CAT, hi = n === 1950;
      curve(c, hi ? P.bad : withAlpha(P.bad, .35), hi ? 2.2 : 1.3,
        q => s * s * P0_CAT - A_CAT * q * q, X, Y, 3000, 12000, y0, y1, 200);
      const qq = Math.min(11000, Math.sqrt(Math.max(1, (s * s * P0_CAT - 260) / A_CAT)));
      if (qq > 3200 && qq < 11800)
        label(c, `${n}`, X(qq), Y(Math.max(210, s * s * P0_CAT - A_CAT * qq * qq)) - 7,
          { size: 9.5, color: hi ? P.bad : P.text2, align: 'center' });
    }
    // خط أعلى كفاءة (81%)
    curve(c, P.ok, 1.8, q => 1.5625e-5 * q * q, X, Y, 3000, 12000, y0, y1, 200, [5, 4]);
    label(c, 'خط أعلى كفاءة 81%', x1 - 4, y0 + 10, { size: 10, color: P.ok, align: 'right' });

    // نقطة القراءة
    const ox = X(C.q), oy = Y(C.dp);
    c.strokeStyle = withAlpha(P.text, .45); c.lineWidth = 1.1; c.setLineDash([3, 4]);
    c.beginPath(); c.moveTo(x0, oy); c.lineTo(ox, oy); c.lineTo(ox, y1); c.stroke();
    c.setLineDash([]);
    dot(c, P.badge, ox, oy, pulse > 0 ? 7 : 5);

    const onTarget = Math.abs(C.q - 8000) <= 150 && Math.abs(C.dp - 1000) <= 30;
    label(c, onTarget ? '✓ نقطة التدريب: اقرأ السرعة والقدرة والكفاءة من الشريط أسفل اللوحة'
      : 'اضبط التصريف على 8000 m³/h والضغط على 1000 Pa',
      W / 2, Math.max(12, y0 - 14), { size: 11, color: onTarget ? P.ok : P.text2, align: 'center', weight: 700 });

    const key = `c${C.q}|${C.dp}`;
    if (key !== lastKey) {
      lastKey = key;
      read.set([
        { label: 'السرعة', value: `${Math.round(C.n / 5) * 5} rpm`, color: P.bad },
        { label: 'القدرة على المحور', value: `${C.line.toFixed(1)} kW`, color: P.amber },
        { label: 'الكفاءة', value: `${Math.round(C.eff * 100)} %`, color: P.ok },
        { label: 'القدرة النافعة', value: `${Math.round(C.q / 3600 * C.dp)} W`, color: P.water },
      ]);
    }
  }

  return { destroy() { clearInterval(timer); kit.destroy(); } };
}

// ═══ أدوات رسم مشتركة ═══
function grid(c, P, x0, x1, y0, y1, xt, X, xv, yt, Y, yv) {
  c.strokeStyle = P.line; c.lineWidth = 1;
  for (const q of xt) {
    const x = X(q);
    c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke();
    label(c, `${xv(q)}`, x, y1 + 9, { size: 9.5, align: 'center' });
  }
  for (const p of yt) {
    const y = Y(p);
    c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
    label(c, `${yv(p)}`, x0 - 5, y, { size: 9.5, align: 'right' });
  }
  c.strokeStyle = withAlpha(P.text, .55); c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0, y1); c.lineTo(x1, y1); c.stroke();
}

// يرسم منحنى p=f(q) مع قصّه داخل حدود اللوحة
function curve(c, color, w, f, X, Y, qa, qb, y0, y1, pmin = 0, dash = null) {
  c.save();
  c.strokeStyle = color; c.lineWidth = w; c.lineJoin = 'round';
  if (dash) c.setLineDash(dash);
  c.beginPath();
  let started = false;
  for (let i = 0; i <= 60; i++) {
    const q = qa + (qb - qa) * i / 60, p = f(q);
    if (!(p > pmin)) { started = false; continue; }
    const x = X(q), y = Y(p);
    if (y < y0 - 2 || y > y1 + 2) { started = false; continue; }
    if (started) c.lineTo(x, y); else { c.moveTo(x, y); started = true; }
  }
  c.stroke();
  c.restore();
}

function dot(c, color, x, y, r) {
  c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = withAlpha(color, .35); c.lineWidth = 5;
  c.beginPath(); c.arc(x, y, r + 3, 0, 7); c.stroke();
}

function ring(c, color, x, y, r) {
  c.strokeStyle = color; c.lineWidth = 1.6;
  c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
}
