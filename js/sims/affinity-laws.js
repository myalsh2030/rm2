// قانون التكعيب: قوانين المراوح (Q∝N، Δp∝N²، P∝N³) + الخنق مقابل خفض السرعة + نقل الحركة بالسيور
// الأرقام من: th04 (جدول ٤-٤ وأمثلته)، th02 (مثال الطارات 1165/175/250)، lab19 (شبكة 4000 m³/h عند 350 Pa)
// عقد الألوان: كل لون من kit.pal — لا hex صلب في هذا الملف.
import { SimKit, label, arrow, withAlpha } from './simkit.js';
import { el } from '../ui.js';

// ===== المرجع الواقعي (من تدريب الشبكة في lab19) =====
const N1 = 1300;                       // rpm سرعة المروحة المرجعية
const Q1 = 4000;                       // m³/h التصريف المرجعي
const DP1 = 350;                       // Pa فرق ضغط المروحة المرجعي
const ETA = 0.70;                      // كفاءة المروحة
const P1 = (Q1 / 3600) * DP1 / ETA;    // W قدرة المحور المرجعية ≈ 555.6

// منحنى المروحة عند N1 بدلالة u = Q/Q1 :  Δp = FA − FB·u²
// مُعايَر على نقطتي الكتاب: Δp(1.00)=350 Pa و Δp(0.75)=400 Pa (الخنق إلى 3000 m³/h)
const FB = 50 / 0.4375;   // ≈ 114.286
const FA = DP1 + FB;      // ≈ 464.286

const HALF_R = Math.cbrt(0.5); // ≈ 0.7937 نسبة السرعة التي تنصّف القدرة

const NOTES = {
  law: '<span class="term">قوانين المراوح <i>Fan Laws</i></span>: التصريف يتناسب مع السرعة، والضغط مع مربّعها، والقدرة مع <b>مكعّبها</b>. ارفع السرعة من <span class="ltr">1300 rpm</span> ← <span class="ltr">1430 rpm</span> وراقب القدرة.',
  ctrl: 'لخفض التصريف طريقتان: <b>خنق</b> الخوانق فيرتفع ضغط المروحة، أو <b>خفض السرعة</b> فيهبط الضغط. الطريقتان تعطيان التصريف نفسه — والقدرة لا.',
  belt: '<span class="term">الطارة <i>Sheave</i></span>: سرعة المروحة = سرعة المحرك × قطر طارة المحرك ÷ قطر طارة المروحة. مثال الورشة: <span class="ltr">1165 rpm</span> مع <span class="ltr">175 mm</span> و<span class="ltr">250 mm</span>.',
};

