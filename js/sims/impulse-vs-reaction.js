// أين يهبط الضغط؟ الدفع مقابل رد الفعل
// توربين واحد بمقطع مفتوح: فوهة ثم صفّ ريش، ومنحنى ضغط تحت الرسم يبيّن أين يقع الهبوط.
// الفيزياء من تفريغ th07:
//   • عجلة بلتون (دفع): «ضغط المائع المتدفق للعجلة الدوارة يبقى ثابتًا» ← كل الهبوط في الفوهة.
//   • رد الفعل (فرانسيس/كابلن): «يحدث فيه جزء كبير من انخفاض الضغط بداخل العجلة الدوارة».
//   • السرعة المماسية: V = π·D·N/60
//   • التوربين يعكس اتجاه الطاقة: مائع ← شغل دوران؛ وعكسه (مضخة) شغل ← مائع.
// كل الألوان من kit.pal حصرًا.
import { SimKit, label, arrow, withAlpha } from './simkit.js';

const RHO = 1000;      // كثافة الماء kg/m³
const G = 9.81;        // m/s²
const P_OUT = 1;       // ضغط المخرج bar (جو واحد)
const D_WHEEL = 0.6;   // قطر العجلة m
const Q = 0.5;         // التصريف m³/s
const ETA_P = 0.75;    // كفاءة الآلة عند تشغيلها مضخة

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.66 });
  const read = kit.readout();

  let mode = 'turbine';  // 'turbine' أو 'pump'
  let pulse = 0;
  let bladePhase = 0;
  let lastKey = '';
  const done = new Set();
  const hold = {};

  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id);
    pulse = 1;
    ctx.completeMission(id);
  };

  // مدة ثبات بطوابع performance.now — لا بتراكم dt
  const held = (key, cond, ms) => {
    const now = performance.now();
    if (!cond) { hold[key] = 0; return false; }
    if (!hold[key]) { hold[key] = now; return false; }
    return now - hold[key] >= ms;
  };

  // ===== التحكمات =====
  const p1Sl = kit.slider({
    label: 'ضغط الدخول P₁', min: 2, max: 20, step: 0.5, value: 8, unit: 'bar',
    fmt: v => v.toFixed(1),
  });
  // درجة رد الفعل R = نصيب الريش من هبوط الضغط الكلي
  const rSl = kit.slider({
    label: 'نصيب الريش من الهبوط R', min: 0, max: 0.7, step: 0.05, value: 0.25, unit: '%',
    fmt: v => Math.round(v * 100),
  });
  const nSl = kit.slider({
    label: 'سرعة الدوران N', min: 200, max: 1500, step: 10, value: 600, unit: 'rpm',
  });

  const modeBtns = kit.buttons([
    { label: 'توربين (طاقة خارجة)', onclick: () => { mode = 'turbine'; paintMode(); } },
    { label: 'اعكس: مضخة (طاقة داخلة)', onclick: () => { mode = 'pump'; paintMode(); } },
  ]);
  const paintMode = () => {
    modeBtns[0].className = `btn sm ${mode === 'turbine' ? '' : 'secondary'}`;
    modeBtns[1].className = `btn sm ${mode === 'pump' ? '' : 'secondary'}`;
  };
  paintMode();

  kit.buttons([
    { label: 'اضبط كعجلة بلتون 📖', cls: 'ghost', onclick: () => { rSl.set(0); mode = 'turbine'; paintMode(); } },
    { label: 'اضبط كتوربين فرانسيس 📖', cls: 'ghost', onclick: () => { rSl.set(0.5); mode = 'turbine'; paintMode(); } },
  ]);

  // ===== حسابات مشتركة =====
  const physics = () => {
    const p1 = p1Sl.value, R = rSl.value, N = nSl.value;
    const dPtot = Math.max(0.01, p1 - P_OUT);        // bar
    const dPnoz = dPtot * (1 - R);                    // هبوط الفوهة bar
    const dPbl = dPtot * R;                           // هبوط الريش bar
    const pMid = p1 - dPnoz;                          // الضغط بين الفوهة والريش
    const vJet = Math.sqrt(2 * dPnoz * 1e5 / RHO);    // سرعة النفث m/s
    const u = Math.PI * D_WHEEL * N / 60;             // السرعة المماسية m/s (معادلة الكتاب)
    // قدرة التوربين: ρ·Q·u·(V−u) — تنعدم عند u ≥ V
    const pOut = RHO * Q * u * Math.max(0, vJet - u) / 1000;   // kW
    const H = dPtot * 1e5 / (RHO * G);                // العلو المكافئ m
    const pIn = RHO * G * H * Q / (1000 * ETA_P);     // قدرة المضخة الداخلة kW
    return { p1, R, N, dPtot, dPnoz, dPbl, pMid, vJet, u, pOut, H, pIn };
  };

  // ===== منطق المهام في مؤقّت مستقل عن حلقة الرسم =====
  const timer = setInterval(() => {
    const s = physics();
    const bladeShare = s.dPbl / s.dPtot;
    if (mode === 'turbine' && held('noz', bladeShare < 0.05, 700)) complete('nozzle-drop');
    if (mode === 'turbine' && held('bld', bladeShare >= 0.40, 700)) complete('blade-drop');
    if (held('rev', mode === 'pump', 900)) complete('reverse');
  }, 200);

  // جسيمات محدودة (٢٨)
  const parts = Array.from({ length: 28 }, () => ({ p: Math.random(), o: (Math.random() - 0.5) * 2 }));

  kit.loop((c, dt, t) => {
    const W = kit.W, H = kit.H, P = kit.pal;
    const s = physics();
    const isImp = s.R < 0.05;

    // ===== هندسة اللوحة (كلها داخل [0..W]×[0..H]) =====
    const x0 = W * 0.06;              // مدخل
    const xa = W * 0.32;              // بداية الفوهة
    const xb = W * 0.46;              // نهاية الفوهة
    const xc = W * 0.64;              // نهاية صف الريش
    const x4 = W * 0.94;              // مخرج
    const cy = H * 0.26;              // محور المجرى
    const rBig = H * 0.13;            // نصف ارتفاع المجرى قبل الفوهة
    const rSml = H * 0.055;           // نصف ارتفاع عنق الفوهة

    // ===== المجرى =====
    c.strokeStyle = withAlpha(P.text, .5); c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x0, cy - rBig); c.lineTo(xa, cy - rBig); c.lineTo(xb, cy - rSml);
    c.stroke();
    c.beginPath();
    c.moveTo(x0, cy + rBig); c.lineTo(xa, cy + rBig); c.lineTo(xb, cy + rSml);
    c.stroke();
    c.beginPath();
    c.moveTo(xc, cy - rBig); c.lineTo(x4, cy - rBig);
    c.moveTo(xc, cy + rBig); c.lineTo(x4, cy + rBig);
    c.stroke();

    // ملء المائع (شدة اللون تتبع الضغط المحلي)
    const fill = (xL, xR, yT, yB, p) => {
      const a = 0.18 + 0.55 * Math.min(1, p / 20);
      c.fillStyle = withAlpha(P.water, a);
      c.beginPath(); c.moveTo(xL, yT); c.lineTo(xR, yT); c.lineTo(xR, yB); c.lineTo(xL, yB);
      c.closePath(); c.fill();
    };
    fill(x0, xa, cy - rBig, cy + rBig, s.p1);
    fill(xa, xb, cy - rBig * 0.9, cy + rBig * 0.9, (s.p1 + s.pMid) / 2);
    fill(xb, xc, cy - rSml, cy + rSml, s.pMid);
    fill(xc, x4, cy - rBig, cy + rBig, P_OUT);

    // ===== صف الريش المتحرك =====
    const dir = mode === 'turbine' ? 1 : -1;
    bladePhase = (bladePhase + dir * dt * (s.N / 240)) % 1;
    const nB = 6, span = (xc - xb) / nB;
    c.strokeStyle = P.amber; c.lineWidth = 3.5; c.lineCap = 'round';
    for (let i = 0; i < nB; i++) {
      const bx = xb + ((i + (bladePhase % 1) + 1) % nB) * span + span * 0.5;
      c.beginPath();
      c.moveTo(bx - 5, cy - rBig * 0.8);
      c.quadraticCurveTo(bx + 8 * dir, cy, bx - 5, cy + rBig * 0.8);
      c.stroke();
    }
    c.strokeStyle = withAlpha(P.amber, .35); c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(xb, cy - rBig * 0.9); c.lineTo(xb, cy + rBig * 0.9);
    c.moveTo(xc, cy - rBig * 0.9); c.lineTo(xc, cy + rBig * 0.9); c.stroke();

    // ===== الجسيمات =====
    const speedNorm = Math.min(1.6, s.vJet / 45);
    c.fillStyle = withAlpha(P.water2, .95);
    for (const q of parts) {
      q.p += dir * dt * (0.12 + speedNorm * 0.35);
      if (q.p > 1) q.p -= 1; if (q.p < 0) q.p += 1;
      const px = x0 + q.p * (x4 - x0);
      let half = rBig;
      if (px > xa && px < xb) half = rBig - (rBig - rSml) * (px - xa) / (xb - xa);
      else if (px >= xb && px <= xc) half = rSml;
      const py = cy + q.o * half * 0.8;
      const rr = px >= xb && px <= xc ? 2.6 : 2;
      c.beginPath(); c.arc(px, py, rr, 0, Math.PI * 2); c.fill();
    }

    // ===== وسوم فوق المجرى =====
    label(c, 'الفوهة', (xa + xb) / 2, cy - rBig - 12, { size: 12, color: P.text2, align: 'center' });
    label(c, 'الريش الدوّارة', (xb + xc) / 2, cy - rBig - 12, { size: 12, color: P.amber, align: 'center' });

    // ===== سهم الطاقة على المحور =====
    const sy = cy + rBig + 22;
    const shx = (xb + xc) / 2;
    c.strokeStyle = withAlpha(P.text, .45); c.lineWidth = 2;
    c.beginPath(); c.moveTo(shx, cy + rBig * 0.9); c.lineTo(shx, sy - 6); c.stroke();
    if (mode === 'turbine') {
      arrow(c, shx, sy, shx + W * 0.14, sy, { color: P.ok });
      label(c, `قدرة خارجة ${s.pOut.toFixed(0)} kW`, shx + W * 0.15, sy, { size: 12, color: P.ok, align: 'left' });
    } else {
      arrow(c, shx + W * 0.14, sy, shx, sy, { color: P.bad });
      label(c, `قدرة داخلة ${s.pIn.toFixed(0)} kW`, shx + W * 0.15, sy, { size: 12, color: P.bad, align: 'left' });
    }

    // ===== منحنى الضغط أسفل اللوحة =====
    const gT = H * 0.62, gB = H * 0.92;
    const pMax = 21;
    const yOf = p => gB - (p / pMax) * (gB - gT);
    c.strokeStyle = withAlpha(P.text, .25); c.lineWidth = 1;
    c.beginPath(); c.moveTo(x0, gB); c.lineTo(x4, gB); c.stroke();
    c.setLineDash([4, 5]); c.strokeStyle = withAlpha(P.text, .18);
    c.beginPath(); c.moveTo(x0, gT); c.lineTo(x4, gT); c.stroke();
    c.setLineDash([]);

    // مناطق: فوهة / ريش
    c.fillStyle = withAlpha(P.badge, .10);
    c.fillRect(xa, gT, xb - xa, gB - gT);
    c.fillStyle = withAlpha(P.amber, .10);
    c.fillRect(xb, gT, xc - xb, gB - gT);

    c.strokeStyle = P.water2; c.lineWidth = 3; c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(x0, yOf(s.p1));
    c.lineTo(xa, yOf(s.p1));
    c.lineTo(xb, yOf(s.pMid));
    c.lineTo(xc, yOf(P_OUT));
    c.lineTo(x4, yOf(P_OUT));
    c.stroke();

    // نقاط القياس الثلاث
    const pts = [[xa, s.p1], [xb, s.pMid], [xc, P_OUT]];
    for (const [px, pv] of pts) {
      c.fillStyle = P.water2;
      c.beginPath(); c.arc(px, yOf(pv), 4, 0, Math.PI * 2); c.fill();
      label(c, `${pv.toFixed(1)}`, px, yOf(pv) - 13, { size: 11.5, color: P.water2, align: 'center' });
    }
    label(c, 'الضغط bar', x0 - 2, gT - 10, { size: 11.5, color: P.text2, align: 'left' });

    // شريط نصيب الريش
    const share = s.dPbl / s.dPtot;
    const shareCol = share < 0.05 ? P.ok : share >= 0.40 ? P.badge : P.text2;
    label(c, `نصيب الريش من الهبوط: ${Math.round(share * 100)}%`, x4, gT - 10,
      { size: 12, color: shareCol, align: 'right' });

    // شارة النوع + وميض الإنجاز
    const badge = isImp ? '⚙️ سلوك دفع — الضغط ثابت عبر الريش'
      : share >= 0.40 ? '💧 سلوك رد فعل — هبوط كبير داخل العجلة'
        : 'حالة وسطى — لا دفع خالص ولا رد فعل واضح';
    label(c, badge, W / 2, H * 0.545, { size: 12.5, color: pulse > 0 ? P.ok : P.text2, align: 'center' });
    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.2);

    // ===== القراءات =====
    const key = `${mode}|${s.p1}|${s.R}|${s.N}`;
    if (key !== lastKey) {
      lastKey = key;
      read.set([
        { label: 'الهبوط الكلي', value: `${s.dPtot.toFixed(1)} bar`, color: P.water },
        { label: 'هبوط الفوهة', value: `${s.dPnoz.toFixed(2)} bar`, color: P.badge },
        { label: 'هبوط الريش', value: `${s.dPbl.toFixed(2)} bar`, color: P.amber },
        { label: 'سرعة النفث', value: `${s.vJet.toFixed(1)} m/s`, color: P.water2 },
        { label: 'السرعة المماسية u', value: `${s.u.toFixed(1)} m/s`, color: P.text2 },
        mode === 'turbine'
          ? { label: 'القدرة', value: `${s.pOut.toFixed(0)} kW خارجة`, color: P.ok }
          : { label: 'القدرة', value: `${s.pIn.toFixed(0)} kW داخلة`, color: P.bad },
      ]);
    }
  });

  return {
    destroy() {
      clearInterval(timer);
      kit.destroy();
    },
  };
}
