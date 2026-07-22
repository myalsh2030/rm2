// مروحتان: توالٍ أم توازٍ؟ — منحنى المروحة ومنحنى الشبكة ونقطة التشغيل
// النموذج من الوحدة الرابعة (نظري) والوحدة الثانية (عملي):
//   التوالي: الضغوط تُجمع عند تصريف ثابت      p_t = Σp   و   Q_t = ثابت
//   التوازي: التصاريف تُجمع عند ضغط ثابت      Q_c = Qa + Qb
// معايرة المروحة الواحدة على شكل (٢-١٤) العملي: 900 Pa عند 60×10³ m³/h،
// والمروحتان بالتوازي تعطيان 120×10³ m³/h عند الضغط نفسه.
//   p1(q) = 1500·n² − q²/6      [q بوحدة 10³ m³/h ، p بوحدة Pa]
import { SimKit, label, arrow, withAlpha } from './simkit.js';

const P0 = 1500;      // ضغط القفل للمروحة الواحدة عند السرعة الاسمية (Pa)
const K = 1 / 6;      // معامل انحدار منحنى المروحة
const QMAX = 220;     // مدى محور التصريف (10³ m³/h)

// ضغط المروحة الواحدة عند تصريف q وسرعة نسبية n
const pOne = (q, n) => P0 * n * n - K * q * q;
// المنحنى الناتج حسب الوصلة
function pComb(q, n, mode, solo) {
  if (mode === 'series' && !solo) return 2 * pOne(q, n);
  if (mode === 'parallel' && !solo) return pOne(q / 2, n);
  return pOne(q, n);
}
// نقطة التشغيل: تقاطع R·q² مع المنحنى الناتج (حل مغلق)
function solveQ(R, n, mode, solo) {
  let kEff = K, mult = 1;
  if (mode === 'series' && !solo) { mult = 2; kEff = K; }
  else if (mode === 'parallel' && !solo) { mult = 1; kEff = K / 4; }
  return Math.sqrt(mult * P0 * n * n / (R + mult * kEff));
}

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.68 });
  const read = kit.readout();

  let mode = 'single';   // single | series | parallel — الافتراضي مروحة واحدة
  let solo = false;      // مروحة معطّلة؟
  let pulse = 0;
  let msg = '';
  let msgT = 0;
  let lastKey = '';
  const done = new Set();
  const parts = [];      // جسيمات الهواء (محدودة)
  for (let i = 0; i < 24; i++) parts.push({ u: Math.random(), lane: i % 2 });

  const complete = (id, txt) => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id);
    pulse = 1;
    msg = txt; msgT = performance.now();
    ctx.completeMission(id);
  };

  // ═══ التحكمات ═══
  const modeBtns = kit.buttons([
    { label: 'مروحة واحدة', onclick: () => setMode('single') },
    { label: 'على التوالي', onclick: () => setMode('series') },
    { label: 'على التوازي', onclick: () => setMode('parallel') },
  ]);
  function setMode(m) {
    mode = m;
    if (m !== 'parallel') solo = false;
    paintMode();
  }
  const paintMode = () => {
    const order = ['single', 'series', 'parallel'];
    modeBtns.forEach((b, i) => { b.className = `btn sm ${order[i] === mode ? '' : 'secondary'}`; });
    soloBtn.disabled = mode !== 'parallel';
    soloBtn.textContent = solo ? 'أعِد تشغيل المروحة b' : 'عطّل المروحة b';
  };

  const rSl = kit.slider({
    label: 'انحدار الشبكة R', min: 0.002, max: 0.25, step: 0.002, value: 0.02,
    fmt: v => v.toFixed(3),
  });
  const nSl = kit.slider({
    label: 'سرعة المروحتين n', min: 0.7, max: 1.1, step: 0.01, value: 1,
    fmt: v => v.toFixed(2),
  });

  const [soloBtn, checkBtn] = kit.buttons([
    { label: 'عطّل المروحة b', cls: 'secondary', onclick: () => { if (mode === 'parallel') { solo = !solo; paintMode(); } } },
    {
      label: 'تحقّق من جمع الضغوط', cls: 'ghost',
      onclick: () => {
        if (mode !== 'series' || solo) { msg = 'انتقل إلى وضع التوالي أولًا'; msgT = performance.now(); return; }
        const n = nSl.value, R = rSl.value;
        const q = solveQ(R, n, 'series', false);
        const pa = pOne(q, n), pOp = pComb(q, n, 'series', false);
        const err = Math.abs(pOp - (pa + pa)) / pOp;
        if (err <= 0.03) complete('series', `مطابق: ${Math.round(pa)} + ${Math.round(pa)} = ${Math.round(pOp)} Pa`);
      },
    },
  ]);
  kit.buttons([{
    label: 'مثال الكتاب: مروحة واحدة عند نقطة الشغل 📖', cls: 'ghost',
    onclick: () => { setMode('single'); rSl.set(0.25); nSl.set(1); },
  }]);
  paintMode();

  // ═══ منطق المهام — مؤقّت مستقل عن حلقة الرسم ═══
  const missionTimer = setInterval(() => {
    const n = nSl.value, R = rSl.value;
    const qSingle = solveQ(R, n, 'single', false);
    if (mode === 'parallel') {
      const qPar = solveQ(R, n, 'parallel', false);
      const ratio = qPar / qSingle;
      if (!solo && ratio < 1.5) complete('steep15', `الشبكة حادة: الناتج ${ratio.toFixed(2)} ضعف فقط`);
      if (!solo && ratio >= 1.9) complete('flat19', `الشبكة مسطّحة: الناتج ${ratio.toFixed(2)} ضعف`);
      if (solo) {
        const frac = qSingle / qPar;
        if (frac > 0.5) complete('failone', `المروحة الباقية تعطي ${(frac * 100).toFixed(0)}% من التصريف`);
      }
    }
  }, 220);

  // ═══ الرسم ═══
  kit.loop((c, dt, t) => {
    const W = kit.W, H = kit.H;
    const n = nSl.value, R = rSl.value;
    const q = solveQ(R, n, mode, solo);
    const pOp = pComb(q, n, mode, solo);
    const qSingle = solveQ(R, n, 'single', false);
    const pMax = mode === 'series' && !solo ? 4000 : 2000;

    // إطار المخطط — كل الإحداثيات داخل [0..W]×[0..H]
    const mL = 46, mR = 12, mT = 44, mB = 30;
    const gx = mL, gy = mT, gw = Math.max(60, W - mL - mR), gh = Math.max(60, H - mT - mB);
    const X = v => gx + (v / QMAX) * gw;
    const Y = v => gy + gh - Math.max(0, Math.min(1, v / pMax)) * gh;

    // شبكة خلفية
    c.strokeStyle = withAlpha(kit.pal.text, .08); c.lineWidth = 1;
    for (let v = 0; v <= QMAX; v += 40) { c.beginPath(); c.moveTo(X(v), gy); c.lineTo(X(v), gy + gh); c.stroke(); }
    const pStep = pMax / 5;
    for (let v = 0; v <= pMax; v += pStep) { c.beginPath(); c.moveTo(gx, Y(v)); c.lineTo(gx + gw, Y(v)); c.stroke(); }

    // محاور
    c.strokeStyle = withAlpha(kit.pal.text, .5); c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx, gy + gh); c.lineTo(gx + gw, gy + gh); c.stroke();
    for (let v = 0; v <= QMAX; v += 40) label(c, String(v), X(v), gy + gh + 12, { size: 10.5, align: 'center' });
    for (let v = 0; v <= pMax; v += pStep) label(c, String(Math.round(v)), gx - 6, Y(v), { size: 10.5, align: 'right' });
    label(c, 'التصريف ×10³ m³/h', gx + gw, gy + gh + 24, { size: 11, align: 'right' });
    label(c, 'الضغط Pa', gx + 4, gy - 10, { size: 11, align: 'left' });

    // منحنى المروحة الواحدة
    curve(c, X, Y, qq => pOne(qq, n), withAlpha(kit.pal.water, .95), 2.2);
    // المنحنى الناتج للوصلة
    if (mode !== 'single' && !solo)
      curve(c, X, Y, qq => pComb(qq, n, mode, false), kit.pal.badge, 3);
    // منحنى الشبكة
    curve(c, X, Y, qq => R * qq * qq, kit.pal.amber, 2.2);

    // نقطة تشغيل المروحة الواحدة (مرجع المقارنة) في وضع التوازي
    if (mode === 'parallel') {
      const py = Y(R * qSingle * qSingle);
      c.fillStyle = withAlpha(kit.pal.water, .9);
      c.beginPath(); c.arc(X(qSingle), py, 4.5, 0, Math.PI * 2); c.fill();
      c.strokeStyle = withAlpha(kit.pal.water, .45); c.setLineDash([4, 4]); c.lineWidth = 1;
      c.beginPath(); c.moveTo(X(qSingle), py); c.lineTo(X(qSingle), gy + gh); c.stroke();
      c.setLineDash([]);
    }

    // نقطة التشغيل الفعلية
    const ox = X(q), oy = Y(pOp);
    c.strokeStyle = withAlpha(kit.pal.ok, .5); c.setLineDash([5, 5]); c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(gx, oy); c.lineTo(ox, oy); c.lineTo(ox, gy + gh); c.stroke();
    c.setLineDash([]);
    c.fillStyle = kit.pal.ok;
    c.beginPath(); c.arc(ox, oy, pulse > 0 ? 6 + 4 * pulse : 6, 0, Math.PI * 2); c.fill();
    label(c, 'C', ox, oy - 15, { size: 12, color: kit.pal.ok, align: 'center', weight: 800 });

    // ═══ مخطط المجرى الصغير أعلى اليسار (داخل الحدود) ═══
    const dw = Math.min(150, gw * 0.42), dh = 26;
    const dx = gx + 6, dy0 = 6;
    c.strokeStyle = withAlpha(kit.pal.text, .45); c.lineWidth = 1.4;
    c.strokeRect(dx, dy0, dw, dh);
    const boxW = 13, boxH = mode === 'parallel' ? 9 : 15;
    const drawFan = (fx, fy, alive) => {
      c.fillStyle = alive ? withAlpha(kit.pal.water2, .85) : withAlpha(kit.pal.bad, .8);
      c.fillRect(fx - boxW / 2, fy - boxH / 2, boxW, boxH);
    };
    if (mode === 'parallel') {
      drawFan(dx + dw * 0.45, dy0 + dh * 0.28, true);
      drawFan(dx + dw * 0.45, dy0 + dh * 0.72, !solo);
    } else if (mode === 'series') {
      drawFan(dx + dw * 0.35, dy0 + dh / 2, true);
      drawFan(dx + dw * 0.62, dy0 + dh / 2, true);
    } else {
      drawFan(dx + dw * 0.5, dy0 + dh / 2, true);
    }
    // جسيمات الهواء داخل المجرى — سرعتها تتبع التصريف
    const spd = 0.12 + (q / QMAX) * 0.75;
    c.fillStyle = withAlpha(kit.pal.water, .8);
    for (const p of parts) {
      p.u += dt * spd * (p.lane === 1 && mode === 'parallel' && solo ? 0.15 : 1);
      if (p.u > 1) p.u -= 1;
      const py = mode === 'parallel' ? dy0 + dh * (p.lane === 0 ? 0.28 : 0.72) : dy0 + dh * (0.35 + 0.3 * p.lane);
      c.fillRect(dx + p.u * dw, py - 1, 3, 2);
    }
    arrow(c, dx + dw + 4, dy0 + dh / 2, dx + dw + 22, dy0 + dh / 2, { color: kit.pal.amber, width: 2, head: 5 });

    // عنوان الوضع
    const title = mode === 'single' ? 'مروحة واحدة'
      : mode === 'series' ? 'مروحتان على التوالي — الضغوط تُجمع'
        : solo ? 'التوازي — المروحة b متوقفة' : 'مروحتان على التوازي — التصاريف تُجمع';
    label(c, title, gx + gw, 14, { size: 12.5, color: kit.pal.text, align: 'right' });

    if (mode === 'parallel' && !solo) {
      const ratio = q / qSingle;
      label(c, `الناتج = ${ratio.toFixed(2)} × تصريف مروحة واحدة`, gx + gw, 30,
        { size: 12, color: ratio >= 1.9 ? kit.pal.ok : ratio < 1.5 ? kit.pal.bad : kit.pal.amber, align: 'right' });
    } else if (mode === 'series' && !solo) {
      label(c, `${Math.round(pOne(q, n))} + ${Math.round(pOne(q, n))} = ${Math.round(pOp)} Pa`, gx + gw, 30,
        { size: 12, color: kit.pal.badge, align: 'right' });
    } else if (mode === 'parallel' && solo) {
      label(c, `الباقي ${((q / solveQ(R, n, 'parallel', false)) * 100).toFixed(0)}% من تصريف المروحتين`, gx + gw, 30,
        { size: 12, color: kit.pal.ok, align: 'right' });
    }

    // رسالة إنجاز مؤقتة (طوابع زمنية لا تراكم dt)
    if (msg && performance.now() - msgT < 3200)
      label(c, '🏆 ' + msg, gx + gw / 2, gy + gh - 10, { size: 12.5, color: kit.pal.ok, align: 'center' });
    else if (msg && performance.now() - msgT >= 3200) msg = '';

    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.4);

    // ═══ القراءات ═══
    const key = `${mode}|${solo}|${R}|${n}`;
    if (key !== lastKey) {
      lastKey = key;
      read.set([
        { label: 'التصريف Q', value: `${(q * 1000).toFixed(0)} m³/h`, color: kit.pal.water },
        { label: 'الضغط عند C', value: `${Math.round(pOp)} Pa`, color: kit.pal.badge },
        { label: 'مروحة واحدة', value: `${(qSingle * 1000).toFixed(0)} m³/h`, color: kit.pal.text2 },
        { label: 'النسبة', value: `${(q / qSingle).toFixed(2)}×`, color: kit.pal.amber },
      ]);
    }
  });

  return {
    destroy() {
      clearInterval(missionTimer);
      kit.destroy();
    },
  };
}

// رسم منحنى p(q) على المخطط ضمن الحدود
function curve(c, X, Y, fn, color, width) {
  c.save();
  c.strokeStyle = color; c.lineWidth = width; c.lineJoin = 'round';
  c.beginPath();
  let started = false;
  for (let i = 0; i <= 110; i++) {
    const qq = (i / 110) * QMAX;
    const p = fn(qq);
    if (p < 0) break;
    const x = X(qq), y = Y(p);
    if (!started) { c.moveTo(x, y); started = true; } else c.lineTo(x, y);
  }
  c.stroke();
  c.restore();
}
