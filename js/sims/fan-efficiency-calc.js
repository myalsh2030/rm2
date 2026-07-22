// حاسبة كفاءة المروحة: η = Δps × Q / P — عداد نصف دائري + جدول مقارنة أنواع المراوح
// المعادلة والأرقام من th03.md (كفاءة المروحة، جدول 4-2 كفاءة المراوح المحورية والطرد المركزي)
import { SimKit, label, arrow, withAlpha } from './simkit.js';
import { el } from '../ui.js';

// جدول (٤-٢) من الكتاب: مدى الكفاءة القصوى لكل نوع (%)
const TYPES = [
  { id: 'vane-axial', name: 'ريش محورية', en: 'Vane Axial', cat: 'axial', min: 78, max: 85 },
  { id: 'tube-axial', name: 'أنبوب محوري', en: 'Tube Axial', cat: 'axial', min: 67, max: 72 },
  { id: 'propeller', name: 'دفع (رفاصية)', en: 'Propeller', cat: 'axial', min: 45, max: 50 },
  { id: 'radial', name: 'ريش مستقيمة', en: 'Radial', cat: 'centrifugal', min: 69, max: 75 },
  { id: 'forward', name: 'منحنية للأمام', en: 'Forward Curved', cat: 'centrifugal', min: 60, max: 65 },
  { id: 'backward', name: 'منحنية للخلف', en: 'Backward Curved', cat: 'centrifugal', min: 79, max: 83 },
];
const CENT_MAX = Math.max(...TYPES.filter(t => t.cat === 'centrifugal').map(t => t.max)); // 83

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function mount(container, ctx) {
  container.append(el('p', {
    style: 'text-align:right; font-size:13px; color:var(--c-text2); margin:0 0 8px',
  },
    'اضبط ',
    el('span', { class: 'ltr' }, 'Δps'),
    ' و',
    el('span', { class: 'ltr' }, 'Q'),
    ' و',
    el('span', { class: 'ltr' }, 'P'),
    ' وراقب إبرة الكفاءة η — ثم قارن نوعك المحوري بأعلى ما تبلغه الطرد المركزي.'
  ));

  const kit = new SimKit(container, { ratio: 1.15 });
  const read = kit.readout();

  let pulse = 0;
  const done = new Set();
  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id);
    pulse = 1;
    ctx.completeMission(id);
  };

  // ===== منزلقات الحاسبة =====
  const dpSl = kit.slider({ label: 'الضغط الاستاتيكي Δps', min: 20, max: 200, step: 5, value: 60, unit: 'Pa' });
  const qSl = kit.slider({ label: 'معدل السريان Q', min: 0.3, max: 3.0, step: 0.1, value: 1.0, unit: 'm³/s', fmt: v => v.toFixed(1) });
  const pSl = kit.slider({ label: 'قدرة المحرك P', min: 50, max: 500, step: 5, value: 150, unit: 'W' });

  kit.buttons([{
    label: 'جرّب مثال الكتاب 📖', cls: 'ghost',
    onclick: () => { dpSl.set(100); qSl.set(1.5); pSl.set(225); },
  }]);

  // ===== اختيار نوع المروحة =====
  let selIdx = TYPES.findIndex(t => t.id === 'propeller'); // افتراضي محوري لكن كفاءته لا تتجاوز 50 — لا يُنجز beatcent
  const typeBtns = kit.buttons(TYPES.map((t, i) => ({
    label: t.name,
    onclick: () => selectType(i),
  })));
  const paintTypes = () => typeBtns.forEach((b, i) => {
    b.className = `btn sm ${i === selIdx ? '' : 'secondary'}`;
  });

  const valSl = kit.slider({
    label: 'كفاءة النوع المختار', min: TYPES[selIdx].min, max: TYPES[selIdx].max,
    step: 1, value: TYPES[selIdx].min, unit: '%',
  });

  function selectType(i) {
    selIdx = i;
    paintTypes();
    const t = TYPES[i];
    valSl.input.min = t.min;
    valSl.input.max = t.max;
    valSl.set(t.min); // إعادة الضبط عند كل تبديل — لا إنجاز تلقائي بمجرد اختيار النوع
  }
  paintTypes();

  let lastKey = '';

  kit.loop((c, dt, t) => {
    const W = kit.W, H = kit.H;
    const dp = dpSl.value, Q = qSl.value, P = pSl.value;
    const eta = dp * Q / P; // ===== المعادلة الوحيدة: η = Δps × Q / P =====
    const typeVal = valSl.value;
    const type = TYPES[selIdx];

    // ===== شروط المهام =====
    if (eta >= 0.65 && eta <= 0.69) complete('calc067');
    if (Math.abs(P - 188) <= 5 && eta >= 0.78 && eta <= 0.82) complete('power188');
    if (type.cat === 'axial' && typeVal > CENT_MAX) complete('beatcent');

    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.2);

    // ===== سطر المعادلة أعلى اللوحة =====
    label(c, 'η = Δps × Q ÷ P', W / 2, 12, { size: 13, color: kit.pal.text2, align: 'center', weight: 700 });

    // ===== عداد الكفاءة (نصف دائرة) =====
    const r = Math.min(W, H) * 0.16;
    const cx = W / 2, cy = r + 22;
    const frac = clamp(eta, 0, 1);
    const zoneColor = eta >= 0.75 ? kit.pal.ok : eta >= 0.5 ? kit.pal.amber : kit.pal.bad;

    c.lineCap = 'round';
    c.beginPath(); c.arc(cx, cy, r, Math.PI, 2 * Math.PI); c.strokeStyle = withAlpha(kit.pal.text, .14); c.lineWidth = 12; c.stroke();
    c.beginPath(); c.arc(cx, cy, r, Math.PI, Math.PI + Math.PI * frac);
    c.strokeStyle = pulse > 0 ? kit.pal.ok : zoneColor;
    c.lineWidth = pulse > 0 ? 15 : 12;
    c.stroke();

    const needleA = Math.PI + Math.PI * frac;
    arrow(c, cx, cy, cx + r * 0.82 * Math.cos(needleA), cy + r * 0.82 * Math.sin(needleA), { color: kit.pal.text, width: 2.5, head: 6 });

    label(c, `η = ${eta.toFixed(2)}`, cx, cy + 6, { size: 19, color: zoneColor, align: 'center', weight: 800 });

    // ===== سطر القيم الحية بالأرقام =====
    label(c, `${dp} × ${Q.toFixed(1)} ÷ ${P} = ${eta.toFixed(3)}`, cx, cy + 26, { size: 11.5, color: kit.pal.text2, align: 'center' });

    // رسائل تأكيد مرتبطة بالأمثلة
    if (eta >= 0.65 && eta <= 0.69)
      label(c, '✓ مطابق لمثال الكتاب: η ≈ 0.67', cx, cy + 42, { size: 11.5, color: kit.pal.ok, align: 'center' });
    else if (Math.abs(P - 188) <= 5 && eta >= 0.78 && eta <= 0.82)
      label(c, '✓ هذه القدرة تحقق كفاءة 0.80', cx, cy + 42, { size: 11.5, color: kit.pal.ok, align: 'center' });

    // ===== جدول مقارنة أنواع المراوح (جدول 4-2) =====
    const barsY0 = cy + 54;
    const barsH = H - barsY0 - 8;
    const rowH = barsH / TYPES.length;
    const barX0 = 12, barW = W - 24;
    const lineX = barX0 + barW * (CENT_MAX / 100);

    // خط عمودي متقطع عند أعلى كفاءة طرد مركزي (83%)
    c.save();
    c.setLineDash([4, 4]);
    c.strokeStyle = withAlpha(kit.pal.bad, .8);
    c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(lineX, barsY0 - 2); c.lineTo(lineX, barsY0 + barsH); c.stroke();
    c.restore();
    label(c, `أعلى طرد مركزي ${CENT_MAX}%`, lineX, barsY0 - 8, { size: 9.5, color: kit.pal.bad, align: 'center', weight: 700 });

    TYPES.forEach((tp, i) => {
      const rowTop = barsY0 + i * rowH;
      const isSel = i === selIdx;
      const barY = rowTop + rowH * 0.55;
      const barH2 = Math.max(6, rowH * 0.3);

      if (isSel) {
        c.fillStyle = withAlpha(kit.pal.text, .05);
        c.fillRect(2, rowTop, W - 4, rowH - 2);
      }

      // مسار كامل 0-100%
      c.fillStyle = withAlpha(kit.pal.text, .08);
      c.fillRect(barX0, barY, barW, barH2);

      // مدى الكفاءة الفعلي للنوع
      const x0 = barX0 + barW * (tp.min / 100);
      const x1 = barX0 + barW * (tp.max / 100);
      c.fillStyle = tp.cat === 'axial' ? withAlpha(kit.pal.water, isSel ? 1 : .55) : withAlpha(kit.pal.badge, isSel ? 1 : .55);
      c.fillRect(x0, barY, Math.max(2, x1 - x0), barH2);

      // مؤشر القيمة المختارة داخل النوع الحالي
      if (isSel) {
        const mx = barX0 + barW * (typeVal / 100);
        c.fillStyle = kit.pal.amber;
        c.beginPath();
        c.moveTo(mx, barY - 4);
        c.lineTo(mx - 5, barY - 12);
        c.lineTo(mx + 5, barY - 12);
        c.closePath(); c.fill();
      }

      label(c, `${tp.name} ${tp.en} (${tp.min}-${tp.max}%)`, W - 8, rowTop + rowH * 0.22,
        { size: 10, color: isSel ? kit.pal.text : kit.pal.text2, align: 'right', weight: isSel ? 800 : 600 });
    });

    // رسالة نجاح beatcent
    if (type.cat === 'axial' && typeVal > CENT_MAX)
      label(c, `✓ ${type.en} عند ${typeVal}% تجاوز الطرد المركزي`, W / 2, H - 4, { size: 10.5, color: kit.pal.ok, align: 'center' });

    // ===== القراءات =====
    const key = `${dp}|${Q}|${P}|${selIdx}|${typeVal}`;
    if (key !== lastKey) {
      lastKey = key;
      read.set([
        { label: 'Δps', value: `${dp} Pa`, color: kit.pal.amber },
        { label: 'Q', value: `${Q.toFixed(1)} m³/s`, color: kit.pal.water },
        { label: 'P', value: `${P} W`, color: kit.pal.badge },
        { label: 'η', value: eta.toFixed(3), color: kit.pal.ok },
      ]);
    }
  });

  return { destroy() { kit.destroy(); } };
}
