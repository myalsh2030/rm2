// البيضوية والسلبة والاتزان الديناميكي — ساعة قياس على منطقة المحمل + آلة موازنة
// الأرقام من الكتاب العملي: البيضوية A−B حدها 0.002 in، والسلبة حدها 0.015 in (lab28)،
// ومنطقة المحمل تُقاس بقطرين متعامدين عند بدايتها ونهايتها (lab27 §فحص المحور الدوار).
// الألوان كلها من kit.pal — لا hex صلب.
import { SimKit, label, arrow, withAlpha } from './simkit.js';

const OV_LIMIT = 0.002;   // in — أقصى بيضوية مسموحة
const TP_LIMIT = 0.015;   // in — أقصى سلبة مسموحة
const NOM      = 2.0000;  // in — القطر الاسمي عند المحمل
const VIB_LIM  = 2.8;     // mm/s — عتبة قبول الاهتزاز بعد الموازنة
const M0 = 24, PHI0 = 120, KV = 0.35, VBASE = 0.4; // اللااتزان الأصلي وثابت الاهتزاز

// القطر عند موضع i وزاوية ساعة القياس deg:  D = d + a·cos(2θ)
const SHAFTS = {
  good: { name: 'محور سليم', st: [{ d: 2.00010, a: 0.00030 }, { d: 1.99700, a: 0.00025 }] },
  bad:  { name: 'محور معيب', st: [{ d: 2.00010, a: 0.00030 }, { d: 1.99080, a: 0.00920 }] },
};
const POSN = ['بداية المحمل', 'نهاية المحمل'];
const diam = (sh, i, deg) => sh.st[i].d + sh.st[i].a * Math.cos(2 * deg * Math.PI / 180);
const f4 = v => v.toFixed(4);

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.62 });
  const rd = kit.readout();

  let shaft = 'good', tab = 'ov', recs = [], pulse = 0;
  let msg = '', msgKind = 'text2', msgAt = 0, okSince = 0, vib = 0;
  const done = new Set();
  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id); pulse = 1; ctx.completeMission(id);
  };
  const say = (t, kind = 'text2') => { msg = t; msgKind = kind; msgAt = performance.now(); };

  // ═══ اختيار المحور ═══
  const shBtns = kit.buttons([
    { label: 'محور سليم', onclick: () => { shaft = 'good'; recs = []; paintSh(); say('رُكّب محور سليم — القراءات مُسحت'); } },
    { label: 'محور معيب', onclick: () => { shaft = 'bad'; recs = []; paintSh(); say('رُكّب محور معيب — القراءات مُسحت'); } },
  ]);
  const paintSh = () => shBtns.forEach((b, i) => { b.className = `btn sm ${(i === 0) === (shaft === 'good') ? '' : 'secondary'}`; });
  paintSh();

  // ═══ مراحل العمل ═══
  const TABS = [['ov', 'البيضوية'], ['tp', 'السلبة'], ['ft', 'كشف العيب'], ['bl', 'الاتزان']];
  const tabBtns = kit.buttons(TABS.map(([k, t]) => ({
    label: t, onclick: () => { tab = k; paintTab(); say('المرحلة: ' + t); },
  })));
  const paintTab = () => tabBtns.forEach((b, i) => { b.className = `btn sm ${TABS[i][0] === tab ? '' : 'secondary'}`; });
  paintTab();

  // ═══ منزلقات القياس ═══
  const posSl = kit.slider({ label: 'موضع ساعة القياس', min: 0, max: 1, step: 1, value: 0, fmt: v => POSN[v] });
  const angSl = kit.slider({ label: 'زاوية ساعة القياس', min: 0, max: 180, step: 5, value: 0, unit: '°' });

  // ═══ منزلقات الموازنة ═══
  const mSl = kit.slider({ label: 'كتلة التصحيح', min: 0, max: 30, step: 1, value: 0, unit: 'g' });
  const aSl = kit.slider({ label: 'زاوية كتلة التصحيح', min: 0, max: 350, step: 10, value: 0, unit: '°' });

  // ═══ أزرار التسجيل والحكم ═══
  kit.buttons([
    { label: 'سجّل القراءة 📏', onclick: () => {
      const p = posSl.value, a = angSl.value;
      if (recs.some(r => r.p === p && r.a === a)) { say('هذه القراءة مسجّلة سلفًا', 'amber'); return; }
      recs.push({ p, a, d: diam(SHAFTS[shaft], p, a) });
      if (recs.length > 6) recs.shift();
      say(`سُجّلت: ${POSN[p]} عند ${a}° ← ${f4(recs[recs.length - 1].d)} in`, 'ok');
    } },
    { label: 'امسح القراءات', cls: 'ghost', onclick: () => { recs = []; say('مُسحت القراءات'); } },
    { label: 'الحكم: يُقبل ✔', onclick: () => judge(true) },
    { label: 'الحكم: يُرفض ✘', onclick: () => judge(false) },
  ]);

  // ═══ أزرار كشف العيب ═══
  const FAULT = [{ p: 0, a: 0, n: 'A₁ بداية-رأسي' }, { p: 0, a: 90, n: 'B₁ بداية-أفقي' },
                 { p: 1, a: 0, n: 'A₂ نهاية-رأسي' }, { p: 1, a: 90, n: 'B₂ نهاية-أفقي' }];
  kit.buttons(FAULT.map(f => ({
    label: f.n, cls: 'ghost', onclick: () => {
      if (tab !== 'ft') { say('انتقل أولًا إلى مرحلة «كشف العيب»', 'amber'); return; }
      const sh = SHAFTS[shaft];
      // معيار الكتاب: البيضوية عند موضع = فرق قراءتيه المتعامدتين (حدّها OV_LIMIT).
      // القراءة المعيبة هي الطرف الشاذّ في الموضع الذي تجاوزت بيضويته الحدّ.
      const ovalOf = p => Math.abs(diam(sh, p, 0) - diam(sh, p, 90));   // = 2a
      const badPos = [0, 1].filter(p => ovalOf(p) > OV_LIMIT);
      // في الموضع المعيب، الطرف الشاذّ هو الأبعد عن القطر الاسمي (قاع البيضوية)
      const isOutlier = g => badPos.includes(g.p) &&
        Math.abs(diam(sh, g.p, g.a) - NOM) === Math.max(...FAULT.filter(x => x.p === g.p).map(x => Math.abs(diam(sh, x.p, x.a) - NOM)));
      if (!badPos.length) { say('لا موضع تجاوزت بيضويته الحدّ في هذا المحور — جرّب المحور المعيب', 'amber'); return; }
      const oval = ovalOf(f.p);
      if (isOutlier(f)) { say(`صحيح! بيضوية ${POSN[f.p]} تبلغ ${f4(oval)} in وهي فوق حدّ ${OV_LIMIT} in، و${f.n} هو الطرف الشاذّ`, 'ok'); complete('findfault'); }
      else say(`${f.n} ليس هو الطرف الشاذّ — ابحث عن القراءة التي تصنع البيضوية`, 'bad');
    },
  })));

  // البحث عن زوج قراءات صالح لكل فحص
  const pairOv = () => { for (const x of recs) for (const y of recs)
      if (x.p === y.p && Math.abs(Math.abs(x.a - y.a) - 90) <= 5) return { x, y, v: Math.abs(x.d - y.d) }; return null; };
  const pairTp = () => { for (const x of recs) for (const y of recs)
      if (x.p === 0 && y.p === 1 && Math.abs(x.a - y.a) <= 5) return { x, y, v: Math.abs(x.d - y.d) }; return null; };

  function judge(accept) {
    if (tab === 'ov') {
      const q = pairOv();
      if (!q) { say('سجّل أولًا قطرين متعامدين عند الموضع نفسه (مثلًا 0° و90°)', 'amber'); return; }
      const pass = q.v <= OV_LIMIT;
      if (accept === pass) { say(`البيضوية ${f4(q.v)} in — الحكم صائب (الحدّ ${OV_LIMIT} in)`, 'ok'); complete('ovality'); }
      else say(`البيضوية ${f4(q.v)} in — راجع مقارنتها بحدّ ${OV_LIMIT} in`, 'bad');
    } else if (tab === 'tp') {
      const q = pairTp();
      if (!q) { say('سجّل قراءتين بالزاوية نفسها: واحدة عند بداية المحمل وأخرى عند نهايته', 'amber'); return; }
      const pass = q.v <= TP_LIMIT;
      if (accept === pass) { say(`السلبة ${f4(q.v)} in — الحكم صائب (الحدّ ${TP_LIMIT} in)`, 'ok'); complete('taper'); }
      else say(`السلبة ${f4(q.v)} in — راجع مقارنتها بحدّ ${TP_LIMIT} in`, 'bad');
    } else say('الحكم يخصّ مرحلتَي البيضوية والسلبة', 'amber');
  }

  // ═══ منطق المهام ذو المُهَل: مؤقّت مستقل عن حلقة الرسم ═══
  const timer = setInterval(() => {
    const mc = mSl.value, dphi = (aSl.value - PHI0) * Math.PI / 180;
    const R = Math.sqrt(M0 * M0 + mc * mc + 2 * M0 * mc * Math.cos(dphi));
    vib = VBASE + KV * R;
    const now = performance.now();
    if (vib < VIB_LIM) { if (!okSince) okSince = now; if (now - okSince > 700) complete('balance28'); }
    else okSince = 0;
    if (msg && now - msgAt > 6000) msg = '';
  }, 140);

  // ═══════════════ الرسم ═══════════════
  kit.loop((c, dt, t) => {
    const W = kit.W, H = kit.H, P = kit.pal, sh = SHAFTS[shaft];
    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.2);
    const glow = pulse > 0 ? withAlpha(P.ok, 0.35 + 0.5 * pulse) : null;

    label(c, tab === 'bl' ? 'آلة الموازنة الديناميكية' : `منطقة المحمل — ${sh.name}`,
      W / 2, 14, { size: 13, color: glow || P.text, align: 'center', weight: 800 });

    if (tab === 'bl') drawBalance(c, W, H, P, t);
    else drawShaft(c, W, H, P, sh, t, glow);

    if (msg) label(c, msg, W / 2, H - 10, { size: 11.5, color: P[msgKind] || P.text2, align: 'center' });

    const q = tab === 'tp' ? pairTp() : pairOv();
    rd.set(tab === 'bl' ? [
      { label: 'الاهتزاز', value: `${vib.toFixed(2)} mm/s`, color: vib < VIB_LIM ? P.ok : P.bad },
      { label: 'العتبة', value: `${VIB_LIM} mm/s`, color: P.amber },
      { label: 'كتلة التصحيح', value: `${mSl.value} g @ ${aSl.value}°`, color: P.water },
    ] : [
      { label: 'قراءة الساعة', value: `${f4(diam(sh, posSl.value, angSl.value))} in`, color: P.amber },
      { label: 'الموضع', value: POSN[posSl.value], color: P.water },
      { label: 'قراءات مسجّلة', value: `${recs.length}`, color: P.badge },
      { label: tab === 'tp' ? 'السلبة' : 'البيضوية', value: q ? `${f4(q.v)} in` : '—',
        color: q ? (q.v <= (tab === 'tp' ? TP_LIMIT : OV_LIMIT) ? P.ok : P.bad) : P.text2 },
    ]);
  });

  // منظر جانبي للمحور + ساعة قياس + منظر أمامي للبيضوية
  function drawShaft(c, W, H, P, sh, t, glow) {
    const x0 = W * 0.10, x1 = W * 0.70, cy = H * 0.52;
    const rB = Math.min(34, H * 0.155);
    const xS = x0 + (x1 - x0) * 0.28, xE = x0 + (x1 - x0) * 0.78;

    c.fillStyle = withAlpha(P.text, .10);
    c.fillRect(x0, cy - rB, x1 - x0, rB * 2);
    c.strokeStyle = glow || withAlpha(P.text, .5); c.lineWidth = glow ? 2.4 : 1.5;
    c.strokeRect(x0, cy - rB, x1 - x0, rB * 2);
    c.setLineDash([5, 5]); c.strokeStyle = withAlpha(P.text, .35); c.lineWidth = 1;
    c.beginPath(); c.moveTo(x0 - 8, cy); c.lineTo(x1 + 8, cy); c.stroke(); c.setLineDash([]);

    [xS, xE].forEach((x, i) => {
      const act = posSl.value === i;
      c.strokeStyle = act ? P.amber : withAlpha(P.text, .35);
      c.lineWidth = act ? 2 : 1;
      c.beginPath(); c.moveTo(x, cy - rB - 4); c.lineTo(x, cy + rB + 4); c.stroke();
      label(c, POSN[i], x, cy + rB + 16, { size: 10.5, color: act ? P.amber : P.text2, align: 'center' });
      const has = recs.filter(r => r.p === i).length;
      if (has) label(c, '✔ '.repeat(Math.min(has, 3)).trim(), x, cy + rB + 30, { size: 10, color: P.ok, align: 'center' });
    });

    // ساعة القياس فوق الموضع المختار (داخل حدود اللوحة: cy − rB − 26 − 18 يبقى موجبًا)
    const gx = posSl.value === 0 ? xS : xE, gy = Math.max(24, cy - rB - 26), gr = 17;
    c.fillStyle = withAlpha(P.text, .12); c.strokeStyle = P.water; c.lineWidth = 1.6;
    c.beginPath(); c.arc(gx, gy, gr, 0, Math.PI * 2); c.fill(); c.stroke();
    const nd = (diam(sh, posSl.value, angSl.value) - NOM) * 1000; // بالألف من البوصة
    const na = (-90 + Math.max(-150, Math.min(150, nd * 12))) * Math.PI / 180;
    c.strokeStyle = P.bad; c.lineWidth = 2;
    c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + gr * 0.8 * Math.cos(na), gy + gr * 0.8 * Math.sin(na)); c.stroke();
    c.strokeStyle = withAlpha(P.text, .5); c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(gx, gy + gr); c.lineTo(gx, cy - rB); c.stroke();
    label(c, `${nd >= 0 ? '+' : ''}${nd.toFixed(1)} × 0.001 in`, gx, gy - gr - 9, { size: 10.5, color: P.water, align: 'center' });

    // منظر أمامي: القطر يتغير مع الزاوية (البيضوية مكبّرة للعرض)
    const fx = W * 0.86, fy = cy, r0 = Math.min(30, W * 0.09);
    const st = sh.st[posSl.value];
    // القطر أكبر ما يكون عند θ=0 (أفقيًّا) حسب D = d + a·cos(2θ)، فالمحور الأفقي rx
    // هو الأكبر ليطابق الرسمُ قراءةَ الساعة في اللحظة نفسها.
    const rx = r0 * (1 + 40 * (st.a)), ry = r0 * (1 - 40 * (st.a));
    c.strokeStyle = withAlpha(P.text, .3); c.lineWidth = 1;
    c.beginPath(); c.arc(fx, fy, r0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = P.badge; c.lineWidth = 2;
    c.beginPath(); c.ellipse(fx, fy, rx, ry, 0, 0, Math.PI * 2); c.stroke();
    const ang = angSl.value * Math.PI / 180;
    arrow(c, fx, fy, fx + (rx + 6) * Math.cos(ang), fy - (ry + 6) * Math.sin(ang), { color: P.amber, width: 2, head: 6 });
    arrow(c, fx, fy, fx - (rx + 6) * Math.cos(ang), fy + (ry + 6) * Math.sin(ang), { color: P.amber, width: 2, head: 6 });
    label(c, 'مقطع عند المحمل', fx, fy + ry + 16, { size: 10, color: P.text2, align: 'center' });

    // سجل القراءات
    recs.slice(-4).forEach((r, i) => label(c,
      `${POSN[r.p]} · ${r.a}° = ${f4(r.d)} in`, W - 6, 30 + i * 14,
      { size: 10.5, color: P.text2, align: 'right', weight: 600 }));
    label(c, tab === 'tp' ? `حدّ السلبة ${TP_LIMIT} in` : `حدّ البيضوية ${OV_LIMIT} in`,
      6, 30, { size: 10.5, color: P.amber, align: 'left' });
  }

  // قرص على آلة الموازنة: نقطة ثقيلة + كتلة تصحيح + مؤشر اهتزاز
  function drawBalance(c, W, H, P, t) {
    const R = Math.min(W * 0.20, H * 0.30), cx = W * 0.44, cy = H * 0.46;
    const spin = t * 3, wob = Math.min(6, (vib - VBASE) * 0.6);
    const ox = Math.sin(spin * 2) * wob, oy = Math.cos(spin * 2) * wob * 0.5;
    c.strokeStyle = withAlpha(P.text, .5); c.lineWidth = 2;
    c.beginPath(); c.arc(cx + ox, cy + oy, R, 0, Math.PI * 2); c.stroke();
    c.fillStyle = withAlpha(P.text, .08);
    c.beginPath(); c.arc(cx + ox, cy + oy, R, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 12; i++) {
      const a = spin + i * Math.PI / 6;
      c.strokeStyle = withAlpha(P.text, .22); c.lineWidth = 1;
      c.beginPath(); c.moveTo(cx + ox + R * 0.35 * Math.cos(a), cy + oy - R * 0.35 * Math.sin(a));
      c.lineTo(cx + ox + R * 0.95 * Math.cos(a), cy + oy - R * 0.95 * Math.sin(a)); c.stroke();
    }
    const dot = (deg, col, txt, rr) => {
      const a = deg * Math.PI / 180;
      const px = cx + ox + R * 0.78 * Math.cos(a), py = cy + oy - R * 0.78 * Math.sin(a);
      c.fillStyle = col; c.beginPath(); c.arc(px, py, rr, 0, Math.PI * 2); c.fill();
      label(c, txt, px, py - rr - 9, { size: 10.5, color: col, align: 'center' });
    };
    dot(PHI0, P.bad, `النقطة الثقيلة ${M0} g`, 7);
    if (mSl.value > 0) dot(aSl.value, P.ok, `تصحيح ${mSl.value} g`, 5 + mSl.value * 0.12);

    const bx = W * 0.10, bw = W * 0.80, by = H - 34;
    c.fillStyle = withAlpha(P.text, .12); c.fillRect(bx, by, bw, 10);
    const frac = Math.min(1, vib / 10);
    c.fillStyle = vib < VIB_LIM ? P.ok : P.bad; c.fillRect(bx, by, bw * frac, 10);
    const lx = bx + bw * (VIB_LIM / 10);
    c.strokeStyle = P.amber; c.lineWidth = 2;
    c.beginPath(); c.moveTo(lx, by - 5); c.lineTo(lx, by + 15); c.stroke();
    label(c, `عتبة ${VIB_LIM} mm/s`, lx, by - 12, { size: 10, color: P.amber, align: 'center' });
    label(c, `${vib.toFixed(2)} mm/s`, bx + bw, by + 5, { size: 11.5, color: vib < VIB_LIM ? P.ok : P.bad, align: 'right' });
    label(c, 'ضع كتلة التصحيح مقابل النقطة الثقيلة', W * 0.86, cy - 10, { size: 10.5, color: P.text2, align: 'right' });
  }

  return { destroy() { clearInterval(timer); kit.destroy(); } };
}
