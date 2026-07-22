// نسبة السرعة المثلى لعجلة بلتون — Sr = u/√(2gH)
// المنحنى من شكل (٥-٧): القمة عند Sr ≈ 0.46 — والقدرة عند فتحات البوابة من شكل (٥-٨).
// الأرقام المرجعية من مثال٢ (th09): H = 855 m، N = 600 rpm، D₁ = 1.853 m،
// Q = 1.895 m³/s، ηₜ = 0.892، P = 14.2 MW.
// ملاحظة العقد: كل الألوان من kit.pal — لا hex صلب في هذا الملف.
import { SimKit, label, arrow, withAlpha } from './simkit.js';

const G = 9.81;
const D_WHEEL = 1.853;  // متوسط قطر الدولاب m
const Q_FULL = 1.895;   // التصريف عند فتحة كاملة وسمت 855 m
const H_REF = 855;      // السمت المرجعي m
const ETA_MAX = 0.892;  // الكفاءة الكلية القصوى
const KV = 0.988;       // معامل سرعة النفث

// قمة الكفاءة تزحف قليلًا نحو سرعة أقل كلما صغرت فتحة البوابة (شكل ٥-٨)
const srOpt = g => 0.46 - 0.037 * (1 - g);
// أقصى كفاءة تهبط مع صغر الفتحة (شكل ٥-٦: الكفاءة تزداد بزيادة القدرة)
const etaTop = g => ETA_MAX * (0.72 + 0.28 * g);

