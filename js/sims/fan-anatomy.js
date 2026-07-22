// طاولة تشريح المروحة: تركيب مروحة الطرد المركزي + مسار الهواء المحوري + نقل الحركة
// المصدر الفيزيائي: content/th02.md (ص72-75: أنواع المراوح، نقل الحركة بالسيور)
//                    content/lab18.md (ص81-83: اتجاه سريان الهواء في الطاردة والمحورية)
// عقد المحاكيات: الألوان من kit.pal حصرًا — ممنوع hex صلب.
import { SimKit, label, arrow, withAlpha } from './simkit.js';
import { el } from '../ui.js';

// ترتيب التركيب الصحيح لمروحة الطرد المركزي (th02 ص74 + lab18 ص81)
const PARTS = [
  { key: 'frame',    name: 'الإطار القاعدي' },
  { key: 'motor',    name: 'المحرك الكهربائي' },
  { key: 'housing',  name: 'جسم المروحة الحلزوني' },
  { key: 'impeller', name: 'الدفاعة (الريش)' },
  { key: 'inlet',    name: 'فتحة دخول الهواء' },
  { key: 'outlet',   name: 'فتحة خروج الهواء' },
];
// ترتيب عرض الأزرار مبعثر عمدًا عن ترتيب التركيب الصحيح
const SHUFFLE = ['impeller', 'outlet', 'frame', 'inlet', 'motor', 'housing'];

