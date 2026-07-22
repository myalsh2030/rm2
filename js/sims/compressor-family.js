// شجرة الضواغط: سبعة ضواغط وفرعان (موجب الإزاحة / ديناميكي) + مانومترا سحب وطرد
// المرجع الفيزيائي: content/th13.md ، th14.md ، th15.md (الوحدة السادسة - الضواغط)
// - الترددي والريشي (مفرد ومتعدد) موجبا الإزاحة وتُتحكَّم فيهما صمامات سحب/طرد حقيقية.
// - اللولبي (مزدوج وأحادي) والحلزوني (سكرول) موجبا الإزاحة أيضًا، لكن الانضغاط فيهما
//   يتم بتناقص حجم الحيز بين الأجزاء المتعاشقة تدريجيًا — بلا صمامات تتحكم بالمسار.
// - الطارد المركزي وحده ديناميكي: سريان مستمر عبر الدفاعة، «لا توجد صمامات تمنع أو تسمح
//   بالسريان» (th15 ص153) — لذا هو الإجابة الوحيدة لمهمة novalve.
// - نسبة الانضغاط = ضغط الطرد ÷ ضغط السحب (th13، مصطلح ٤).
import { SimKit, label, arrow, withAlpha } from './simkit.js';
import { el } from '../ui.js';

