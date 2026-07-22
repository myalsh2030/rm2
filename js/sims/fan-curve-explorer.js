// سائق على منحنى المروحة: نقطة تشغيل تتحرك على منحنى الضغط ـ التصريف (الشكل ٤-٧)
// مع منحنيي القدرة والكفاءة (الشكل ٤-٨) ومؤشر اهتزاز يفضح منطقة عدم الاتزان.
// عقد المحاكيات: كل الألوان من kit.pal — لا hex صلب في هذا الملف.
import { SimKit, label, arrow, withAlpha } from './simkit.js';

// ===== مرجع فيزيائي مأخوذ من مثال الكتاب: 1.5 m³/s عند 100 Pa و900 rpm =====
const N_REF = 900;        // سرعة الدوران المرجعية rpm
const P_SHUT_REF = 135;   // ضغط القفل عند السرعة المرجعية Pa
const Q_MAX_REF = 2.2;    // تصريف السريان الحر عند السرعة المرجعية m³/s

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

// منحنى الضغط كنسبة من ضغط القفل (شكل ٤-٧): A قفل ← B قاع ← C قمة ← D سريان حر
function pPct(q) {
  if (q <= 20) return 100 - 28 * smooth(q / 20);
  if (q <= 50) return 72 + 33 * smooth((q - 20) / 30);
  return 105 * (1 - smooth((q - 50) / 50));
}
// الكفاءة: قمة نحو 80% عند تدفق 55% (شكل ٤-٨، ريش منحنية للخلف)
const effPct = q => 82 * Math.exp(-Math.pow((q - 55) / 28, 2));
// القدرة: صعود إلى قمة عريضة قرب تدفق 68% ثم هبوط طفيف (شكل ٤-٨)
function powPct(q) {
  const r = 12 + 88 * Math.sin(Math.PI * 0.5 * Math.min(q / 68, 1));
  return q > 68 ? r * (1 - 0.13 * (q - 68) / 32) : r;
}
// مؤشر الاهتزاز: أقصاه في قلب منطقة عدم الاتزان (بين B وC)
const vibIdx = q => 8 + 82 * Math.exp(-Math.pow((q - 34) / 13, 2));

