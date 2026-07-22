// الرحوي ذو الريشة: دوّار لا مركزي يضغط الغاز بلا صمامات كامة — اللامركزية نفسها هي المكبس
// المرجع: content/th15.md (الإزاحة V_D=(π/4)D²L(N/60)، نسبة انضغاط الضواغط الدوارة حتى 1:7)
//         content/th14.md (منحنى P-V: سحب عند P1 ثابت، انضغاط PVⁿ=ثابت، طرد عند P2 ثابت)
// نموذج مبسّط للتدريب: الحيز المحبوس بين الريشة وسطح الدوّار يُمثَّل بفجوة نصف قطرية
// h(θ) بين أسطوانتين متلامستين داخليًا (θ=0 عند الريشة، θ=180° أقصى فجوة، θ=360° عودة للريشة).
import { SimKit, label, arrow, withAlpha } from './simkit.js';

const P1 = 1;          // ضغط السحب bar (مرجعي)
const N_POLY = 1.2;    // الأس البوليتروبي المفترض لضاغط رحوي مغمور بالزيت (الكتاب لا يحدده لهذا النوع)
const V_SCALE = 1.667; // مقياس عرض الحجم (لتر) — يعطي ≈1 لتر عند ε=0.3 مثل رتبة مثال الكتاب (٦-١)

// فجوة نصف قطرية بين أسطوانتين متماسّتين داخليًا (R=1 موحّد)، ε = e/R
function gapH(thetaDeg, eps) {
  const th = (thetaDeg * Math.PI) / 180;
  const r = 1 - eps;
  const inner = r * r - eps * eps * Math.sin(th) * Math.sin(th);
  const s = Math.sqrt(Math.max(0, inner));
  return 1 - eps * Math.cos(th) - s; // 0 عند θ=0/360 — أقصاه 2ε عند θ=180
}
const crOf = eps => (1 + eps) / (1 - eps); // نسبة الانضغاط المستهدفة من اللامركزية

// زاوية فتح صمام الطرد: أول θ بعد 180° يصل عندها الضغط إلى P2 المستهدف
function findThetaD(eps) {
  const cr = crOf(eps);
  const targetH = (2 * eps) / Math.pow(cr, 1 / N_POLY);
  for (let t = 180; t <= 360; t += 0.5) {
    if (gapH(t, eps) <= targetH) return t;
  }
  return 360;
}

