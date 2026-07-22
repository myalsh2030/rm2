// مختبر شكل الريشة: ثلاثة أشكال ريش لمروحة طرد مركزي — الكفاءة والقدرة والضوضاء معًا
// الأرقام من الكتاب: جدول (٤-٢) مديات الكفاءة، وأشكال (٤-١١) و(٤-١٢) منحنيات الضغط
// والقدرة، وجدول (٤-٣) خصائص كل نوع (التحميل الزائد، الضوضاء، حجم الدفاعة).
// كل الألوان من kit.pal — لا hex صلب.
import { SimKit, label, arrow, withAlpha } from './simkit.js';

const MOTOR_KW = 1.5; // محرك المهمة الرابعة

// etaMax: قمة الكفاءة من جدول (٤-٢) — منحنية للخلف 79-83، مستقيمة 69-75، منحنية للأمام 60-65
const SHAPES = [
  { key: 'backward', ar: 'منحنية للخلف', en: 'Backward Curved',
    etaMax: 0.83, nOpt: 12, nSpan: 26, qOpt: 55, qSpan: 52, noise: 59, size: 1.00, lean: -1 },
  { key: 'radial', ar: 'مستقيمة', en: 'Radial Blade',
    etaMax: 0.75, nOpt: 14, nSpan: 26, qOpt: 47, qSpan: 48, noise: 64, size: 0.85, lean: 0 },
  { key: 'forward', ar: 'منحنية للأمام', en: 'Forward Curved',
    etaMax: 0.645, nOpt: 40, nSpan: 30, qOpt: 50, qSpan: 50, noise: 62, size: 0.62, lean: 1 },
];

const clamp01 = v => Math.max(0, Math.min(1, v));

// الكفاءة: قمة النوع × معامل عدد الريش × معامل موضع التشغيل على المنحنى
function efficiency(s, n, q) {
  const fN = clamp01(1 - Math.pow((n - s.nOpt) / s.nSpan, 2));
  const fQ = clamp01(1 - Math.pow((q - s.qOpt) / s.qSpan, 2));
  return s.etaMax * fN * fQ;
}

// القدرة الممتصة kW — شكل (٤-١٢): الأمامية تصعد بلا توقف، المستقيمة شبه خطية،
// الخلفية لها قمة منبسطة ثم تهبط (منحنى «غير قابل للتحميل الزائد»)
function powerKW(s, n, q) {
  const x = q / 100;
  const fN = 1 + 0.004 * (n - 24);
  let p;
  if (s.key === 'forward') p = 0.30 + 1.75 * Math.pow(x, 1.6);
  else if (s.key === 'radial') p = 0.15 + 1.30 * Math.pow(x, 1.15);
  else p = 1.32 * Math.sin(Math.PI * q / 135);
  return Math.max(0.05, p * fN);
}