function physics(q, n) {
  const k = n / N_REF;
  const pShut = P_SHUT_REF * k * k;   // قانون التشابه: الضغط مع مربع السرعة
  const Qmax = Q_MAX_REF * k;         // والتصريف مع السرعة
  return {
    q, n, pShut, Qmax,
    Q: Qmax * q / 100,
    dp: pShut * pPct(q) / 100,
    ratio: pPct(q),
    eff: effPct(q),
    pow: powPct(q),
    vib: vibIdx(q),
  };
}

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.66 });
  const read = kit.readout();

  const done = new Set();
  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id); pulse = 1; ctx.completeMission(id);
  };

  let pulse = 0;            // وهج عند إنجاز مهمة
  let flash = '';           // رسالة قصيرة أعلى اللوحة
  let flashT = 0;
  let noted = null;         // القراءة المسجّلة
  let lastKey = '';
  const parts = [];         // جسيمات الهواء (محدودة)
  for (let i = 0; i < 24; i++) parts.push({ x: Math.random(), o: Math.random() * 2 - 1 });

  // ===== التحكمات =====
  const qSl = kit.slider({
    label: 'موضع نقطة التشغيل (خنق المخرج)', min: 0, max: 100, step: 1, value: 60,
    unit: '%', fmt: v => v.toFixed(0),
  });
  const nSl = kit.slider({
    label: 'سرعة الدوران', min: 700, max: 1400, step: 10, value: 900,
    unit: 'rpm', fmt: v => v.toFixed(0),
  });

  kit.buttons([
    { label: 'سجّل القراءة 📋', cls: 'ghost', onclick: () => {
        const p = physics(qSl.value, nSl.value);
        noted = p;
        flash = `سُجّل: تصريف ${p.Q.toFixed(2)} — ضغط ${Math.round(p.dp)}`;
        flashT = 2.4;
        if (p.q === 0) complete('shutoff');
      } },
    { label: 'أغلق الخانق تمامًا', cls: 'secondary', onclick: () => qSl.set(0) },
    { label: 'افتح على آخره', cls: 'secondary', onclick: () => qSl.set(100) },
  ]);

  // ===== سحب نقطة التشغيل على اللوحة =====
  let box = { x0: 0, x1: 1 };
  const setFromX = px => {
    const q = Math.round(clamp((px - box.x0) / (box.x1 - box.x0), 0, 1) * 100);
    qSl.set(q);
  };
  let dragging = false;
  const onDown = e => {
    const r = kit.canvas.getBoundingClientRect();
    dragging = true; kit.canvas.setPointerCapture?.(e.pointerId);
    setFromX(e.clientX - r.left);
  };
  const onMove = e => {
    if (!dragging) return;
    const r = kit.canvas.getBoundingClientRect();
    setFromX(e.clientX - r.left);
  };
  const onUp = e => { dragging = false; kit.canvas.releasePointerCapture?.(e.pointerId); };
  kit.canvas.addEventListener('pointerdown', onDown);
  kit.canvas.addEventListener('pointermove', onMove);
  kit.canvas.addEventListener('pointerup', onUp);
  kit.canvas.addEventListener('pointercancel', onUp);

  // ===== حارس المهام: مؤقّت مستقل عن حلقة الرسم (كي لا يتجمّد خارج الشاشة) =====
  let t70 = 0, tCalm = 0, tFree = 0, stage = 0;
  const DWELL = 600; // ms ثبات بطوابع performance.now()
  const guard = setInterval(() => {
    const p = physics(qSl.value, nSl.value);
    const now = performance.now();

    // منطقة عدم الاتزان: تجاوز 70 ثم الهدوء تحت 15
    if (p.vib > 70) {
      if (!t70) t70 = now;
      if (now - t70 > DWELL && stage === 0) {
        stage = 1;
        flash = 'أنت داخل منطقة عدم الاتزان — اخرج منها الآن'; flashT = 2.6;
      }
    } else t70 = 0;
    if (stage === 1 && p.vib < 15) {
      if (!tCalm) tCalm = now;
      if (now - tCalm > DWELL) { stage = 2; complete('unstable'); }
    } else tCalm = 0;

    // نقطة السريان الحر: الضغط لا يتجاوز 2% من ضغط القفل
    if (p.ratio <= 2) {
      if (!tFree) tFree = now;
      if (now - tFree > DWELL) complete('freedel');
    } else tFree = 0;
  }, 120);

  // ===== الرسم =====
  kit.loop((c, dt, t) => {
    const W = kit.W, H = kit.H;
    const p = physics(qSl.value, nSl.value);
    const P = kit.pal;

    // حدود لوحة الرسم البياني (كلها داخل [0..W]×[0..H])
    const x0 = 44, x1 = W - 14, y0 = 46, y1 = H - 34;
    box.x0 = x0; box.x1 = x1;
    const gx = q => x0 + (x1 - x0) * q / 100;
    const gy = v => y1 - (y1 - y0) * clamp(v, 0, 120) / 120; // مقياس 0..120%

    // --- مجرى الهواء العلوي مع الجسيمات ---
    const dY = 10, dH = 22;
    c.fillStyle = withAlpha(P.text, .05);
    c.fillRect(x0, dY, x1 - x0, dH);
    c.strokeStyle = P.line; c.lineWidth = 1;
    c.strokeRect(x0, dY, x1 - x0, dH);
    const spd = 0.06 + 0.5 * p.q / 100;
    const shake = p.vib / 100;
    for (const pt of parts) {
      pt.x += spd * dt;
      if (pt.x > 1) pt.x -= 1;
      const px = x0 + (x1 - x0) * pt.x;
      const py = dY + dH / 2 + pt.o * (dH / 2 - 4) + Math.sin(t * 22 + pt.x * 30) * shake * 5;
      c.fillStyle = withAlpha(shake > 0.7 ? P.bad : P.water, .55 + 0.35 * (p.q / 100));
      c.beginPath(); c.arc(px, clamp(py, dY + 2, dY + dH - 2), 1.9, 0, Math.PI * 2); c.fill();
    }

    // --- المحاور ---
    c.strokeStyle = P.line; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(x0, y0 - 6); c.lineTo(x0, y1); c.lineTo(x1, y1); c.stroke();
    for (let v = 0; v <= 120; v += 20) {
      const y = gy(v);
      c.strokeStyle = withAlpha(P.text, .07);
      c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
      label(c, String(v), x0 - 6, y, { size: 10, color: P.text2 });
    }
    label(c, 'معدل السريان', x1, y1 + 16, { size: 11.5, color: P.text2, align: 'right' });
    label(c, '٪', x0 - 6, y0 - 14, { size: 11, color: P.text2 });

    // --- منطقة عدم الاتزان (بين B وC) ---
    const bx = gx(20), cx2 = gx(50);
    c.fillStyle = withAlpha(P.bad, .13);
    c.beginPath();
    c.ellipse((bx + cx2) / 2, (gy(pPct(20)) + gy(pPct(50))) / 2, (cx2 - bx) / 2 + 6,
      Math.abs(gy(pPct(20)) - gy(pPct(50))) / 2 + 16, -0.25, 0, Math.PI * 2);
    c.fill();
    label(c, 'منطقة عدم الاتزان', (bx + cx2) / 2, y0 - 12, { size: 10.5, color: P.bad, align: 'center' });

    // --- المنحنيات الثلاثة ---
    const curve = (fn, color, width) => {
      c.strokeStyle = color; c.lineWidth = width; c.lineJoin = 'round';
      c.beginPath();
      for (let q = 0; q <= 100; q += 1) {
        const X = gx(q), Y = gy(fn(q));
        q === 0 ? c.moveTo(X, Y) : c.lineTo(X, Y);
      }
      c.stroke();
    };
    c.setLineDash([5, 4]);
    curve(powPct, withAlpha(P.amber, .8), 1.6);
    curve(effPct, withAlpha(P.ok, .8), 1.6);
    c.setLineDash([]);
    curve(pPct, P.water, 2.6);

    // --- نقاط A و B و C و D ---
    const marks = [[0, 'A قفل'], [20, 'B'], [50, 'C'], [100, 'D حر']];
    for (const [q, nm] of marks) {
      const X = gx(q), Y = gy(pPct(q));
      c.fillStyle = withAlpha(P.text, .75);
      c.beginPath(); c.arc(X, Y, 3, 0, Math.PI * 2); c.fill();
      label(c, nm, X, Y - 12, { size: 10, color: P.text2, align: 'center' });
    }

    // --- نقطة التشغيل ---
    const opX = gx(p.q), opY = gy(p.ratio);
    c.strokeStyle = withAlpha(P.text, .25); c.lineWidth = 1;
    c.setLineDash([3, 3]);
    c.beginPath(); c.moveTo(opX, opY); c.lineTo(opX, y1); c.stroke();
    c.beginPath(); c.moveTo(opX, opY); c.lineTo(x0, opY); c.stroke();
    c.setLineDash([]);
    const hot = p.vib > 70;
    const glow = hot ? 4 + Math.sin(t * 14) * 2.5 : (pulse > 0 ? 4 + 6 * pulse : 3);
    c.fillStyle = hot ? P.bad : (pulse > 0 ? P.ok : P.amber);
    c.beginPath(); c.arc(opX, opY, 5.5 + glow * 0.35, 0, Math.PI * 2); c.fill();
    c.strokeStyle = withAlpha(hot ? P.bad : P.amber, .35);
    c.lineWidth = 2;
    c.beginPath(); c.arc(opX, opY, 9 + glow, 0, Math.PI * 2); c.stroke();

    // --- القراءة المسجّلة ---
    if (noted) {
      const nX = gx(noted.q), nY = gy(noted.ratio);
      c.strokeStyle = withAlpha(P.badge, .9); c.lineWidth = 1.6;
      c.beginPath(); c.arc(nX, nY, 7, 0, Math.PI * 2); c.stroke();
    }

    // --- شريط مؤشر الاهتزاز أسفل يمين ---
    const bw = Math.min(120, (x1 - x0) * 0.42), bh = 7;
    const bX = x1 - bw, bY = y1 + 24;
    c.fillStyle = withAlpha(P.text, .1);
    c.fillRect(bX, bY, bw, bh);
    c.fillStyle = p.vib > 70 ? P.bad : (p.vib < 15 ? P.ok : P.amber);
    c.fillRect(bX, bY, bw * clamp(p.vib, 0, 100) / 100, bh);
    label(c, 'اهتزاز', bX - 8, bY + bh / 2, { size: 10.5, color: P.text2 });

    // --- سهم تلميح عند القفل ---
    if (p.q === 0 && !done.has('shutoff'))
      arrow(c, opX + 46, opY + 26, opX + 8, opY + 6, { color: P.amber });

    // --- رسالة عابرة ---
    if (flashT > 0) {
      flashT -= dt;
      label(c, flash, W / 2, y0 - 30, { size: 12, color: P.ok, align: 'center' });
    } else if (stage === 1) {
      label(c, 'اخرج من المنطقة المهتزّة', W / 2, y0 - 30, { size: 12, color: P.bad, align: 'center' });
    }
    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.2);

    // --- القراءات الحية ---
    const key = `${p.q}|${p.n}`;
    if (key !== lastKey) {
      lastKey = key;
      read.set([
        { label: 'التصريف Q', value: `${p.Q.toFixed(2)} m³/s`, color: P.water },
        { label: 'الضغط الاستاتيكي', value: `${p.dp.toFixed(0)} Pa`, color: P.water2 },
        { label: 'من ضغط القفل', value: `${p.ratio.toFixed(1)} %`, color: P.badge },
        { label: 'الكفاءة', value: `${p.eff.toFixed(0)} %`, color: P.ok },
        { label: 'القدرة', value: `${p.pow.toFixed(0)} %`, color: P.amber },
        { label: 'الاهتزاز', value: `${p.vib.toFixed(0)}`, color: p.vib > 70 ? P.bad : P.text2 },
      ]);
    }
  });

  return {
    destroy() {
      clearInterval(guard);
      kit.canvas.removeEventListener('pointerdown', onDown);
      kit.canvas.removeEventListener('pointermove', onMove);
      kit.canvas.removeEventListener('pointerup', onUp);
      kit.canvas.removeEventListener('pointercancel', onUp);
      kit.destroy();
    },
  };
}