function pressureAt(theta, eps, thetaD) {
  const cr = crOf(eps);
  if (theta <= 180) return P1;
  if (theta < thetaD) {
    const v180 = V_SCALE * 2 * eps;
    const vth = Math.max(V_SCALE * gapH(theta, eps), 1e-6);
    return P1 * Math.pow(v180 / vth, N_POLY);
  }
  return P1 * cr;
}

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.78 });
  const read = kit.readout();
  const done = new Set();
  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id);
    pulse = 1;
    ctx.completeMission(id);
  };

  let theta = 40;    // زاوية الدوّار الحالية (افتراضية بعيدة عمدًا عن كل شروط المهام)
  let eps = 0.3;      // اللامركزية e/R (افتراضية بعيدة عن هدف 7:1)
  let thetaD = findThetaD(eps);
  let playing = false;
  let pulse = 0;
  let lastKey = '';

  const thSl = kit.slider({
    label: 'زاوية الدوّار θ', min: 0, max: 360, step: 1, value: theta, unit: '°',
    oninput: v => { theta = v; },
  });
  const epsSl = kit.slider({
    label: 'اللامركزية ε = e/R', min: 0.1, max: 0.85, step: 0.01, value: eps,
    fmt: v => v.toFixed(2),
    oninput: v => { eps = v; thetaD = findThetaD(eps); },
  });

  const [playBtn] = kit.buttons([
    { label: '▶ دوران تلقائي', cls: 'ghost', onclick: () => {
        playing = !playing;
        playBtn.textContent = playing ? '⏸ إيقاف' : '▶ دوران تلقائي';
      } },
    { label: 'سجّل الزاوية عند أقصى حجم', cls: 'secondary', onclick: () => {
        if (Math.abs(theta - 180) <= 2) complete('maxvol');
      } },
    { label: 'أثبت التداخل', cls: 'secondary', onclick: () => {
        // إثبات: زاوية بدء السحب الجديد = 0° وهي دومًا أقل من زاوية فتح الطرد المكتشَفة هنا
        if (Math.abs(theta - thetaD) <= 3) complete('overlap');
      } },
  ]);

  kit.loop((c, dt, t) => {
    const W = kit.W, H = kit.H;

    if (playing) {
      theta = (theta + dt * 45) % 360; // 45°/ثانية
      thSl.set(Math.round(theta));
    }

    const h = gapH(theta, eps);
    const hmax = 2 * eps;
    const V = V_SCALE * h;
    const Vmax = V_SCALE * hmax;
    const cr = crOf(eps);
    const P = pressureAt(theta, eps, thetaD);

    // مهمة "ecc7": تحقّق مستمر من نسبة الانضغاط المستهدفة عند اللامركزية الحالية
    if (Math.abs(cr - 7) <= 0.3) complete('ecc7');

    // ===== الرسم =====
    const R = Math.min(W, H - 96) * 0.36;
    const cx = W * 0.4, cy = H * 0.44 + 10;
    const rr = R * (1 - eps);          // نصف قطر الدوّار
    const rcy = cy - eps * R;          // مركز الدوّار مزاح لأعلى بمقدار e

    // لون الغاز حسب الضغط: أزرق (منخفض) إلى كهرماني/أحمر (مرتفع)
    const frac = Math.min(1, Math.max(0, (P - P1) / (P1 * cr - P1 || 1)));
    const gasColor = frac < 0.5
      ? mixColor(kit.pal.water, kit.pal.amber, frac * 2)
      : mixColor(kit.pal.amber, kit.pal.bad, (frac - 0.5) * 2);

    // غلاف الأسطوانة + امتلاء بلون الغاز
    c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2);
    c.fillStyle = withAlpha(gasColor, 0.55); c.fill();
    c.lineWidth = 2; c.strokeStyle = withAlpha(kit.pal.text, 0.5); c.stroke();

    // الدوّار (يقصّ الفجوة بلون خلفية اللوحة)
    c.beginPath(); c.arc(cx, rcy, rr, 0, Math.PI * 2);
    c.fillStyle = kit.pal.bg; c.fill();
    c.lineWidth = pulse > 0 ? 2.5 : 1.6;
    c.strokeStyle = pulse > 0 ? withAlpha(kit.pal.ok, 0.4 + 0.5 * pulse) : withAlpha(kit.pal.text, 0.5);
    c.stroke();
    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.4);

    // مركز الدوران B ومركز الأسطوانة A
    dot(c, cx, cy, kit.pal.text2, 2.5);
    dot(c, cx, rcy, kit.pal.badge, 2.5);
    label(c, 'A', cx + 6, cy - 4, { size: 10, color: kit.pal.text2, align: 'left' });
    label(c, 'B', cx + 6, rcy - 4, { size: 10, color: kit.pal.badge, align: 'left' });

    // الريشة عند أعلى نقطة تماس (θ=0/360)
    const vaneX = cx, vaneY = cy - R;
    c.strokeStyle = kit.pal.text; c.lineWidth = 3;
    c.beginPath(); c.moveTo(vaneX, vaneY); c.lineTo(vaneX, vaneY - 22); c.stroke();
    label(c, 'ريشة', vaneX, vaneY - 30, { size: 11, color: kit.pal.text, align: 'center' });

    // منفذ السحب (زاوية ثابتة صغيرة بعد الريشة)
    ptLabel(c, cx, cy, R, 20, kit.pal.water, 'سحب');
    // منفذ الطرد (عند زاوية فتح الصمام المحسوبة)
    ptLabel(c, cx, cy, R, thetaD, kit.pal.bad, 'طرد');

    // مؤشر الزاوية الحالية على محيط الأسطوانة
    const rad = ((theta - 90) * Math.PI) / 180; // θ=0 لأعلى
    const mx = cx + R * Math.cos(rad), my = cy + R * Math.sin(rad);
    arrow(c, cx, cy, mx, my, { color: kit.pal.amber, width: 2 });
    dot(c, mx, my, kit.pal.amber, 4);

    // ===== القراءات =====
    const key = `${Math.round(theta)}|${eps.toFixed(2)}`;
    if (key !== lastKey) {
      lastKey = key;
      read.set([
        { label: 'θ', value: `${Math.round(theta)}°`, color: kit.pal.amber },
        { label: 'الحجم المحبوس', value: `${V.toFixed(2)} L`, color: kit.pal.water },
        { label: 'أقصى حجم', value: `${Vmax.toFixed(2)} L`, color: kit.pal.water2 },
        { label: 'الضغط', value: `${P.toFixed(2)} bar`, color: gasColor },
        { label: 'نسبة الانضغاط الهدف', value: cr.toFixed(2), color: kit.pal.badge },
        { label: 'θ فتح الطرد', value: `${thetaD.toFixed(0)}°`, color: kit.pal.bad },
      ]);
    }

    if (Math.abs(theta - 180) < 2)
      label(c, '🏆 هنا أقصى حجم — نهاية السحب وبداية الانضغاط', W / 2, 16, { size: 12, color: kit.pal.ok, align: 'center' });
    else if (Math.abs(theta - thetaD) < 3)
      label(c, '✓ صمام الطرد يفتح هنا — والسحب الجديد بدأ منذ θ=0°', W / 2, 16, { size: 12, color: kit.pal.ok, align: 'center' });
  });

  return { destroy() { kit.destroy(); } };
}

function dot(c, x, y, color, r) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = color; c.fill();
}

// علامة نصية عند زاوية معيّنة على محيط الأسطوانة (θ من أعلى، مع الدوران)
function ptLabel(c, cx, cy, R, thetaDeg, color, text) {
  const rad = ((thetaDeg - 90) * Math.PI) / 180;
  const x = cx + (R + 10) * Math.cos(rad), y = cy + (R + 10) * Math.sin(rad);
  dot(c, cx + R * Math.cos(rad), cy + R * Math.sin(rad), color, 3);
  label(c, text, x, y, { size: 10.5, color, align: 'center' });
}

// مزج لونين hex بنسبة t (كلاهما من kit.pal)
function mixColor(hex1, hex2, t) {
  const m1 = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex1.trim());
  const m2 = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex2.trim());
  if (!m1 || !m2) return hex1;
  const mix = (a, b) => Math.round(parseInt(a, 16) + (parseInt(b, 16) - parseInt(a, 16)) * t);
  const r = mix(m1[1], m2[1]).toString(16).padStart(2, '0');
  const g = mix(m1[2], m2[2]).toString(16).padStart(2, '0');
  const b = mix(m1[3], m2[3]).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`;
}
