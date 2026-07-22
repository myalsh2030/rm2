// الحجم الميت: مخطط الضغط–الحجم والكفاءة الحجمية — شكل (٦-٩) وشكل (٣-١١)
// المعادلات من الكتاب حرفيًا:
//   η_vol = 1 + C − C·(P₂/P₁)^(1/n)          … الكفاءة الحجمية النظرية
//   الشغل ∝ n/(n−1)·[(P₂/P₁)^((n−1)/n) − 1]  … شغل الانضغاط البوليتروبي
// الألوان كلها من kit.pal (ممنوع hex صلب — لئلا ينكسر الوضع الفاتح).
import { SimKit, label, arrow, withAlpha } from './simkit.js';

const PS = 1;    // ضغط السحب المرجعي (bar)
const PD = 16;   // ضغط الطرد في الوضع ثنائي المرحلة (bar)
const NP = 22;   // سقف الجسيمات — الجوال المتواضع هو المعيار

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.66 });
  const read = kit.readout();
  const done = new Set();
  let pulse = 0, mode = 'single', rec3 = null, rec6 = null, stroke = 0;

  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id); pulse = 1; ctx.completeMission(id);
  };

  // ===== شرح مختصر فوق التحكمات =====
  const note = document.createElement('div');
  note.className = 'sim-row';
  note.innerHTML =
    'الغاز الذي يبقى محبوسًا فوق المكبس عند نهاية الطرد اسمه ' +
    '<span class="term">الحجم الميت <i>Clearance Volume</i></span>، ونسبته إلى حجم المشوار هي ' +
    '<span class="term">نسبة الخلوص <i>Clearance Ratio</i></span>. هذا الغاز يتمدد في شوط السحب فيسرق جزءًا من الشحنة الجديدة ← ' +
    'وهنا تهبط <span class="term">الكفاءة الحجمية <i>Volumetric Efficiency</i></span>.';
  kit.controls.append(note);

  // ===== المنزلقات =====
  const cSl  = kit.slider({ label: 'نسبة الخلوص C', min: 0, max: 12, step: 0.5, value: 4, unit: '%', fmt: v => v.toFixed(1) });
  const rSl  = kit.slider({ label: 'نسبة الانضغاط P₂/P₁', min: 1.5, max: 40, step: 0.1, value: 3, fmt: v => v.toFixed(1) });
  const nSl  = kit.slider({ label: 'الأس البوليتروبي n', min: 1.1, max: 1.4, step: 0.01, value: 1.2, fmt: v => v.toFixed(2) });
  const piSl = kit.slider({ label: 'الضغط البيني (وضع المرحلتين)', min: 1.5, max: 15, step: 0.1, value: 9, unit: 'bar', fmt: v => v.toFixed(1) });

  const modeBtns = kit.buttons([
    { label: 'مرحلة واحدة', onclick: () => { mode = 'single'; paint(); } },
    { label: 'مرحلتان مع تبريد بيني', onclick: () => { mode = 'two'; paint(); } },
  ]);
  const paint = () => modeBtns.forEach((b, i) => { b.className = `btn sm ${(i === 0) === (mode === 'single') ? '' : 'secondary'}`; });
  paint();

  // ===== الفيزياء =====
  const effOf = (c, r, n) => 1 + c - c * Math.pow(r, 1 / n);          // الكفاءة الحجمية
  const workOf = (r, n) => (n / (n - 1)) * (Math.pow(r, (n - 1) / n) - 1); // شغل نوعي نسبي

  // ===== منطق المهام: مؤقّت مستقل عن حلقة الرسم (rAF يتوقف خارج الشاشة) =====
  const dw = {};
  const held = (k, cond, ms = 600) => {
    if (!cond) { dw[k] = 0; return false; }
    const now = performance.now();
    if (!dw[k]) { dw[k] = now; return false; }
    return now - dw[k] >= ms;
  };

  const missionTick = () => {
    const cPct = cSl.value, c = cPct / 100, r = rSl.value, n = nSl.value;
    const ev = effOf(c, r, n);
    if (mode === 'single') {
      if (held('m1', Math.abs(cPct - 5) < 0.26 && ev < 0.60)) complete('under60');
      if (held('m3', Math.abs(cPct - 8) < 0.26 && ev <= 0.005)) complete('zero-eff');
      if (Math.abs(r - 8) < 0.2) {
        if (Math.abs(cPct - 3) < 0.26) rec3 = effOf(0.03, 8, n);
        if (Math.abs(cPct - 6) < 0.26) rec6 = effOf(0.06, 8, n);
        if (rec3 != null && rec6 != null && (rec3 - rec6) * 100 > 12) complete('double-c');
      }
    } else if (held('m4', Math.abs(piSl.value - 4) <= 0.3, 700)) {
      complete('twostage');
    }
  };
  const timer = setInterval(missionTick, 180);

  // ===== الرسم =====
  kit.loop((c2d, dt, t) => {
    const W = kit.W, H = kit.H, P = kit.pal;
    const cPct = cSl.value, C = cPct / 100, r = rSl.value, n = nSl.value, pi = piSl.value;
    const ev = effOf(C, r, n);
    stroke = (Math.sin(t * 1.6) + 1) / 2;
    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.2);

    // إطار المخطط
    const px0 = W * 0.10, px1 = W * 0.62, py0 = 26, py1 = H - 38;
    const pMax = mode === 'single' ? Math.max(r, 3) * 1.12 : PD * 1.12;
    const yOf = p => py1 - (Math.log(Math.max(p, PS)) / Math.log(pMax)) * (py1 - py0);

    c2d.strokeStyle = withAlpha(P.text, 0.35); c2d.lineWidth = 1.2;
    c2d.beginPath(); c2d.moveTo(px0, py0 - 6); c2d.lineTo(px0, py1); c2d.lineTo(px1 + 8, py1); c2d.stroke();
    label(c2d, 'P', px0 - 6, py0 + 2, { size: 12, color: P.text2, align: 'right' });
    label(c2d, 'V', px1 + 12, py1 + 10, { size: 12, color: P.text2, align: 'left' });

    if (mode === 'single') {
      // ---- مخطط الدورة بحجم خلوص ----
      const vMax = 1 + C + 0.06;
      const xOf = v => px0 + (v / vMax) * (px1 - px0);
      const v1 = 1 + C, v3 = C, v4 = C * Math.pow(r, 1 / n), v2 = v1 * Math.pow(r, -1 / n);
      const v4c = Math.min(v4, v1);
      const yLo = yOf(PS), yHi = yOf(r);

      // شريط حجم الخلوص (الغاز المحبوس)
      c2d.fillStyle = withAlpha(P.bad, 0.18);
      c2d.fillRect(px0, py0, xOf(v3) - px0, py1 - py0);

      // مساحة الشحنة الجديدة المسحوبة فعلًا
      if (ev > 0) {
        c2d.fillStyle = withAlpha(P.ok, 0.16);
        c2d.fillRect(xOf(v4c), yLo - 9, xOf(v1) - xOf(v4c), 9);
      }

      // منحنى الانضغاط ١←٢
      c2d.strokeStyle = P.amber; c2d.lineWidth = 2.2; c2d.beginPath();
      for (let i = 0; i <= 40; i++) {
        const p = PS * Math.pow(r, i / 40), v = v1 * Math.pow(p / PS, -1 / n);
        i ? c2d.lineTo(xOf(v), yOf(p)) : c2d.moveTo(xOf(v), yOf(p));
      }
      c2d.stroke();
      // منحنى تمدد غاز الخلوص ٣←٤ (متقطع كما في الكتاب)
      c2d.setLineDash([5, 4]); c2d.strokeStyle = P.bad; c2d.beginPath();
      for (let i = 0; i <= 40; i++) {
        const p = r * Math.pow(1 / r, i / 40), v = v3 * Math.pow(r / p, 1 / n);
        i ? c2d.lineTo(xOf(Math.min(v, vMax)), yOf(p)) : c2d.moveTo(xOf(v), yOf(p));
      }
      c2d.stroke(); c2d.setLineDash([]);

      // شوطا الطرد والسحب
      c2d.strokeStyle = withAlpha(P.text, 0.55); c2d.lineWidth = 1.8;
      c2d.beginPath(); c2d.moveTo(xOf(v2), yHi); c2d.lineTo(xOf(v3), yHi);
      c2d.moveTo(xOf(v4c), yLo); c2d.lineTo(xOf(v1), yLo); c2d.stroke();

      // خطا الضغط والنقاط
      [[PS, 'P₁'], [r, 'P₂']].forEach(([p, tx]) => {
        c2d.setLineDash([2, 5]); c2d.strokeStyle = withAlpha(P.text, 0.28); c2d.lineWidth = 1;
        c2d.beginPath(); c2d.moveTo(px0, yOf(p)); c2d.lineTo(px1, yOf(p)); c2d.stroke(); c2d.setLineDash([]);
        label(c2d, tx, px0 - 5, yOf(p), { size: 11, color: P.text2, align: 'right' });
      });
      const pts = [[v1, PS, '1'], [v2, r, '2'], [v3, r, '3'], [v4c, PS, '4']];
      pts.forEach(([v, p, tx]) => {
        c2d.fillStyle = P.text; c2d.beginPath(); c2d.arc(xOf(v), yOf(p), 3.2, 0, 7); c2d.fill();
        label(c2d, tx, xOf(v) + 6, yOf(p) - 9, { size: 11, color: P.text, align: 'left' });
      });
      label(c2d, 'Vc', xOf(v3 / 2), py1 + 12, { size: 10.5, color: P.bad, align: 'center' });
      if (ev > 0.02) label(c2d, 'Va', (xOf(v4c) + xOf(v1)) / 2, yLo - 16, { size: 10.5, color: P.ok, align: 'center' });

      drawCylinder(c2d, kit, C, ev, stroke, pulse);
    } else {
      // ---- وضع المرحلتين مع التبريد البيني ----
      const xOf = v => px0 + v * (px1 - px0);
      const vAt = p => Math.pow(p, -1 / n);           // على منحنى المرحلة الأولى
      const v3s = 1 / pi;                              // بعد التبريد البيني إلى T₁
      const v2s = vAt(Math.min(pi, PD));

      // المساحة الموفَّرة بين المسارين
      c2d.fillStyle = withAlpha(P.ok, 0.22); c2d.beginPath();
      for (let i = 0; i <= 30; i++) { const p = pi * Math.pow(PD / pi, i / 30); const x = xOf(vAt(p)); i ? c2d.lineTo(x, yOf(p)) : c2d.moveTo(x, yOf(p)); }
      for (let i = 30; i >= 0; i--) { const p = pi * Math.pow(PD / pi, i / 30); c2d.lineTo(xOf(v3s * Math.pow(pi / p, 1 / n)), yOf(p)); }
      c2d.closePath(); c2d.fill();

      // منحنى المرحلة الواحدة (لو ضُغط دفعة واحدة)
      c2d.setLineDash([4, 4]); c2d.strokeStyle = withAlpha(P.text, 0.5); c2d.lineWidth = 1.6; c2d.beginPath();
      for (let i = 0; i <= 40; i++) { const p = Math.pow(PD, i / 40); const x = xOf(vAt(p)); i ? c2d.lineTo(x, yOf(p)) : c2d.moveTo(x, yOf(p)); }
      c2d.stroke(); c2d.setLineDash([]);

      // المرحلة الأولى
      c2d.strokeStyle = P.water; c2d.lineWidth = 2.4; c2d.beginPath();
      for (let i = 0; i <= 30; i++) { const p = Math.pow(pi, i / 30); const x = xOf(vAt(p)); i ? c2d.lineTo(x, yOf(p)) : c2d.moveTo(x, yOf(p)); }
      c2d.stroke();
      // التبريد البيني (نقصان الحجم عند ضغط ثابت)
      arrow(c2d, xOf(v2s), yOf(pi), xOf(v3s), yOf(pi), { color: P.badge, width: 2.2 });
      // المرحلة الثانية
      c2d.strokeStyle = P.amber; c2d.lineWidth = 2.4; c2d.beginPath();
      for (let i = 0; i <= 30; i++) { const p = pi * Math.pow(PD / pi, i / 30); const x = xOf(v3s * Math.pow(pi / p, 1 / n)); i ? c2d.lineTo(x, yOf(p)) : c2d.moveTo(x, yOf(p)); }
      c2d.stroke();

      [[PS, 'P₁'], [pi, 'P₂'], [PD, 'P₄']].forEach(([p, tx]) => {
        c2d.setLineDash([2, 5]); c2d.strokeStyle = withAlpha(P.text, 0.26); c2d.lineWidth = 1;
        c2d.beginPath(); c2d.moveTo(px0, yOf(p)); c2d.lineTo(px1, yOf(p)); c2d.stroke(); c2d.setLineDash([]);
        label(c2d, tx, px0 - 5, yOf(p), { size: 11, color: P.text2, align: 'right' });
      });
      label(c2d, 'الشغل الموفَّر', (px0 + px1) / 2, yOf(Math.sqrt(pi * PD)), { size: 11.5, color: P.ok, align: 'center' });

      const w1 = workOf(PD, n), w2 = workOf(pi, n) + workOf(PD / pi, n);
      drawSaving(c2d, kit, w1, w2, pulse);
    }

    // ===== القراءات =====
    if (mode === 'single') {
      const items = [
        { label: 'الكفاءة الحجمية', value: `${(ev * 100).toFixed(1)} %`, color: ev < 0.6 ? P.bad : P.ok },
        { label: 'حجم الخلوص Vc', value: `${C.toFixed(3)} Vs`, color: P.bad },
        { label: 'تمدّد غاز الخلوص إلى', value: `${(C * Math.pow(r, 1 / n)).toFixed(3)} Vs`, color: P.amber },
      ];
      if (rec3 != null) items.push({ label: 'الكفاءة عند C=3%', value: `${(rec3 * 100).toFixed(1)} %`, color: P.water });
      if (rec6 != null) items.push({ label: 'الكفاءة عند C=6%', value: `${(rec6 * 100).toFixed(1)} %`, color: P.water2 });
      if (rec3 != null && rec6 != null) items.push({ label: 'الهبوط', value: `${((rec3 - rec6) * 100).toFixed(1)} نقطة`, color: P.badge });
      read.set(items);
    } else {
      const w1 = workOf(PD, n), w2 = workOf(pi, n) + workOf(PD / pi, n);
      read.set([
        { label: 'شغل مرحلة واحدة', value: w1.toFixed(3), color: P.text2 },
        { label: 'شغل مرحلتين', value: w2.toFixed(3), color: P.water },
        { label: 'نسبة التوفير', value: `${((1 - w2 / w1) * 100).toFixed(1)} %`, color: P.ok },
        { label: 'الضغط البيني المثالي', value: `${Math.sqrt(PS * PD).toFixed(1)} bar`, color: P.amber },
      ]);
    }
  });

  return {
    destroy() { clearInterval(timer); kit.destroy(); },
  };
}