// السبعة: الاسم، الفرع الصحيح (pd = موجب الإزاحة، dyn = ديناميكي)
const ITEMS = [
  { name: 'ترددي (مكبس)', group: 'pd' },
  { name: 'ريشي مفرد', group: 'pd' },
  { name: 'ريشي متعدد', group: 'pd' },
  { name: 'لولبي مزدوج', group: 'pd' },
  { name: 'لولبي أحادي', group: 'pd' },
  { name: 'حلزوني (سكرول)', group: 'pd' },
  { name: 'طارد مركزي', group: 'dyn' },
];
const NOVALVE_IDX = 6; // الطارد المركزي وحده بلا صمامات
const REASONS = [
  'السريان مستمر عبر الدفاعة فلا صمامات تتحكم بالمسار',
  'لأنه أصغر حجمًا من بقية الضواغط',
  'لأنه لا يحتاج زيتًا للتزييت',
];
const REASON_OK = 0;

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.86 });

  const done = new Set();
  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id);
    ctx.completeMission(id);
  };

  // ===== حالة المهمة ١: التصنيف =====
  const assign = new Array(7).fill(null); // 'pd' | 'dyn' | null

  // ===== حالة المهمة ٢: الضاغط بلا صمامات =====
  let pickedValveless = null;
  let pickedReason = null;

  // ===== حالة المهمة ٣: نسبة الانضغاط =====
  // مديات تسمح ببلوغ 2 bar و14 bar بالضبط
  let suction = 1;   // bar (افتراضي لا يحقق الشرط)
  let discharge = 4; // bar (افتراضي لا يحقق الشرط: نسبة 4 فقط)

  // ————— بناء لوحة التصنيف —————
  const treeHead = el('div', { class: 'sim-row' }, el('b', {}, 'صنّف الضواغط السبعة كلها:'));
  kit.controls.append(treeHead);

  const sortRows = [];
  ITEMS.forEach((it, i) => {
    const bPd = el('button', { class: 'btn sm secondary' }, 'موجب الإزاحة');
    const bDyn = el('button', { class: 'btn sm secondary' }, 'ديناميكي');
    const paintRow = () => {
      bPd.className = `btn sm ${assign[i] === 'pd' ? '' : 'secondary'}`;
      bDyn.className = `btn sm ${assign[i] === 'dyn' ? '' : 'secondary'}`;
    };
    bPd.addEventListener('click', () => { assign[i] = 'pd'; paintRow(); checkSort(); });
    bDyn.addEventListener('click', () => { assign[i] = 'dyn'; paintRow(); checkSort(); });
    paintRow();
    const row = el('div', { class: 'sim-row', style: 'flex-wrap:wrap; gap:6px' },
      el('span', { style: 'min-width:110px; display:inline-block' }, it.name), bPd, bDyn);
    kit.controls.append(row);
    sortRows.push({ row, i });
  });

  function checkSort() {
    if (assign.some(a => a === null)) return;
    const ok = ITEMS.every((it, i) => assign[i] === it.group);
    if (ok) complete('sort7');
  }

  // ————— لوحة الضاغط بلا صمامات —————
  kit.controls.append(el('div', { class: 'sim-row' }, el('b', {}, 'أيّ ضاغط لا يحتوي صمامات؟ اختره وعلّل:')));
  const pickRow = el('div', { class: 'sim-btns', style: 'flex-wrap:wrap' });
  const pickBtns = ITEMS.map((it, i) => {
    const b = el('button', { class: 'btn sm secondary' }, it.name);
    b.addEventListener('click', () => { pickedValveless = i; paintPick(); checkNoValve(); });
    pickRow.append(b);
    return b;
  });
  kit.controls.append(pickRow);
  const paintPick = () => pickBtns.forEach((b, i) => { b.className = `btn sm ${i === pickedValveless ? '' : 'secondary'}`; });

  const reasonRow = el('div', { class: 'sim-btns', style: 'flex-wrap:wrap' });
  const reasonBtns = REASONS.map((r, i) => {
    const b = el('button', { class: 'btn sm secondary' }, r);
    b.addEventListener('click', () => { pickedReason = i; paintReason(); checkNoValve(); });
    reasonRow.append(b);
    return b;
  });
  kit.controls.append(reasonRow);
  const paintReason = () => reasonBtns.forEach((b, i) => { b.className = `btn sm ${i === pickedReason ? '' : 'secondary'}`; });

  function checkNoValve() {
    if (pickedValveless === NOVALVE_IDX && pickedReason === REASON_OK) complete('novalve');
  }

  // ————— منزلقا الضغط ونسبة الانضغاط —————
  kit.controls.append(el('div', { class: 'sim-row' }, el('b', {}, 'مانومترا السحب والطرد:')));
  const sSl = kit.slider({
    label: 'ضغط السحب', min: 1, max: 10, step: 0.5, value: suction, unit: 'bar',
    fmt: v => v.toFixed(1), oninput: v => { suction = v; },
  });
  const dSl = kit.slider({
    label: 'ضغط الطرد', min: 2, max: 20, step: 0.5, value: discharge, unit: 'bar',
    fmt: v => v.toFixed(1), oninput: v => { discharge = v; },
  });
  kit.buttons([{
    label: 'مثال الكتاب: 2 → 14 bar 📖', cls: 'ghost',
    onclick: () => { sSl.set(2); dSl.set(14); },
  }]);

  const read = kit.readout();
  let lastKey = '';

  kit.loop((c, dt, t) => {
    const W = kit.W, H = kit.H;
    const ratio = discharge / suction;
    if (Math.abs(suction - 2) <= 0.3 && Math.abs(discharge - 14) <= 1 && Math.abs(ratio - 7) <= 0.2) {
      complete('ratio7');
    }

    // ===== قسم علوي: شجرة التصنيف =====
    const treeTop = 14, treeBot = Math.min(H * 0.56, treeTop + 210);
    label(c, 'شجرة الضواغط: موجب الإزاحة أم ديناميكي؟', W / 2, treeTop, { size: 13, color: kit.pal.text, align: 'center' });

    const trunkY0 = treeTop + 22, trunkY1 = treeTop + 46;
    const pdX = W * 0.28, dynX = W * 0.72;
    c.strokeStyle = withAlpha(kit.pal.text2, 0.6);
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(W / 2, trunkY0); c.lineTo(W / 2, trunkY1); c.stroke();
    c.beginPath(); c.moveTo(pdX, trunkY1); c.lineTo(dynX, trunkY1); c.stroke();
    c.beginPath(); c.moveTo(pdX, trunkY1); c.lineTo(pdX, trunkY1 + 14); c.stroke();
    c.beginPath(); c.moveTo(dynX, trunkY1); c.lineTo(dynX, trunkY1 + 14); c.stroke();
    label(c, 'موجب الإزاحة', pdX, trunkY1 + 26, { size: 11.5, color: kit.pal.water, align: 'center' });
    label(c, 'ديناميكي', dynX, trunkY1 + 26, { size: 11.5, color: kit.pal.badge, align: 'center' });

    // توزيع البطاقات السبع أفقيًا تحت فرعيها (أو صفًا محايدًا وسطًا إن لم تُصنَّف)
    const cardY0 = trunkY1 + 44;
    const rowH = 26;
    let pdN = 0, dynN = 0, midN = 0;
    ITEMS.forEach((it, i) => {
      const a = assign[i];
      let cx, cy, ink;
      if (a === 'pd') { cx = pdX; cy = cardY0 + pdN * rowH; pdN++; }
      else if (a === 'dyn') { cx = dynX; cy = cardY0 + dynN * rowH; dynN++; }
      else { cx = W / 2; cy = cardY0 + midN * rowH; midN++; }
      cy = Math.min(cy, treeBot);
      const correct = a !== null && a === it.group;
      const wrong = a !== null && a !== it.group;
      ink = a === null ? withAlpha(kit.pal.text2, 0.8) : (a === 'pd' ? kit.pal.water : kit.pal.badge);
      const bw = Math.min(112, W * 0.3);
      c.fillStyle = withAlpha(kit.pal.text, a === null ? 0.05 : 0.1);
      c.strokeStyle = correct ? kit.pal.ok : (wrong ? kit.pal.bad : withAlpha(kit.pal.text2, 0.5));
      c.lineWidth = correct || wrong ? 2 : 1.2;
      roundRect(c, cx - bw / 2, cy - 10, bw, 20, 6);
      c.fill(); c.stroke();
      label(c, it.name, cx, cy, { size: 10.5, color: ink, align: 'center', weight: 700 });
    });

    // ===== قسم سفلي: مانومترا السحب والطرد =====
    const gY = Math.max(treeBot + 42, H * 0.68);
    const gR = Math.min(W * 0.15, 46);
    const gx1 = W * 0.26, gx2 = W * 0.74;
    gauge(c, kit.pal, gx1, gY, gR, suction, 10, 'ضغط السحب', `${suction.toFixed(1)} bar`);
    gauge(c, kit.pal, gx2, gY, gR, discharge, 20, 'ضغط الطرد', `${discharge.toFixed(1)} bar`);

    arrow(c, gx1 + gR + 8, gY, gx2 - gR - 8, gY, { color: kit.pal.amber, width: 2.5 });
    const okRatio = Math.abs(ratio - 7) <= 0.2;
    label(c, `نسبة الانضغاط = ${ratio.toFixed(2)}`, W / 2, gY - gR - 14,
      { size: 13.5, color: okRatio ? kit.pal.ok : kit.pal.amber, align: 'center', weight: 800 });

    const key = `${suction}|${discharge}|${assign.join()}|${pickedValveless}|${pickedReason}`;
    if (key !== lastKey) {
      lastKey = key;
      read.set([
        { label: 'نسبة الانضغاط', value: ratio.toFixed(2), color: okRatio ? kit.pal.ok : kit.pal.amber },
        { label: 'مصنَّف', value: `${7 - midN} / 7`, color: kit.pal.water },
      ]);
    }
  });

  return { destroy() { kit.destroy(); } };
}