const tag = (ar, en) => el('span', {}, ar + ' ', el('span', { class: 'ltr' }, en));

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.68 });
  const read = kit.readout();

  let view = 'law';
  let ang = 0, ang2 = 0, pulse = 0, lastKey = '';
  const done = new Set();
  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id); pulse = 1; ctx.completeMission(id);
  };

  // ===== شريط المشاهد =====
  const viewBtns = kit.buttons([
    { label: 'قوانين المراوح', onclick: () => setView('law') },
    { label: 'خنق أم سرعة؟', onclick: () => setView('ctrl') },
    { label: 'السيور والطارات', onclick: () => setView('belt') },
  ]);
  const note = el('div', { style: 'font-size:12.5px; line-height:1.8; opacity:.85; margin:6px 0' });
  kit.controls.append(note);

  // ===== مشهد ١: نسبة السرعة =====
  const rSl = kit.slider({
    label: tag('نسبة السرعة', 'N₂ / N₁'), min: 0.5, max: 1.3, step: 0.005, value: 1,
    fmt: v => v.toFixed(3),
  });

  // ===== مشهد ٢: التصريف المطلوب =====
  const qSl = kit.slider({
    label: tag('التصريف المطلوب', 'Q₂'), min: 2000, max: 4000, step: 100, value: 4000, unit: 'm³/h',
  });
  const logBtn = kit.buttons([{ label: 'سجّل فرق القدرة', cls: 'ghost', onclick: () => tryLog() }]);

  // ===== مشهد ٣: الطارات =====
  const nmSl = kit.slider({ label: tag('سرعة المحرك', 'N motor'), min: 700, max: 1800, step: 5, value: 1450, unit: 'rpm' });
  const dmSl = kit.slider({ label: tag('قطر طارة المحرك', 'D motor'), min: 100, max: 300, step: 5, value: 200, unit: 'mm' });
  const dfSl = kit.slider({ label: tag('قطر طارة المروحة', 'D fan'), min: 100, max: 400, step: 5, value: 200, unit: 'mm' });

  const rowOf = sl => sl.input.parentElement;
  const GROUPS = {
    law: [rowOf(rSl)],
    ctrl: [rowOf(qSl), logBtn[0].parentElement],
    belt: [rowOf(nmSl), rowOf(dmSl), rowOf(dfSl)],
  };
  function setView(v) {
    view = v; lastKey = '';
    for (const k of Object.keys(GROUPS)) GROUPS[k].forEach(r => { r.style.display = k === v ? '' : 'none'; });
    viewBtns.forEach((b, i) => { b.className = `btn sm ${['law', 'ctrl', 'belt'][i] === v ? '' : 'secondary'}`; });
    note.innerHTML = NOTES[v];
  }
  setView('law');

  // ===== الفيزياء المشتقّة =====
  const fanDp = u => FA - FB * u * u;               // Pa على منحنى N₁
  const st = () => {
    const r = rSl.value, qt = qSl.value / Q1;
    const pThr = fanDp(qt);                          // ضغط نقطة الخنق B
    const pSpd = DP1 * qt * qt;                      // ضغط نقطة خفض السرعة C
    const wThr = (qSl.value / 3600) * pThr / ETA;    // W
    const wSpd = P1 * qt * qt * qt;                  // W
    const nFan = dfSl.value ? nmSl.value * dmSl.value / dfSl.value : 0;
    return { r, qt, pThr, pSpd, wThr, wSpd, nFan, diff: wThr > 0 ? (1 - wSpd / wThr) * 100 : 0 };
  };

  function tryLog() {
    const s = st();
    if (s.diff > 25) complete('vsthrottle');
  }

  // ===== منطق المهام: مؤقّت مستقل عن حلقة الرسم + مُهَل بطوابع performance.now =====
  const dw = { up10: 0, half: 0, sheave: 0 };
  const hold = (k, ok) => {
    const now = performance.now();
    if (!ok) { dw[k] = 0; return false; }
    if (!dw[k]) { dw[k] = now; return false; }
    return now - dw[k] >= 600;
  };
  const missionTimer = setInterval(() => {
    const s = st();
    const dPct = (s.r * s.r - 1) * 100, pPct = (s.r ** 3 - 1) * 100;
    if (hold('up10', view === 'law' && s.r > 1 && Math.abs(pPct - 33) <= 2 && Math.abs(dPct - 21) <= 2)) complete('up10');
    if (hold('half', view === 'law' && Math.abs(s.r - HALF_R) <= 0.01)) complete('half');
    const okSh = view === 'belt' && dmSl.value === 175 && dfSl.value === 250
      && Math.abs(nmSl.value - 1165) <= 5 && Math.abs(s.nFan - 815) <= 5;
    if (hold('sheave', okSh)) complete('sheave');
  }, 200);

  // ═══════════════════ الرسم ═══════════════════
  kit.loop((c, dt, t) => {
    const W = kit.W, H = kit.H, p = kit.pal, s = st();
    const spin = view === 'belt' ? s.nFan / N1 : (view === 'law' ? s.r : s.qt);
    ang += dt * spin * 5.5;
    ang2 += dt * (view === 'belt' ? nmSl.value / N1 : spin) * 5.5;
    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.2);

    if (view === 'law') drawLaw(c, W, H, p, s);
    else if (view === 'ctrl') drawCtrl(c, W, H, p, s);
    else drawBelt(c, W, H, p, s);

    // ===== القراءات =====
    const key = `${view}|${s.r}|${qSl.value}|${nmSl.value}|${dmSl.value}|${dfSl.value}`;
    if (key !== lastKey) {
      lastKey = key;
      if (view === 'law') read.set([
        { label: 'السرعة <span class="ltr">N₂</span>', value: `${Math.round(N1 * s.r)} rpm`, color: p.text },
        { label: 'التصريف <span class="ltr">Q₂</span>', value: `${Math.round(Q1 * s.r)} m³/h`, color: p.water },
        { label: 'الضغط <span class="ltr">Δp₂</span>', value: `${(DP1 * s.r * s.r).toFixed(0)} Pa`, color: p.amber },
        { label: 'القدرة <span class="ltr">P₂</span>', value: `${(P1 * s.r ** 3).toFixed(0)} W`, color: p.badge },
      ]);
      else if (view === 'ctrl') read.set([
        { label: 'خنقًا', value: `${s.wThr.toFixed(0)} W`, color: p.bad },
        { label: 'بخفض السرعة', value: `${s.wSpd.toFixed(0)} W`, color: p.ok },
        { label: 'السرعة اللازمة', value: `${Math.round(N1 * s.qt)} rpm`, color: p.water },
        { label: 'فرق القدرة', value: `${s.diff.toFixed(0)} %`, color: s.diff > 25 ? p.ok : p.text2 },
      ]);
      else read.set([
        { label: 'سرعة المروحة', value: `${s.nFan.toFixed(1)} rpm`, color: p.water },
        { label: 'نسبة الطارتين', value: `${(dmSl.value / dfSl.value).toFixed(3)}`, color: p.amber },
        { label: 'الحالة', value: s.nFan < nmSl.value ? 'تخفيض' : (s.nFan > nmSl.value ? 'تسريع' : 'مباشر'), color: p.badge },
      ]);
    }
  });

  // ── مشهد قوانين المراوح: دفاعة دوّارة + ثلاثة أعمدة نسبية ──
  function drawLaw(c, W, H, p, s) {
    const cy = H * 0.5, R = Math.min(W * 0.15, H * 0.28), cx = W * 0.18;
    wheel(c, cx, cy, R, ang, p);
    label(c, `${Math.round(N1 * s.r)} rpm`, cx, cy + R + 16, { size: 12, color: p.text2, align: 'center' });

    const x0 = W * 0.36, x1 = W * 0.96, baseY = H - 26, topY = 24, span = baseY - topY, FULL = 2.4;
    const y100 = baseY - span / FULL;
    c.save(); c.setLineDash([4, 4]); c.strokeStyle = withAlpha(p.text, .35); c.lineWidth = 1;
    c.beginPath(); c.moveTo(x0 - 6, y100); c.lineTo(x1, y100); c.stroke(); c.restore();
    label(c, '100%', x0 - 10, y100, { size: 10.5, color: p.text2, align: 'right' });

    const cols = [
      { t: 'Q ∝ N', v: s.r, col: p.water },
      { t: 'Δp ∝ N²', v: s.r * s.r, col: p.amber },
      { t: 'P ∝ N³', v: s.r ** 3, col: p.badge },
    ];
    const slot = (x1 - x0) / 3, bw = slot * 0.52;
    cols.forEach((b, i) => {
      const bx = x0 + slot * i + (slot - bw) / 2;
      const h = Math.min(span, b.v / FULL * span);
      c.fillStyle = withAlpha(p.text, .07); c.fillRect(bx, topY, bw, span);
      c.fillStyle = withAlpha(b.col, pulse > 0 ? .95 : .8);
      c.fillRect(bx, baseY - h, bw, h);
      const pct = (b.v - 1) * 100;
      label(c, `${pct >= 0 ? '+' : ''}${pct.toFixed(0)}%`, bx + bw / 2, baseY - h - 11,
        { size: 12.5, color: b.col, align: 'center', weight: 800 });
      label(c, b.t, bx + bw / 2, baseY + 13, { size: 11.5, color: p.text2, align: 'center' });
    });
  }

  // ── مشهد الخنق مقابل خفض السرعة: منحنيات المروحة والنظام + عمودا القدرة ──
  function drawCtrl(c, W, H, p, s) {
    const gx0 = 40, gx1 = W - 12, gy0 = 18, gy1 = H - 54;
    const X = q => gx0 + (q / 1.1) * (gx1 - gx0);   // q = Q/Q1
    const Y = v => gy1 - (v / 520) * (gy1 - gy0);
    c.strokeStyle = withAlpha(p.text, .3); c.lineWidth = 1;
    c.beginPath(); c.moveTo(gx0, gy0); c.lineTo(gx0, gy1); c.lineTo(gx1, gy1); c.stroke();
    label(c, 'Δp', gx0 - 4, gy0 + 4, { size: 11, color: p.text2, align: 'right' });
    label(c, 'Q', gx1 - 4, gy1 - 8, { size: 11, color: p.text2, align: 'right' });

    const curve = (fn, u1, col, dash) => {
      c.save(); c.setLineDash(dash || []); c.strokeStyle = col; c.lineWidth = 2; c.beginPath();
      for (let u = 0; u <= u1 + 1e-9; u += u1 / 40) {
        const v = fn(u); const px = X(u), py = Y(v);
        u === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
      }
      c.stroke(); c.restore();
    };
    curve(u => fanDp(u), 1.08, withAlpha(p.badge, .9));                       // منحنى N₁
    curve(u => s.qt * s.qt * FA - FB * u * u, 1.08 * s.qt, withAlpha(p.ok, .9)); // منحنى N₂
    curve(u => DP1 * u * u, 1.08, withAlpha(p.water, .8), [5, 4]);            // SC₁
    curve(u => s.pThr * (u / s.qt) ** 2, s.qt * 1.05, withAlpha(p.bad, .8), [5, 4]); // SC₂ (بعد الخنق)

    const dot = (q, v, col, nm) => {
      c.fillStyle = col; c.beginPath(); c.arc(X(q), Y(v), 4.5, 0, Math.PI * 2); c.fill();
      label(c, nm, X(q), Y(v) - 12, { size: 12, color: col, align: 'center', weight: 800 });
    };
    dot(1, DP1, p.text, 'A');
    if (s.qt < 0.995) { dot(s.qt, s.pThr, p.bad, 'B'); dot(s.qt, s.pSpd, p.ok, 'C'); }
    label(c, 'منحنى المروحة عند السرعة الكاملة', gx1 - 4, gy0 + 8, { size: 10.5, color: p.badge, align: 'right' });

    // عمودا القدرة أسفل المخطط
    const bx = 46, maxw = W * 0.40, bh = 11;
    const bar = (y, w, col, txt) => {
      c.fillStyle = withAlpha(p.text, .07); c.fillRect(bx, y, maxw, bh);
      c.fillStyle = withAlpha(col, .9); c.fillRect(bx, y, Math.max(2, w), bh);
      label(c, txt, bx + maxw + 8, y + bh / 2, { size: 11.5, color: col, align: 'left' });
    };
    bar(H - 42, maxw * s.wThr / P1, p.bad, `خنقًا ${s.wThr.toFixed(0)} W`);
    bar(H - 26, maxw * s.wSpd / P1, p.ok, `بخفض السرعة ${s.wSpd.toFixed(0)} W`);
    label(c, s.diff > 25 ? `توفير ${s.diff.toFixed(0)}%` : 'اخفض التصريف', bx - 6, H - 34,
      { size: 11, color: s.diff > 25 ? p.ok : p.text2, align: 'right' });
  }

  // ── مشهد السيور: طارتان وسير ──
  function drawBelt(c, W, H, p, s) {
    const cy = H * 0.46, maxR = Math.min(W * 0.155, (H - 76) / 2);
    const rF = maxR * dfSl.value / 400, rM = maxR * dmSl.value / 400;
    const cxF = W * 0.30, cxM = W * 0.74, d = cxM - cxF;
    const a = Math.asin(Math.max(-1, Math.min(1, (rF - rM) / d)));
    c.strokeStyle = withAlpha(p.text, .75); c.lineWidth = 4; c.lineCap = 'round';
    for (const sg of [-1, 1]) {
      c.beginPath();
      c.moveTo(cxF + rF * Math.sin(a) * sg, cy + sg * -rF * Math.cos(a));
      c.lineTo(cxM + rM * Math.sin(a) * sg, cy + sg * -rM * Math.cos(a));
      c.stroke();
    }
    wheel(c, cxF, cy, rF, ang, p, p.water);
    wheel(c, cxM, cy, rM, -ang2, p, p.amber);
    arrow(c, cxF, cy - rF - 14, cxF - rF, cy - rF - 14, { color: p.water, head: 5, width: 1.8 });
    arrow(c, cxF, cy - rF - 14, cxF + rF, cy - rF - 14, { color: p.water, head: 5, width: 1.8 });
    label(c, `${dfSl.value} mm`, cxF, cy - rF - 26, { size: 11.5, color: p.water, align: 'center' });
    label(c, `${dmSl.value} mm`, cxM, cy - rM - 16, { size: 11.5, color: p.amber, align: 'center' });
    label(c, 'طارة المروحة', cxF, cy + rF + 16, { size: 12, color: p.text2, align: 'center' });
    label(c, 'طارة المحرك', cxM, cy + rM + 16, { size: 12, color: p.text2, align: 'center' });
    const ok = Math.abs(s.nFan - 815) <= 5;
    label(c, `${s.nFan.toFixed(1)} rpm  ←  ${nmSl.value} rpm`, W / 2, H - 14,
      { size: 13, color: ok ? p.ok : p.text, align: 'center', weight: 800 });
  }

  // دفاعة: إطار + ريش شعاعية
  function wheel(c, cx, cy, R, a, p, col) {
    const k = col || p.badge;
    c.save(); c.translate(cx, cy); c.rotate(a);
    c.strokeStyle = withAlpha(k, .9); c.lineWidth = 2.2;
    c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(0, 0, R * 0.22, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const th = i * Math.PI / 4;
      c.beginPath();
      c.moveTo(Math.cos(th) * R * 0.24, Math.sin(th) * R * 0.24);
      c.lineTo(Math.cos(th + 0.5) * R * 0.95, Math.sin(th + 0.5) * R * 0.95);
      c.stroke();
    }
    c.restore();
  }

  return {
    destroy() {
      clearInterval(missionTimer);
      kit.destroy();
    },
  };
}