// ثوابت مثال الكتاب (th02 ص75): محرك 1165 rpm بطارة 175mm يقود دفاعة 250mm → 815.5 rpm
const N_MOTOR = 1165, D_MOTOR = 175, D_FAN_BASE = 250;
const N_FAN_BASE = N_MOTOR * D_MOTOR / D_FAN_BASE; // 815.5 rpm

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.66 });
  const read = kit.readout();

  let scene = 'centri'; // centri | axial | drive
  const done = new Set();
  let pulse = 0;
  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id); pulse = 1; ctx.completeMission(id);
  };

  // يجمع كل الصفوف المُنشأة أثناء build() داخل غلاف واحد قابل للإخفاء
  function group(build) {
    const wrap = el('div');
    kit.controls.append(wrap);
    build();
    while (wrap.nextSibling) wrap.append(wrap.nextSibling);
    return wrap;
  }
  function showGroup(g, on) { g.style.display = on ? '' : 'none'; }

  // ===== أزرار اختيار المشهد =====
  const sceneBtns = kit.buttons([
    { label: 'تركيب الطاردة المركزية', onclick: () => setScene('centri') },
    { label: 'مسار المروحة المحورية', onclick: () => setScene('axial') },
    { label: 'نقل الحركة', onclick: () => setScene('drive') },
  ]);
  function paintSceneBtns() {
    const map = { centri: 0, axial: 1, drive: 2 };
    sceneBtns.forEach((b, i) => { b.className = `btn sm ${i === map[scene] ? '' : 'secondary'}`; });
  }

  // ===== مشهد التركيب =====
  let progress = []; // مفاتيح الأجزاء الموضوعة بالترتيب الصحيح حتى الآن
  let flashBad = 0;
  const partBtns = {};
  const centriGroup = group(() => {
    const btns = kit.buttons(SHUFFLE.map(key => ({
      label: PARTS.find(p => p.key === key).name,
      cls: 'secondary',
      onclick: () => clickPart(key),
    })));
    SHUFFLE.forEach((key, i) => { partBtns[key] = btns[i]; });
  });
  function clickPart(key) {
    const expected = PARTS[progress.length]?.key;
    if (key === expected) {
      progress.push(key);
      if (progress.length === PARTS.length) complete('assemble6');
    } else {
      progress = [];
      flashBad = 1;
    }
    paintPartBtns();
  }
  function paintPartBtns() {
    SHUFFLE.forEach(key => {
      const placed = progress.includes(key);
      partBtns[key].className = `btn sm ${placed ? '' : 'secondary'}`;
    });
  }
  paintPartBtns();

  // ===== مشهد المسار المحوري =====
  let inSl, outSl;
  const axialGroup = group(() => {
    inSl = kit.slider({ label: 'زاوية فتحة الدخول', min: 0, max: 180, step: 5, value: 20, unit: '°' });
    outSl = kit.slider({ label: 'زاوية فتحة الخروج', min: 0, max: 180, step: 5, value: 110, unit: '°' });
  });

  // ===== مشهد نقل الحركة =====
  let driveType = 'direct'; // direct | belt | variable
  const driveBtns = [];
  const driveGroup = group(() => {
    const btns = kit.buttons([
      { label: 'مباشر (سرعة ثابتة)', onclick: () => setDrive('direct') },
      { label: 'سيور (متغيّر)', onclick: () => setDrive('belt') },
      { label: 'متغيّر هيدروليكي/مغناطيسي', onclick: () => setDrive('variable') },
    ]);
    driveBtns.push(...btns);
  });
  var dFanSl;
  const driveGroup2 = group(() => {
    dFanSl = kit.slider({ label: 'قطر طارة المروحة D(fan)', min: 150, max: 350, step: 5, value: D_FAN_BASE, unit: 'mm' });
  });
  function setDrive(t) {
    driveType = t;
    driveBtns.forEach((b, i) => {
      const on = (i === 0 && t === 'direct') || (i === 1 && t === 'belt') || (i === 2 && t === 'variable');
      b.className = `btn sm ${on ? '' : 'secondary'}`;
    });
  }
  setDrive('direct');

  function setScene(s) {
    scene = s;
    paintSceneBtns();
    showGroup(centriGroup, s === 'centri');
    showGroup(axialGroup, s === 'axial');
    showGroup(driveGroup, s === 'drive');
    showGroup(driveGroup2, s === 'drive');
  }
  setScene('centri');

  let lastKey = '';

  kit.loop((c, dt, t) => {
    const W = kit.W, H = kit.H, p = kit.pal;
    if (flashBad > 0) flashBad = Math.max(0, flashBad - dt * 2);
    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.4);

    if (scene === 'centri') drawCentri(c, W, H, p, t);
    else if (scene === 'axial') drawAxial(c, W, H, p, t);
    else drawDrive(c, W, H, p, t);

    const key = `${scene}|${progress.length}|${inSl.value}|${outSl.value}|${driveType}|${dFanSl.value}`;
    if (key !== lastKey) { lastKey = key; updateReadout(); }
  });

  function drawCentri(c, W, H, p, t) {
    label(c, 'اضغط الأجزاء بالترتيب الصحيح لتركيب مروحة الطرد المركزي (lab18 ص81)', W / 2, 18, { size: 11.5, color: p.text2, align: 'center' });
    const margin = 24, top = 34, cols = 3, rows = 2;
    const slotW = (W - margin * 2) / cols;
    const slotH = (H - top - 16) / rows;
    PARTS.forEach((part, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const cx = margin + slotW * (col + 0.5);
      const cy = top + slotH * (row + 0.5);
      const bw = slotW * 0.82, bh = slotH * 0.58;
      const placed = progress.includes(part.key);
      const isNext = i === progress.length;
      c.save();
      c.fillStyle = placed ? withAlpha(p.ok, 0.28) : (isNext && flashBad > 0 ? withAlpha(p.bad, 0.25) : withAlpha(p.text, 0.06));
      c.strokeStyle = placed ? p.ok : (isNext ? p.amber : withAlpha(p.text, 0.35));
      c.lineWidth = placed ? 2.2 : 1.4;
      roundRect(c, cx - bw / 2, cy - bh / 2, bw, bh, 8);
      c.fill(); c.stroke();
      c.restore();
      label(c, `${i + 1}`, cx - bw / 2 + 12, cy - bh / 2 + 12, { size: 11, color: placed ? p.ok : p.text2, align: 'center' });
      label(c, part.name, cx, cy + 3, { size: 11.5, color: placed ? p.text : p.text2, align: 'center', weight: placed ? 800 : 600 });
      if (i > 0) arrow(c, margin + slotW * (col === 0 ? cols - 0.5 : col - 0.32), top + slotH * (row + 0.5), cx - bw / 2 - 4, cy, { color: withAlpha(p.text2, 0.4), width: 1.4 });
    });
    label(c, `${progress.length} / ${PARTS.length} أجزاء بلا خطأ`, W / 2, H - 10, { size: 12, color: pulse > 0 ? p.ok : p.text2, align: 'center' });
  }

  function drawAxial(c, W, H, p, t) {
    const inA = inSl.value, outA = outSl.value, diff = Math.abs(outA - inA);
    label(c, 'حدّد اتجاه فتحتَي الدخول والخروج (lab18 ص83: المحورية سريانها موازٍ للمحور)', W / 2, 18, { size: 11, color: p.text2, align: 'center' });
    const cy = H * 0.55, shaftLen = W * 0.4;
    const leftX = W / 2 - shaftLen / 2, rightX = W / 2 + shaftLen / 2;
    // المحور
    c.strokeStyle = withAlpha(p.text, 0.55); c.lineWidth = 10; c.lineCap = 'round';
    c.beginPath(); c.moveTo(leftX, cy); c.lineTo(rightX, cy); c.stroke();
    label(c, 'المحور', W / 2, cy - 16, { size: 11, color: p.text2, align: 'center' });
    // فتحة الدخول
    const L = Math.min(W, H) * 0.22;
    const inRad = (180 - inA) * Math.PI / 180;
    arrow(c, leftX, cy, leftX + L * Math.cos(inRad), cy + L * Math.sin(inRad), { color: p.water, width: 3 });
    label(c, 'دخول', leftX - 6, cy, { size: 12, color: p.water, align: 'right' });
    // فتحة الخروج
    const outRad = -outA * Math.PI / 180;
    arrow(c, rightX, cy, rightX + L * Math.cos(outRad), cy + L * Math.sin(outRad), { color: p.amber, width: 3 });
    label(c, 'خروج', rightX + 6, cy, { size: 12, color: p.amber, align: 'left' });
    const ok = diff <= 5;
    if (ok) complete('axial0');
    label(c, `الزاوية بين الفتحتين: ${diff.toFixed(0)}°`, W / 2, H - 14, { size: 13, color: ok ? p.ok : p.text2, align: 'center', weight: 800 });
    label(c, ok ? 'سريان محوري ✓' : 'اضبط الزاويتين حتى يتطابقا (صفر°)', W / 2, H - 34, { size: 11.5, color: ok ? p.ok : p.text2, align: 'center' });
  }

  function drawDrive(c, W, H, p, t) {
    const dFan = dFanSl.value;
    const nFan = N_MOTOR * D_MOTOR / dFan;
    const pct = (nFan - N_FAN_BASE) / N_FAN_BASE * 100;
    const allowed = driveType !== 'direct';
    label(c, 'th02 ص75: N(fan) = N(motor) × D(motor) / D(fan)', W / 2, 18, { size: 11.5, color: p.text2, align: 'center' });
    // طارة المحرك والمروحة (دوائر بنصف قطر يمثل القطر النسبي)
    const scale = Math.min(W, H) * 0.0011;
    const cyM = H * 0.62, cyF = H * 0.62;
    const cxM = W * 0.72, cxF = W * 0.3;
    const rM = D_MOTOR * scale, rF = dFan * scale;
    drawSheave(c, cxM, cyM, rM, p.water, 'المحرك', t, N_MOTOR, p);
    drawSheave(c, cxF, cyF, rF, allowed ? p.amber : withAlpha(p.text2, 0.7), 'المروحة', t, allowed ? nFan : N_MOTOR, p);
    if (driveType === 'belt') {
      c.save();
      c.strokeStyle = withAlpha(p.text, 0.6); c.lineWidth = 3;
      c.beginPath(); c.moveTo(cxF, cyF - rF); c.lineTo(cxM, cyM - rM); c.stroke();
      c.beginPath(); c.moveTo(cxF, cyF + rF); c.lineTo(cxM, cyM + rM); c.stroke();
      c.restore();
    } else if (driveType === 'direct') {
      c.strokeStyle = withAlpha(p.text, 0.55); c.lineWidth = 5;
      c.beginPath(); c.moveTo(cxF + rF, cyF); c.lineTo(cxM - rM, cyM); c.stroke();
    } else {
      label(c, '~ وصلة هيدروليكية/مغناطيسية ~', (cxF + cxM) / 2, cyM - Math.max(rM, rF) - 14, { size: 10.5, color: p.text2, align: 'center' });
    }
    const pctTxt = `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;
    label(c, allowed ? `سرعة المروحة: ${nFan.toFixed(0)} rpm (${pctTxt} عن الأساس ${N_FAN_BASE.toFixed(0)})` : `سرعة المروحة = سرعة المحرك: ${N_MOTOR} rpm (لا تحكّم)`,
      W / 2, H - 16, { size: 12, color: allowed && Math.abs(pct) >= 20 ? p.ok : p.text2, align: 'center', weight: 700 });
    if (allowed && Math.abs(pct) >= 20) complete('drive20');
  }

  function drawSheave(c, cx, cy, r, color, name, t, rpm, p) {
    c.save();
    c.translate(cx, cy);
    c.rotate(t * rpm / 60 * Math.PI * 2 * 0.15);
    c.strokeStyle = color; c.lineWidth = 3;
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke();
    }
    c.restore();
    label(c, name, cx, cy + r + 16, { size: 11.5, color: p.text2, align: 'center' });
  }

  function updateReadout() {
    if (scene === 'centri') {
      read.set([
        { label: 'الأجزاء المركّبة', value: `${progress.length}/${PARTS.length}`, color: kit.pal.ok },
        { label: 'الخطوة التالية', value: progress.length < PARTS.length ? PARTS[progress.length].name : 'اكتمل التركيب', color: kit.pal.amber },
      ]);
    } else if (scene === 'axial') {
      const diff = Math.abs(outSl.value - inSl.value);
      read.set([
        { label: 'زاوية الدخول', value: `${inSl.value}°`, color: kit.pal.water },
        { label: 'زاوية الخروج', value: `${outSl.value}°`, color: kit.pal.amber },
        { label: 'الفرق بينهما', value: `${diff.toFixed(0)}°`, color: diff <= 5 ? kit.pal.ok : kit.pal.text2 },
      ]);
    } else {
      const dFan = dFanSl.value;
      const nFan = N_MOTOR * D_MOTOR / dFan;
      const pct = (nFan - N_FAN_BASE) / N_FAN_BASE * 100;
      read.set([
        { label: 'نظام النقل', value: driveType === 'direct' ? 'مباشر' : driveType === 'belt' ? 'سيور' : 'متغيّر', color: kit.pal.badge },
        { label: 'D(fan)', value: `${dFan} mm`, color: kit.pal.amber },
        { label: 'N(fan)', value: `${nFan.toFixed(0)} rpm`, color: kit.pal.water },
        { label: 'التغيّر', value: `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`, color: Math.abs(pct) >= 20 ? kit.pal.ok : kit.pal.text2 },
      ]);
    }
  }
  updateReadout();

  return { destroy() { kit.destroy(); } };
}

// مستطيل بزوايا مدوّرة
function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