// مسار مستطيل بزوايا مدوّرة
function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

// مانومتر نصف دائري بسيط: عقرب يدور بين صفر والحد الأقصى
function gauge(c, pal, cx, cy, r, value, max, title, valText) {
  const a0 = Math.PI, a1 = 0; // نصف دائرة علوية من اليسار لليمين
  c.save();
  c.strokeStyle = withAlpha(pal.text2, 0.5);
  c.lineWidth = 6;
  c.lineCap = 'round';
  c.beginPath(); c.arc(cx, cy, r, a0, a1, true); c.stroke();

  const frac = Math.max(0, Math.min(1, value / max));
  c.strokeStyle = pal.water2;
  c.lineWidth = 6;
  c.beginPath(); c.arc(cx, cy, r, a0, a0 - frac * Math.PI, true); c.stroke();

  const ang = a0 - frac * Math.PI;
  c.strokeStyle = pal.amber;
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ang) * r * 0.82, cy + Math.sin(ang) * r * 0.82); c.stroke();
  c.fillStyle = pal.text;
  c.beginPath(); c.arc(cx, cy, 4, 0, Math.PI * 2); c.fill();
  c.restore();

  label(c, title, cx, cy + 16, { size: 11, color: pal.text2, align: 'center' });
  label(c, valText, cx, cy + 32, { size: 12.5, color: pal.text, align: 'center', weight: 800 });
}
