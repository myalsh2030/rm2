// تسلسل بدء التوربين الغازي — لوحة تحكم مبسّطة لخطوات التشغيل والإيقاف
// الأرقام من دليل العملي (وحدة التوربينات): 150 و600 و1980 و2700 و2800 و3000 rpm
// للبدء، و1800 ثم 84 rpm للإيقاف، وتبريد 5 دقائق، ومهلة إشارة اللهب 10 ثوانٍ.
// كل الألوان من kit.pal — لا hex صلب (لئلا ينكسر الوضع الفاتح).
import { SimKit, label, arrow, withAlpha } from './simkit.js';

const SIMMIN = 2000;      // الزمن مُسرَّع: دقيقة محاكاة = ثانيتان حقيقيتان
const COOL_MS = 5 * SIMMIN; // تبريد 5 دقائق قبل خفض السرعة
const FLAME_MS = 2200;    // زمن استقرار اللهب بعد أمر الاشتعال
const FLAME_LIMIT = 10000; // إن لم تصل إشارة اللهب خلال 10 ثوانٍ يُفصل التوربين

// نوافذ السرعة المسموح بها لكل أمر: [السرعة الاسمية، السماحية]
const WIN = {
  drain:  [150, 20],  ignite:  [600, 40],  starter: [1980, 60],
  exciter:[2700, 60], bleed:   [2800, 60], sync:    [3000, 30],
  ignoff: [1800, 60], drainOp: [84, 15],
};