// ===== أسطوانة الضاغط: يوضّح الغاز المحبوس فوق المكبس =====
function drawCylinder(c2d, kit, C, ev, ph, pulse) {
  const W = kit.W, H = kit.H, P = kit.pal;
  const cx = W * 0.83, hw = W * 0.09;
  const ty = 44, by = H - 54, inH = by - ty;
  const clH = Math.max(6, (C / (1 + C)) * inH * 3.2);   // شريط الخلوص مكبَّر ليُرى
  const swH = inH - clH;
  const pistonY = ty + clH + swH * (0.12 + 0.88 * ph);

  // جدار الأسطوانة
  c2d.strokeStyle = withAlpha(P.text, pulse > 0 ? 0.85 : 0.5);
  c2d.lineWidth = pulse > 0 ? 2.4 : 1.6;
  c2d.strokeRect(cx - hw, ty, hw * 2, inH);

  // حيّز الخلوص: الغاز الذي لا يخرج أبدًا
  c2d.fillStyle = withAlpha(P.bad, 0.3);
  c2d.fillRect(cx - hw + 1.5, ty + 1.5, hw * 2 - 3, clH);
  const nDots = Math.min(NP, Math.max(4, Math.round(C * 160)));
  c2d.fillStyle = withAlpha(P.bad, 0.85);
  for (let i = 0; i < nDots; i++) {
    const dx = cx - hw + 6 + ((i * 37) % (hw * 2 - 12));
    const dy = ty + 4 + ((i * 23) % Math.max(3, clH - 7));
    c2d.beginPath(); c2d.arc(dx, dy, 1.8, 0, 7); c2d.fill();
  }

  // الشحنة الجديدة أسفل المكبس
  const chH = Math.max(0, (by - pistonY) * Math.max(0, Math.min(1, ev)));
  c2d.fillStyle = withAlpha(P.water, 0.35);
  c2d.fillRect(cx - hw + 1.5, by - chH - 1.5, hw * 2 - 3, chH);

  // المكبس
  c2d.fillStyle = withAlpha(P.text, 0.55);
  c2d.fillRect(cx - hw + 1.5, pistonY, hw * 2 - 3, 14);
  c2d.strokeStyle = withAlpha(P.text, 0.7); c2d.lineWidth = 1.2;
  c2d.beginPath(); c2d.moveTo(cx, pistonY + 14); c2d.lineTo(cx, by + 8); c2d.stroke();

  label(c2d, 'حجم الخلوص', cx, ty - 12, { size: 11, color: P.bad, align: 'center' });
  label(c2d, 'شحنة جديدة', cx, by + 20, { size: 11, color: P.water, align: 'center' });

  // شريط الكفاءة الحجمية
  const bx = cx - hw, bw = hw * 2, byy = by + 30;
  c2d.fillStyle = withAlpha(P.text, 0.14); c2d.fillRect(bx, byy, bw, 8);
  c2d.fillStyle = ev < 0.6 ? P.bad : P.ok;
  c2d.fillRect(bx, byy, bw * Math.max(0, Math.min(1, ev)), 8);
}