// الضوضاء dB(A) — الخلفية الأهدأ (جدول ٤-٣)، والعدد والتصريف يرفعانها
function noiseDb(s, n, q) { return s.noise + 2.2 * Math.sqrt(n) + 0.12 * q; }

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.62 });
  const read = kit.readout();

  let idx = 1;              // الافتراضي: ريش مستقيمة (لا يحقّق شرط أي مهمة)
  let ang = 0, pulse = 0, lastKey = '';
  const done = new Set();
  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id); pulse = 1; ctx.completeMission(id);
  };

  const shapeBtns = kit.buttons(SHAPES.map((s, i) => ({
    label: `ريش ${s.ar}`, onclick: () => { idx = i; paint(); touch(); },
  })));
  const paint = () => shapeBtns.forEach((b, i) => { b.className = `btn sm ${i === idx ? '' : 'secondary'}`; });
  paint();

  const nSl = kit.slider({ label: 'عدد الريش', min: 6, max: 48, step: 1, value: 24, unit: 'ريشة', oninput: touch });
  const qSl = kit.slider({ label: 'التصريف Q', min: 0, max: 100, step: 1, value: 30, unit: '%', oninput: touch });

  kit.buttons([{ label: 'سجّل القراءة 📋', cls: 'ghost', onclick: () => { record(); } }]);
  const note = document.createElement('p');
  note.className = 'muted';
  note.style.cssText = 'font-size:12.5px; margin:6px 2px 0';
  note.innerHTML = 'الكفاءة <span class="term">Fan Efficiency <i>η</i></span> ' +
    '<span class="ltr">= Δps × Q ÷ P</span> — والقدرة بالكيلوواط والضوضاء بالديسيبل <span class="ltr">dB(A)</span>. ' +
    'محرك المهمة الرابعة <span class="ltr">1.5 kW</span>.';
  kit.controls.append(note);

  // ===== حالة المهام (مؤقّت مستقل عن حلقة الرسم) =====
  let effSince = 0;            // طابع بدء ثبات شرط eff80
  let settleAt = 0, pending = false, prevNoise = null; // «اختيار» = استقرار 400 ms
  let stage = 0;               // مهمة overload: 0 قبل الإنذار، 1 بعد إنذار الأمامية
  let bMin = 101, bMax = -1;   // تغطية المدى على الخلفية بلا إنذار
  let banner = '', bannerAt = 0;

  function touch() { settleAt = performance.now(); pending = true; }

  function state() {
    const s = SHAPES[idx], n = nSl.value, q = qSl.value;
    return { s, n, q, eta: efficiency(s, n, q), p: powerKW(s, n, q), db: noiseDb(s, n, q) };
  }

  function say(t) { banner = t; bannerAt = performance.now(); }

  // زر التسجيل: مهمة اختيار الشكل الأصغر حجمًا والأعلى تصريفًا
  function record() {
    const { s, eta } = state();
    if (s.key === 'forward' && eta < 0.65) {
      say(`سُجّلت: ريش منحنية للأمام — أصغر دفاعة وأعلى تصريف، والكفاءة ${(eta * 100).toFixed(1)}%`);
      complete('smallhigh');
    } else {
      say(`القراءة: كفاءة ${(eta * 100).toFixed(1)}% — حجم الدفاعة النسبي ${s.size.toFixed(2)}`);
    }
  }

  const timer = setInterval(() => {
    const now = performance.now();
    const { s, n, q, eta, p, db } = state();
    const over = p > MOTOR_KW;

    // 1) كفاءة لا تقل عن 80% وعدد ريش لا يتجاوز 16 — بثبات 600 ms
    if (eta >= 0.80 && n <= 16) {
      if (!effSince) effSince = now;
      else if (now - effSince > 600) complete('eff80');
    } else effSince = 0;

    // 2) فرق ضوضاء لا يقل عن 6 dB(A) بين اختيارين متتاليين
    if (pending && now - settleAt > 400) {
      pending = false;
      if (prevNoise !== null && Math.abs(db - prevNoise) >= 6) {
        say(`فرق الضوضاء ${Math.abs(db - prevNoise).toFixed(1)} dB(A) بين اختيارين`);
        complete('noise6');
      }
      prevNoise = db;
    }

    // 3) التحميل الزائد: أمامية تُنذر، ثم خلفية لا تُنذر على كامل المدى
    if (s.key === 'forward' && over && stage === 0) {
      stage = 1; bMin = 101; bMax = -1;
      say('إنذار تحميل زائد! القدرة تجاوزت المحرك — بدّل إلى ريش منحنية للخلف واكتسح المدى');
    }
    if (stage === 1 && s.key === 'backward') {
      if (over) { bMin = 101; bMax = -1; }
      else { bMin = Math.min(bMin, q); bMax = Math.max(bMax, q); }
      if (bMin <= 10 && bMax >= 95) {
        say('المنحنى الخلفي ذو قمة منبسطة — المحرك يغطي المدى كله بلا تحميل زائد');
        complete('overload');
      }
    }
  }, 160);

  kit.loop((c, dt, t) => {
    const W = kit.W, H = kit.H;
    const { s, n, q, eta, p, db } = state();
    const over = p > MOTOR_KW;

    // ===== الدفاعة =====
    const R = Math.min(W * 0.22, H * 0.34);
    const cx = W * 0.30, cy = H * 0.52;
    const rpm = 0.9 + q / 90;
    ang += dt * rpm * 1.7;

    // بيت المروحة الحلزوني
    c.save();
    c.strokeStyle = withAlpha(kit.pal.text, .38); c.lineWidth = 2;
    c.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.06) {
      const rr = R * (1.16 + 0.30 * a / (Math.PI * 2));
      const x = cx + rr * Math.cos(a - 0.6), y = cy + rr * Math.sin(a - 0.6);
      a === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.stroke();
    c.restore();

    // الريش
    const drawn = Math.min(n, 48);
    c.save();
    c.lineCap = 'round';
    c.strokeStyle = withAlpha(kit.pal.water, .95);
    c.lineWidth = Math.max(1.6, 9 / Math.sqrt(drawn));
    for (let i = 0; i < drawn; i++) {
      const a0 = ang + (i * Math.PI * 2) / drawn;
      c.beginPath();
      for (let u = 0; u <= 1.001; u += 0.25) {
        const rr = R * (0.45 + 0.55 * u);
        const aa = a0 + s.lean * 0.55 * u * u;
        const x = cx + rr * Math.cos(aa), y = cy + rr * Math.sin(aa);
        u === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke();
    }
    c.restore();

    // الصرة وعين السحب
    c.fillStyle = withAlpha(kit.pal.text, .22);
    c.beginPath(); c.arc(cx, cy, R * 0.40, 0, Math.PI * 2); c.fill();
    c.strokeStyle = withAlpha(kit.pal.text, .5); c.lineWidth = 1.4;
    c.beginPath(); c.arc(cx, cy, R * 0.40, 0, Math.PI * 2); c.stroke();

    // سهم الطرد (داخل اللوحة: cy − 1.5R ≥ 0.52H − 0.51H > 0)
    const outY = cy - R * 1.30;
    arrow(c, cx + R * 0.9, outY, cx + R * 1.75, outY, { color: kit.pal.amber });
    label(c, 'خروج الهواء', cx + R * 1.78, outY - 12, { size: 11.5, align: 'left' });
    label(c, `ريش ${s.ar}`, cx, cy + R * 1.62, { size: 13, color: kit.pal.text, align: 'center', weight: 800 });

    // جسيمات الهواء (محدودة)
    const np = Math.min(22, 6 + Math.round(q / 6));
    c.fillStyle = withAlpha(kit.pal.water2, .8);
    for (let i = 0; i < np; i++) {
      const ph = (t * (0.5 + q / 130) + i / np) % 1;
      const x = cx + R * 0.9 + ph * R * 0.9, y = outY + Math.sin(i * 2.1 + t * 3) * 4;
      c.beginPath(); c.arc(x, y, 2.1, 0, Math.PI * 2); c.fill();
    }

    // ===== الأعمدة =====
    const bx = W * 0.54, bw = W * 0.40;
    const bars = [
      { t: 'الكفاءة η', v: eta / 0.9, txt: `${(eta * 100).toFixed(1)}%`, col: kit.pal.ok },
      { t: 'القدرة P', v: p / 2.4, txt: `${p.toFixed(2)} kW`, col: over ? kit.pal.bad : kit.pal.amber },
      { t: 'الضوضاء', v: (db - 55) / 40, txt: `${db.toFixed(1)} dB(A)`, col: kit.pal.badge },
      { t: 'حجم الدفاعة', v: s.size, txt: s.size.toFixed(2), col: kit.pal.water },
    ];
    bars.forEach((b, i) => {
      const y = H * 0.22 + i * H * 0.16;
      c.fillStyle = withAlpha(kit.pal.text, .08);
      c.fillRect(bx, y, bw, 13);
      c.fillStyle = b.col;
      c.fillRect(bx, y, bw * clamp01(b.v), 13);
      label(c, b.t, bx + bw, y - 9, { size: 11.5, align: 'right' });
      label(c, b.txt, bx, y - 9, { size: 12, color: b.col, align: 'left', weight: 800 });
    });

    // خط حدّ المحرك على عمود القدرة
    const py = H * 0.22 + H * 0.16;
    const lx = bx + bw * (MOTOR_KW / 2.4);
    c.strokeStyle = kit.pal.bad; c.lineWidth = 2;
    c.beginPath(); c.moveTo(lx, py - 4); c.lineTo(lx, py + 17); c.stroke();
    label(c, 'حدّ المحرك 1.5 kW', lx, py + 27, { size: 10.5, color: kit.pal.bad, align: 'center' });

    // مصباح الإنذار الوامض
    if (over && Math.sin(t * 9) > 0) {
      c.fillStyle = withAlpha(kit.pal.bad, .9);
      c.beginPath(); c.arc(W - 18, 18, 8, 0, Math.PI * 2); c.fill();
      label(c, 'تحميل زائد', W - 32, 18, { size: 12, color: kit.pal.bad, align: 'right', weight: 800 });
    }

    // شريط الرسائل
    if (banner && performance.now() - bannerAt < 4200)
      label(c, banner, W / 2, H - 10, { size: 12, color: kit.pal.ok, align: 'center' });

    if (pulse > 0) {
      c.strokeStyle = withAlpha(kit.pal.ok, 0.25 + 0.5 * pulse);
      c.lineWidth = 3;
      c.strokeRect(2, 2, W - 4, H - 4);
      pulse = Math.max(0, pulse - dt * 1.2);
    }

    const key = `${idx}|${n}|${q}`;
    if (key !== lastKey) {
      lastKey = key;
      read.set([
        { label: 'الكفاءة', value: `${(eta * 100).toFixed(1)} %`, color: kit.pal.ok },
        { label: 'القدرة', value: `${p.toFixed(2)} kW`, color: over ? kit.pal.bad : kit.pal.amber },
        { label: 'الضوضاء', value: `${db.toFixed(1)} dB(A)`, color: kit.pal.badge },
        { label: 'الريش', value: `${n}`, color: kit.pal.water },
      ]);
    }
  });

  return {
    destroy() { clearInterval(timer); kit.destroy(); },
  };
}