// قوس الكفاءة: صفر عند العجلة المتوقفة وعند 2·Sr_opt، قمته عند Sr_opt
function eff(sr, g) {
  const so = srOpt(g), A = 2 * so;
  if (sr <= 0 || sr >= A) return 0;
  return etaTop(g) * (sr * (A - sr)) / (so * so);
}

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.66 });
  const read = kit.readout();

  let gate = 1;          // فتحة البوابة (كسر)
  let spin = 0;          // زاوية دوران الدولاب
  let pulse = 0;         // وهج احتفالي
  let lastKey = '';
  let flash = '';        // رسالة قصيرة أعلى اللوحة
  let flashUntil = 0;
  const done = new Set();
  const peaks = new Set();  // فتحات سُجّلت عندها نقطة أقصى قدرة

  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id);
    pulse = 1;
    ctx.completeMission(id);
  };
  const say = (msg, ms = 2600) => { flash = msg; flashUntil = performance.now() + ms; };

  // ── التحكمات ──
  const srSl = kit.slider({
    label: 'نسبة السرعة Sr', min: 0, max: 1, step: 0.01, value: 0.2,
    fmt: v => v.toFixed(2),
  });
  const hSl = kit.slider({
    label: 'السمت H', min: 200, max: 900, step: 5, value: 855, unit: 'm',
  });

  const gates = [0.25, 0.5, 0.75, 1];
  const gateBtns = kit.buttons(gates.map(g => ({
    label: `بوابة ${Math.round(g * 100)}%`,
    onclick: () => { gate = g; paintGates(); },
  })));
  const paintGates = () => gateBtns.forEach((b, i) => {
    b.className = `btn sm ${gates[i] === gate ? '' : 'secondary'}`;
  });
  paintGates();

  kit.buttons([
    {
      label: 'سجّل نقطة أقصى قدرة 📌', cls: 'ghost',
      onclick: () => {
        const sr = srSl.value, so = srOpt(gate);
        if (Math.abs(sr - so) <= 0.02) {
          peaks.add(gate);
          say(`سُجّلت: عند بوابة ${Math.round(gate * 100)}% أقصى قدرة عند Sr = ${so.toFixed(2)}`);
        } else {
          say(`لست عند القمة — جرّب قريبًا من Sr = ${so.toFixed(2)}`);
        }
      },
    },
    {
      label: 'حالة مثال الكتاب 📖', cls: 'ghost',
      onclick: () => { gate = 1; paintGates(); hSl.set(855); srSl.set(0.45); },
    },
  ]);

  // ── منطق المهام في مؤقّت مستقل عن حلقة الرسم ──
  const timer = setInterval(() => {
    const sr = srSl.value, H = hSl.value;
    const e = eff(sr, gate);
    const P = 9.81 * Q_FULL * gate * Math.sqrt(H / H_REF) * H * e; // kW

    if (Math.abs(sr - 0.46) <= 0.02 && gate === 1) complete('peak046');
    if (Math.abs(sr - 0.9) <= 0.02 && e < 0.20) complete('fast09');
    if (sr <= 0.005 && P < 1) complete('stalled');
    if (peaks.has(0.5) && peaks.has(1)) complete('gate50');
  }, 220);

  // ── قطرات النفث (محدودة العدد) ──
  const DROPS = 22;
  const drops = Array.from({ length: DROPS }, (_, i) => ({ p: i / DROPS }));

  kit.loop((c, dt, t) => {
    const W = kit.W, H = kit.H;
    const sr = srSl.value, head = hSl.value;

    // ===== الفيزياء =====
    const vJet = KV * Math.sqrt(2 * G * head);       // سرعة النفث m/s
    const u = sr * Math.sqrt(2 * G * head);          // السرعة المحيطية m/s
    const N = 60 * u / (Math.PI * D_WHEEL);          // rpm
    const Q = Q_FULL * gate * Math.sqrt(head / H_REF);
    const e = eff(sr, gate);
    const P = 9.81 * Q * head * e;                   // kW
    const F = 1000 * Q * Math.max(0, vJet - u) * 1.85 / 1000; // kN على القدح

    // ===== هندسة اللوحة =====
    const cx = W * 0.27, cy = H * 0.5;
    const R = Math.min(W * 0.2, H * 0.31);
    const nozTip = cx - R * 1.28;                    // داخل [0..W] دائمًا
    const nozBack = Math.max(4, nozTip - R * 0.55);

    spin += dt * sr * 6.5;

    // مجرى النفث + القطرات
    const jetW = 3 + 7 * gate;
    c.fillStyle = withAlpha(kit.pal.water, 0.20);
    c.fillRect(nozTip, cy - jetW / 2, cx - R * 0.92 - nozTip, jetW);
    drops.forEach(d => {
      d.p += dt * 1.5;
      if (d.p > 1) d.p -= 1;
      const x = nozTip + (cx - R * 0.92 - nozTip) * d.p;
      c.fillStyle = withAlpha(kit.pal.water2, 0.85);
      c.beginPath();
      c.arc(x, cy + Math.sin(d.p * 14) * jetW * 0.22, 1.8 + gate, 0, Math.PI * 2);
      c.fill();
    });

    // الفوهة
    c.fillStyle = withAlpha(kit.pal.text, 0.20);
    c.strokeStyle = withAlpha(kit.pal.text, 0.55);
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(nozBack, cy - R * 0.28);
    c.lineTo(nozTip, cy - jetW / 2 - 2);
    c.lineTo(nozTip, cy + jetW / 2 + 2);
    c.lineTo(nozBack, cy + R * 0.28);
    c.closePath();
    c.fill(); c.stroke();
    label(c, 'الفوهة', nozBack, cy - R * 0.45, { size: 11, align: 'left' });

    // الدولاب والأقداح
    c.save();
    c.translate(cx, cy);
    c.rotate(spin);
    c.strokeStyle = pulse > 0 ? withAlpha(kit.pal.ok, 0.4 + 0.5 * pulse) : withAlpha(kit.pal.text, 0.6);
    c.lineWidth = pulse > 0 ? 2.6 : 1.8;
    c.beginPath(); c.arc(0, 0, R * 0.78, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(0, 0, R * 0.12, 0, Math.PI * 2); c.stroke();
    const Z = 18;
    for (let i = 0; i < Z; i++) {
      const a = (i / Z) * Math.PI * 2;
      const bx = Math.cos(a) * R * 0.86, by = Math.sin(a) * R * 0.86;
      c.save();
      c.translate(bx, by);
      c.rotate(a);
      c.fillStyle = withAlpha(kit.pal.badge, 0.55);
      c.beginPath();
      c.ellipse(0, 0, R * 0.16, R * 0.1, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
      if (i % 6 === 0) {
        c.strokeStyle = withAlpha(kit.pal.text, 0.28);
        c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(bx, by); c.stroke();
      }
    }
    c.restore();

    // سهم السرعة المحيطية u
    if (u > 0.5) arrow(c, cx, cy - R * 1.06, cx + R * 0.55, cy - R * 1.06, { color: kit.pal.amber, width: 2 });
    label(c, `u = ${u.toFixed(1)} m/s`, cx + R * 0.62, cy - R * 1.06, { size: 11.5, color: kit.pal.amber, align: 'left' });
    label(c, `D = ${D_WHEEL} m`, cx, cy + R * 1.16, { size: 11.5, align: 'center' });

    // ===== منحنى الكفاءة =====
    const gx0 = W * 0.52, gx1 = W * 0.95, gy0 = H * 0.16, gy1 = H * 0.82;
    const X = s => gx0 + (gx1 - gx0) * s;
    const Yp = f => gy1 - (gy1 - gy0) * f;   // f من 0 إلى 1

    c.strokeStyle = kit.pal.line;
    c.lineWidth = 1;
    for (let k = 0; k <= 4; k++) {
      const y = Yp(k / 4);
      c.beginPath(); c.moveTo(gx0, y); c.lineTo(gx1, y); c.stroke();
    }
    for (let k = 0; k <= 5; k++) {
      const x = X(k / 5);
      c.beginPath(); c.moveTo(x, gy0); c.lineTo(x, gy1); c.stroke();
      label(c, (k / 5).toFixed(1), x, gy1 + 11, { size: 10, align: 'center', weight: 600 });
    }
    label(c, 'الكفاءة %', gx1, gy0 - 12, { size: 11.5, color: kit.pal.ok, align: 'right' });
    label(c, 'Sr = u / √(2gH)', gx0, gy1 + 24, { size: 11.5, align: 'left' });

    // قوس الكفاءة عند الفتحة الحالية
    c.strokeStyle = kit.pal.ok;
    c.lineWidth = 2.2;
    c.beginPath();
    for (let k = 0; k <= 100; k++) {
      const s = k / 100, y = Yp(eff(s, gate));
      k ? c.lineTo(X(s), y) : c.moveTo(X(s), y);
    }
    c.stroke();

    // قوس القدرة (منسوب إلى أقصى قدرة عند فتحة كاملة)
    const pRefTop = 9.81 * Q_FULL * Math.sqrt(head / H_REF) * head * etaTop(1);
    c.strokeStyle = withAlpha(kit.pal.amber, 0.9);
    c.lineWidth = 1.8;
    c.setLineDash([5, 4]);
    c.beginPath();
    for (let k = 0; k <= 100; k++) {
      const s = k / 100;
      const pk = 9.81 * Q * head * eff(s, gate) / pRefTop;
      const y = Yp(pk);
      k ? c.lineTo(X(s), y) : c.moveTo(X(s), y);
    }
    c.stroke();
    c.setLineDash([]);
    label(c, '— الكفاءة    ┄ القدرة', gx1, gy1 + 24, { size: 10.5, align: 'right' });

    // خط القمة المرجعي والمؤشر الحي
    const so = srOpt(gate);
    c.strokeStyle = withAlpha(kit.pal.badge, 0.8);
    c.lineWidth = 1.4;
    c.setLineDash([3, 3]);
    c.beginPath(); c.moveTo(X(so), gy0); c.lineTo(X(so), gy1); c.stroke();
    c.setLineDash([]);
    label(c, `قمة ${so.toFixed(2)}`, X(so), gy0 - 12, { size: 10.5, color: kit.pal.badge, align: 'center' });

    c.fillStyle = e > 0.01 ? kit.pal.ok : kit.pal.bad;
    c.beginPath(); c.arc(X(sr), Yp(e), 5, 0, Math.PI * 2); c.fill();
    c.strokeStyle = withAlpha(kit.pal.text, 0.5);
    c.lineWidth = 1;
    c.beginPath(); c.moveTo(X(sr), Yp(e)); c.lineTo(X(sr), gy1); c.stroke();

    // ===== رسائل اللوحة =====
    const now = performance.now();
    if (flash && now < flashUntil) {
      label(c, flash, W / 2, 13, { size: 12, color: kit.pal.badge, align: 'center' });
    } else if (sr <= 0.005) {
      label(c, 'العجلة متوقفة: القوة على القدح أقصاها والقدرة صفر', W / 2, 13, { size: 12, color: kit.pal.bad, align: 'center' });
    } else if (sr >= 0.88) {
      label(c, 'العجلة تهرب من الماء — الاصطدام يكاد ينعدم', W / 2, 13, { size: 12, color: kit.pal.bad, align: 'center' });
    } else if (Math.abs(sr - so) <= 0.02) {
      label(c, '✓ أنت عند قمة القوس — أفضل نسبة سرعة', W / 2, 13, { size: 12, color: kit.pal.ok, align: 'center' });
    }
    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.4);

    // ===== القراءات =====
    const key = `${sr}|${head}|${gate}`;
    if (key !== lastKey) {
      lastKey = key;
      read.set([
        { label: 'Sr', value: sr.toFixed(2), color: kit.pal.badge },
        { label: 'N', value: `${Math.round(N)} rpm`, color: kit.pal.amber },
        { label: 'η', value: `${(e * 100).toFixed(1)} %`, color: kit.pal.ok },
        { label: 'P', value: `${(P / 1000).toFixed(2)} MW`, color: kit.pal.water },
        { label: 'F على القدح', value: `${F.toFixed(1)} kN`, color: kit.pal.bad },
        { label: 'Q', value: `${Q.toFixed(2)} m³/s`, color: kit.pal.text2 },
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