// ===== مقارنة الشغل في وضع المرحلتين =====
function drawSaving(c2d, kit, w1, w2, pulse) {
  const W = kit.W, H = kit.H, P = kit.pal;
  const bx = W * 0.72, bw = W * 0.22, base = H - 60, maxH = H - 130;
  const h1 = maxH, h2 = maxH * (w2 / w1);

  c2d.fillStyle = withAlpha(P.text, pulse > 0 ? 0.4 : 0.25);
  c2d.fillRect(bx, base - h1, bw * 0.42, h1);
  c2d.fillStyle = withAlpha(P.ok, 0.75);
  c2d.fillRect(bx + bw * 0.55, base - h2, bw * 0.42, h2);

  label(c2d, 'مرحلة', bx + bw * 0.21, base + 14, { size: 10.5, color: P.text2, align: 'center' });
  label(c2d, 'مرحلتان', bx + bw * 0.76, base + 14, { size: 10.5, color: P.ok, align: 'center' });
  label(c2d, `توفير ${((1 - w2 / w1) * 100).toFixed(1)}%`, bx + bw / 2, base - h1 - 14, { size: 12, color: P.ok, align: 'center', weight: 800 });
  label(c2d, 'صغّر الضغط البيني حتى يصغر العمود الأخضر', W * 0.83, H - 26, { size: 10, color: P.text2, align: 'center' });
}