const MARKS = [
  { n: 150,  t: 'غلق التصريف' },
  { n: 600,  t: 'الاشتعال' },
  { n: 1980, t: 'فصل البادئ' },
  { n: 2700, t: 'المحرض' },
  { n: 2800, t: 'غلق النزف' },
  { n: 3000, t: 'التوافق' },
];

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.62 });
  const read = kit.readout();

  // ===== الحالة =====
  const S = {
    drainShut: false, ignition: false, flame: false, igniteAt: 0, igniteOk: false,
    starterOff: false, exciterOn: false, bleedShut: false, synced: false,
    cooling: 0, coolDone: false, ignStopped: false, drainOpen: false,
    violations: 0, msg: 'ابدأ: ارفع السرعة بنظام بدء الحركة', msgKind: 'info',
  };
  let pulse = 0, flash = 0, lastKey = '';
  const done = new Set();

  const complete = (id) => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id); pulse = 1; ctx.completeMission(id);
  };

  const inWin = (k, n) => Math.abs(n - WIN[k][0]) <= WIN[k][1];
  const say = (t, kind = 'info') => { S.msg = t; S.msgKind = kind; };
  const violate = (t) => { S.violations++; flash = 1; say(t, 'bad'); };

  // ===== المنزلقات =====
  const nSl = kit.slider({
    label: 'سرعة العمود', min: 0, max: 3200, step: 10, value: 0, unit: 'rpm',
    fmt: v => Math.round(v),
  });
  const fSl = kit.slider({
    label: 'صمام التحكم في الوقود', min: 0, max: 100, step: 5, value: 0, unit: '%',
  });

  // ===== أوامر التشغيل =====
  const act = (key, ok, onOk, badTxt) => {
    const n = nSl.value;
    if (!ok()) { violate(badTxt); return; }
    if (!inWin(key, n)) { violate(`أمر خارج نافذة السرعة — الصحيح قرب ${WIN[key][0]}`); return; }
    onOk(n);
  };

  kit.buttons([
    { label: 'أغلق صمام التصريف', onclick: () => act('drain',
      () => !S.drainShut, () => {
        S.drainShut = true; say('أُغلق صمام تصريف وقود غرفة الاحتراق ✓', 'ok');
        if (S.violations === 0) complete('drain150');
      }, 'صمام التصريف مغلق أصلًا') },
    { label: 'شغّل الاشتعال الابتدائي', onclick: () => act('ignite',
      () => !S.ignition && !S.flame && S.drainShut,
      () => {
        S.ignition = true; S.igniteAt = performance.now();
        S.igniteOk = fSl.value >= 20;
        say(S.igniteOk ? 'شمعة البروبان تعمل… بانتظار إشارة اللهب' : 'اشتعال بلا وقود كافٍ!', S.igniteOk ? 'info' : 'bad');
      }, 'أغلق صمام التصريف أولًا، ولا تكرّر أمر الاشتعال') },
    { label: 'افصل بادئ الحركة', onclick: () => act('starter',
      () => S.flame && !S.starterOff,
      () => { S.starterOff = true; say('فُصل نظام بدء الحركة — التوربين يعتمد على نفسه ✓', 'ok'); },
      'لا يُفصل البادئ قبل ثبوت اللهب') },
    { label: 'شغّل المحرض', onclick: () => act('exciter',
      () => S.starterOff && !S.exciterOn,
      () => {
        S.exciterOn = true; say('غُلق مفتاح تغذية المحرض ✓', 'ok');
        if (S.starterOff) complete('starter1980');
      }, 'افصل بادئ الحركة أولًا') },
    { label: 'أغلق صمامات النزف', onclick: () => act('bleed',
      () => S.exciterOn && !S.bleedShut,
      () => { S.bleedShut = true; say('أُغلقت صمامات نزف الهواء — زال خطر الكبح ✓', 'ok'); },
      'شغّل المحرض أولًا') },
    { label: 'وافق المولد', onclick: () => act('sync',
      () => S.bleedShut && !S.synced,
      () => {
        S.synced = true; say('تطابق الجهد والتردد والأطوار — المولد على الشبكة 🎉', 'ok');
        if (S.violations === 0) complete('sync3000');
      }, 'أغلق صمامات النزف أولًا') },
  ]);

  // ===== أوامر الإيقاف =====
  kit.buttons([
    { label: 'ابدأ التبريد', cls: 'ghost', onclick: () => {
      if (!S.synced) { violate('التبريد يبدأ بعد التحميل على الشبكة'); return; }
      if (S.cooling) return;
      S.cooling = performance.now();
      // المصدر (كتاب العملي، إيقاف التوربينة الغازية): يُفتح صمام نزف الهواء مع بدء
      // خفض السرعة تفاديًا للكبح (surge). فإبقاؤه مغلقًا يناقض المصدر واللوحة معًا.
      S.bleedShut = false;
      say('خُفضت الأحمال — تبريد جارٍ، وفُتحت صمامات النزف لتفادي الكبح عند خفض السرعة', 'info');
    } },
    { label: 'أوقف الاشتعال', cls: 'ghost', onclick: () => act('ignoff',
      () => S.coolDone && !S.ignStopped,
      () => {
        S.ignStopped = true; S.flame = false; S.ignition = false;
        say('أُوقف الاشتعال وغُلقت صمامات الوقود ✓', 'ok');
      }, 'أكمل التبريد أولًا') },
    { label: 'افتح صمام التصريف', cls: 'ghost', onclick: () => act('drainOp',
      () => S.ignStopped && !S.drainOpen,
      () => {
        S.drainOpen = true; say('فُتح صمام التصريف — لا وقود متجمّع أسفل الغرفة ✓', 'ok');
        complete('shutdown');
      }, 'أوقف الاشتعال أولًا') },
    { label: 'إعادة ضبط', cls: 'ghost', onclick: () => {
      Object.assign(S, {
        drainShut: false, ignition: false, flame: false, igniteAt: 0, igniteOk: false,
        starterOff: false, exciterOn: false, bleedShut: false, synced: false,
        cooling: 0, coolDone: false, ignStopped: false, drainOpen: false, violations: 0,
      });
      nSl.set(0); fSl.set(0); say('أُعيد الضبط — ابدأ من جديد بلا مخالفات');
    } },
  ]);

  // ===== حلقة المنطق (مستقلة عن الرسم كي لا تتجمّد خارج الشاشة) =====
  const timer = setInterval(() => {
    const now = performance.now();
    if (S.ignition && !S.flame) {
      if (S.igniteOk && now - S.igniteAt >= FLAME_MS) {
        S.flame = true; say('وصلت إشارة اللهب من مراقبات اللهب ✓', 'ok');
        if (inWin('ignite', nSl.value) && now - S.igniteAt <= FLAME_LIMIT) complete('ignite600');
      } else if (now - S.igniteAt > FLAME_LIMIT) {
        S.ignition = false; violate('فشل الاشتعال خلال المهلة — فُصل التوربين');
      }
    }
    if (S.cooling && !S.coolDone && now - S.cooling >= COOL_MS) {
      S.coolDone = true; say('اكتمل التبريد — اخفض السرعة تدريجيًّا', 'ok');
    }
  }, 120);

  // ===== جسيمات الهواء =====
  const P = Array.from({ length: 26 }, () => ({ p: Math.random(), o: Math.random() * 2 - 1 }));

  kit.loop((c, dt, t) => {
    const W = kit.W, H = kit.H, p = kit.pal;
    const n = nSl.value, fuel = fSl.value;
    const y0 = H * 0.62;

    // ===== شريط السرعة العلوي =====
    const bx0 = W * 0.08, bx1 = W * 0.92, by = H * 0.13;
    const X = v => bx0 + (bx1 - bx0) * Math.min(v, 3200) / 3200;
    c.strokeStyle = p.line; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(bx0, by); c.lineTo(bx1, by); c.stroke();
    c.strokeStyle = S.synced ? p.ok : p.water; c.lineWidth = 6;
    c.beginPath(); c.moveTo(bx0, by); c.lineTo(X(n), by); c.stroke();
    MARKS.forEach((m, i) => {
      const hit = Math.abs(n - m.n) <= 60;
      c.strokeStyle = hit ? p.amber : withAlpha(p.text, .35); c.lineWidth = hit ? 2.4 : 1.4;
      c.beginPath(); c.moveTo(X(m.n), by - 9); c.lineTo(X(m.n), by + 9); c.stroke();
      label(c, m.t, X(m.n), by + (i % 2 ? 24 : -20), {
        size: 10.5, align: 'center', color: hit ? p.amber : p.text2, weight: 700 });
    });
    c.fillStyle = p.text;
    c.beginPath(); c.arc(X(n), by, 5.5, 0, Math.PI * 2); c.fill();

    // ===== الهيكل =====
    const sh = H * 0.055;
    c.strokeStyle = withAlpha(p.text, .5); c.lineWidth = 2;

    // مدخل الهواء (بيت المرشحات)
    box(c, W * 0.88, y0 - H * 0.13, W * 0.09, H * 0.26, withAlpha(p.water, .16), p.line);
    label(c, 'مدخل الهواء', W * 0.925, y0 + H * 0.17, { size: 10.5, align: 'center', color: p.text2 });

    // الضاغط المحوري (يضيق باتجاه السريان)
    trap(c, W * 0.65, W * 0.86, y0, H * 0.10, H * 0.16, withAlpha(p.water2, .22), p.line);
    label(c, 'ضاغط الهواء', W * 0.755, y0 + H * 0.17, { size: 11, align: 'center', color: p.text2 });

    // صمامات نزف الهواء على جسم الضاغط
    const bleedC = S.bleedShut ? p.ok : p.amber;
    [0.70, 0.76].forEach(fx => {
      c.strokeStyle = bleedC; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(W * fx, y0 - H * 0.06); c.lineTo(W * fx, y0 - H * 0.15); c.stroke();
      if (!S.bleedShut) arrow(c, W * fx, y0 - H * 0.15, W * fx, y0 - H * 0.21, { color: bleedC, width: 2, head: 5 });
    });
    label(c, S.bleedShut ? 'نزف مغلق' : 'نزف مفتوح', W * 0.73, y0 - H * 0.245,
      { size: 10, align: 'center', color: bleedC });

    // غرفة الاحتراق
    const cxC = W * 0.585, cwC = W * 0.075, cyT = y0 - H * 0.36;
    box(c, cxC - cwC / 2, cyT, cwC, H * 0.30, withAlpha(p.bad, S.flame ? .22 : .08), p.line);
    label(c, 'غرفة الاحتراق', cxC, cyT - 12, { size: 10.5, align: 'center', color: p.text2 });
    if (S.flame) {
      const g = c.createLinearGradient(0, cyT + H * 0.06, 0, cyT + H * 0.26);
      g.addColorStop(0, withAlpha(p.amber, .85));
      g.addColorStop(1, withAlpha(p.bad, .7));
      c.fillStyle = g;
      const fw = cwC * (0.34 + 0.06 * Math.sin(t * 9));
      c.beginPath();
      c.moveTo(cxC, cyT + H * 0.05);
      c.quadraticCurveTo(cxC + fw, cyT + H * 0.17, cxC, cyT + H * 0.27);
      c.quadraticCurveTo(cxC - fw, cyT + H * 0.17, cxC, cyT + H * 0.05);
      c.fill();
    }
    // صمام تصريف الوقود أسفل الغرفة
    c.strokeStyle = S.drainShut && !S.drainOpen ? p.ok : p.amber; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(cxC, cyT + H * 0.30); c.lineTo(cxC, y0 - H * 0.02); c.stroke();
    label(c, S.drainShut && !S.drainOpen ? 'تصريف مغلق' : 'تصريف مفتوح', cxC, y0 + H * 0.17,
      { size: 10, align: 'center', color: S.drainShut && !S.drainOpen ? p.ok : p.amber });

    // التوربينة (تتسع باتجاه السريان)
    trap(c, W * 0.34, W * 0.545, y0, H * 0.17, H * 0.10, withAlpha(p.badge, .22), p.line);
    label(c, 'التوربينة', W * 0.44, y0 + H * 0.17, { size: 11, align: 'center', color: p.text2 });

    // مدخنة العادم
    box(c, W * 0.255, y0 - H * 0.30, W * 0.07, H * 0.36, withAlpha(p.text, .07), p.line);
    label(c, 'العادم', W * 0.29, y0 - H * 0.32, { size: 10.5, align: 'center', color: p.text2 });

    // العمود + صندوق التروس + المولد + المحرض
    // المصدر (شكل ٤-١): المولد وصندوق التروس والمحرض على جهة **مدخل الهواء/الضاغط**
    // (يمين الرسم) لا جهة العادم (يسار) — فلا يعبر عمود الإدارة مجرى العادم.
    c.fillStyle = withAlpha(p.text, .35);
    c.fillRect(W * 0.34, y0 - 3, W * 0.63, 6);   // العمود من التوربينة يمينًا حتى المحرض
    box(c, W * 0.80, y0 - sh, W * 0.045, sh * 2, withAlpha(p.text, .10), p.line);
    label(c, 'صندوق التروس', W * 0.822, y0 + H * 0.14, { size: 9.5, align: 'center', color: p.text2 });
    box(c, W * 0.865, y0 - H * 0.09, W * 0.10, H * 0.18,
      withAlpha(S.synced ? p.ok : p.text, S.synced ? .22 : .08), p.line);
    label(c, 'المولد', W * 0.915, y0 + H * 0.14, { size: 10.5, align: 'center', color: p.text2 });
    c.fillStyle = S.exciterOn ? p.ok : withAlpha(p.text, .18);
    c.beginPath(); c.arc(W * 0.965, y0, W * 0.022, 0, Math.PI * 2); c.fill();
    label(c, 'المحرض', W * 0.965, y0 + H * 0.11, { size: 10, align: 'center', color: p.text2 });

    // ===== جسيمات الهواء =====
    const sp = n / 3200;
    c.fillStyle = withAlpha(p.water, .75);
    P.forEach(q => {
      q.p += dt * (0.06 + sp * 0.55);
      if (q.p > 1) q.p -= 1;
      const px = W * (0.95 - 0.63 * q.p);
      const py = y0 + q.o * H * 0.055 * (1 - 0.4 * q.p);
      c.beginPath(); c.arc(px, py, 1.9, 0, Math.PI * 2); c.fill();
    });
    if (S.flame) {
      c.fillStyle = withAlpha(p.bad, .6);
      P.slice(0, 12).forEach(q => {
        const px = W * (0.545 - 0.29 * q.p);
        c.beginPath(); c.arc(px, y0 + q.o * H * 0.05, 2.1, 0, Math.PI * 2); c.fill();
      });
    }

    // ===== شريط الحالة =====
    if (flash > 0) { flash = Math.max(0, flash - dt * 1.2); }
    if (pulse > 0) { pulse = Math.max(0, pulse - dt * 1.2); }
    const col = S.msgKind === 'bad' ? p.bad : S.msgKind === 'ok' ? p.ok : p.text2;
    label(c, S.msg, W / 2, H - 12, { size: 12, align: 'center', color: col });
    if (S.cooling && !S.coolDone) {
      const left = Math.max(0, COOL_MS - (performance.now() - S.cooling)) / SIMMIN;
      label(c, `تبريد… باقٍ ${left.toFixed(1)} دقيقة (زمن مُسرَّع)`, W / 2, H - 30,
        { size: 11.5, align: 'center', color: p.amber });
    }
    if (flash > 0) {
      c.strokeStyle = withAlpha(p.bad, flash * .8); c.lineWidth = 4;
      c.strokeRect(2, 2, W - 4, H - 4);
    } else if (pulse > 0) {
      c.strokeStyle = withAlpha(p.ok, pulse * .8); c.lineWidth = 4;
      c.strokeRect(2, 2, W - 4, H - 4);
    }

    // ===== القراءات =====
    const key = `${n}|${fuel}|${S.flame}|${S.violations}|${S.synced}|${S.bleedShut}|${S.drainShut}|${S.coolDone}|${S.drainOpen}`;
    if (key !== lastKey) {
      lastKey = key;
      read.set([
        { label: 'السرعة', value: `${Math.round(n)} rpm`, color: p.water },
        { label: 'الوقود', value: `${fuel} %`, color: p.amber },
        { label: 'اللهب', value: S.flame ? 'موجود' : 'لا يوجد', color: S.flame ? p.ok : p.text2 },
        { label: 'المخالفات', value: `${S.violations}`, color: S.violations ? p.bad : p.ok },
      ]);
    }
  });

  return { destroy() { clearInterval(timer); kit.destroy(); } };
}

// مستطيل بحدّ
function box(c, x, y, w, h, fill, stroke) {
  c.fillStyle = fill; c.fillRect(x, y, w, h);
  c.strokeStyle = stroke; c.lineWidth = 1.6; c.strokeRect(x, y, w, h);
}

// شبه منحرف حول محور أفقي (يمثل الضاغط أو التوربينة)
function trap(c, x0, x1, yc, hL, hR, fill, stroke) {
  c.beginPath();
  c.moveTo(x0, yc - hL / 2); c.lineTo(x1, yc - hR / 2);
  c.lineTo(x1, yc + hR / 2); c.lineTo(x0, yc + hL / 2);
  c.closePath();
  c.fillStyle = fill; c.fill();
  c.strokeStyle = stroke; c.lineWidth = 1.6; c.stroke();
}
