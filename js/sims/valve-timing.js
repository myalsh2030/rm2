// شوطان وصمامان: توقيت صمامَي السحب والطرد في الضاغط الترددي
// المرجع: th13 (وصف الصمامين والنقطة الميتة العليا) + th14 (دورة P–V ونسبة الخلوص C
// والتمدد/الانضغاط البوليتروبي PVⁿ = ثابت). لا كامة تدير الصمامين — فرق الضغط وحده.
import { SimKit, label, arrow, withAlpha } from './simkit.js';

const N_POLY = 1.2;   // الأس البوليتروبي في الانضغاط والتمدد (th14)
const P_SUCT = 1;     // ضغط السحب المرجعي bar
const NP = 22;        // جسيمات الغاز (حدّ الجوال المتواضع)

// حجم الأسطوانة عند زاوية الكرنك (بوحدات حجم المشوار Vs = 1)
const volAt = (deg, C) => C + (1 - Math.cos(deg * Math.PI / 180)) / 2;

// حالة الدورة عند زاوية معيّنة: أي صمام مفتوح وما الضغط
function cycleState(deg, C, r) {
  const v = volAt(deg, C);
  const v1 = C + 1;                       // الحجم عند نهاية السحب
  const v4 = C * Math.pow(r, 1 / N_POLY); // نهاية تمدد غاز الخلوص
  const v2 = v1 * Math.pow(r, -1 / N_POLY); // بداية فتح صمام الطرد
  const down = deg < 180;                 // المكبس هابط
  let suction = false, discharge = false, p;
  if (down) {
    if (v < v4) p = r * P_SUCT * Math.pow(C / v, N_POLY);   // تمدد: الصمامان مغلقان
    else { suction = true; p = P_SUCT; }                    // سحب
  } else {
    if (v > v2) p = P_SUCT * Math.pow(v1 / v, N_POLY);      // انضغاط: الصمامان مغلقان
    else { discharge = true; p = r * P_SUCT; }              // طرد
  }
  return { v, p, suction, discharge, down, v1, v2, v4 };
}

// زاوية بدء فتح صمام الطرد (على شوط الصعود)
function dischargeOpenAngle(C, r) {
  const v2 = (C + 1) * Math.pow(r, -1 / N_POLY);
  const c = 1 - 2 * (v2 - C);
  return 360 - Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI;
}

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.72 });
  const read = kit.readout();

  let angle = 300;        // القيمة الافتراضية: شوط الطرد — لا تحقّق أي مهمة
  let running = false;
  let rotAcc = 0;         // مجموع الدوران المطلق (لمهمة الدورة الكاملة)
  let lastAng = 300;
  let pulse = 0, toast = '', toastT = 0;
  let intakeStamp = 0;    // طابع performance.now() لمدة الثبات
  const done = new Set();

  const complete = (id, msg) => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id);
    pulse = 1; toast = msg; toastT = performance.now();
    ctx.completeMission(id);
  };
  const say = m => { toast = m; toastT = performance.now(); };

  const angDiff = (a, b) => ((a - b + 540) % 360) - 180;

  const angSl = kit.slider({
    label: 'زاوية الكرنك θ', min: 0, max: 360, step: 1, value: angle, unit: '°',
    oninput: v => { rotAcc += Math.abs(angDiff(v, lastAng)); lastAng = v; angle = v; },
  });
  const ratioSl = kit.slider({
    label: 'نسبة الانضغاط P₂/P₁', min: 1.5, max: 10, step: 0.1, value: 2.5,
    fmt: v => v.toFixed(1),
  });
  const cSl = kit.slider({
    label: 'نسبة الخلوص C', min: 2, max: 10, step: 1, value: 5, unit: '%',
  });

  const runBtn = kit.buttons([
    { label: '▶ أدر الكرنك', onclick: () => { running = !running; runBtn[0].textContent = running ? '⏸ أوقف' : '▶ أدر الكرنك'; } },
    {
      label: '📍 هذه هي النقطة الميتة العليا', cls: 'ghost',
      onclick: () => {
        const off = Math.abs(angDiff(angle, 0));
        if (off <= 5) complete('tdc', 'نعم! المكبس في أعلى نقطة وحجم الخلوص وحده هو الباقي');
        else say(`ليست هنا — أنت على بعد ${Math.round(off)}° من أعلى وضع للمكبس`);
      },
    },
    {
      label: '📝 سجّل زاوية فتح الطرد', cls: 'ghost',
      onclick: () => {
        const r = ratioSl.value, C = cSl.value / 100;
        if (Math.abs(r - 4) > 0.1) { say('اضبط نسبة الانضغاط على 4 أولًا'); return; }
        const tgt = dischargeOpenAngle(C, r);
        if (Math.abs(angDiff(angle, tgt)) <= 5) complete('openangle', `مسجّلة: صمام الطرد يبدأ بالفتح عند ${tgt.toFixed(0)}°`);
        else say(`ليست هذه — راقب اللحظة التي يقفز فيها الصمام الأيمن (أنت عند ${angle}°)`);
      },
    },
  ]);

  const answer = (n) => {
    if (rotAcc < 355) { say('أدر الكرنك دورة كاملة أولًا ثم أجب'); return; }
    if (n === 2) complete('bothshut', 'صحيح: فترة التمدد وفترة الانضغاط — الصمامان مغلقان فيهما معًا');
    else say('أعد المراقبة: عُدّ الفترات التي ينطفئ فيها الصمامان معًا');
  };
  kit.buttons([
    { label: 'فترة واحدة', cls: 'ghost', onclick: () => answer(1) },
    { label: 'فترتان', cls: 'ghost', onclick: () => answer(2) },
    { label: 'ثلاث فترات', cls: 'ghost', onclick: () => answer(3) },
  ]);

  // ── منطق المهام والدوران في مؤقّت مستقل عن حلقة الرسم ──
  const timer = setInterval(() => {
    if (running) {
      const nv = (angle + 2) % 360;
      angSl.set(nv);
    }
    const C = cSl.value / 100, r = ratioSl.value;
    const st = cycleState(angle, C, r);
    // مهمة السحب: سحب مفتوح + طرد مغلق + المكبس هابط، مع ثبات 700 ms
    if (st.suction && !st.discharge && st.down && angle > 2 && angle < 178) {
      const now = performance.now();
      if (!intakeStamp) intakeStamp = now;
      else if (now - intakeStamp > 700) complete('intake', 'شوط السحب: الصمام الأيسر مفتوح والأيمن مغلق والمكبس هابط');
    } else intakeStamp = 0;
  }, 50);

  // جسيمات الغاز داخل الأسطوانة
  const parts = Array.from({ length: NP }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6 }));

  kit.loop((c, dt, t) => {
    const W = kit.W, H = kit.H, P = kit.pal;
    const C = cSl.value / 100, r = ratioSl.value;
    const st = cycleState(angle, C, r);

    // ── هندسة الرسم ──
    const cx = W * 0.40;
    const bore = Math.min(W * 0.30, 130);
    const left = cx - bore / 2, right = cx + bore / 2;
    const plateY = 54;                       // لوح الصمامات
    const strokePx = Math.min(H - plateY - 96, 190);
    const clrPx = Math.max(9, strokePx * C); // ارتفاع حجم الخلوص
    const topY = plateY + 8;
    const pistonY = topY + clrPx + strokePx * (1 - Math.cos(angle * Math.PI / 180)) / 2;
    const botY = topY + clrPx + strokePx + 26;

    // جدار الأسطوانة
    c.strokeStyle = withAlpha(P.text, .5); c.lineWidth = 3;
    c.beginPath(); c.moveTo(left, plateY); c.lineTo(left, botY); c.stroke();
    c.beginPath(); c.moveTo(right, plateY); c.lineTo(right, botY); c.stroke();

    // ── الغاز المحبوس فوق المكبس ──
    const pRatio = Math.min(1, (st.p - P_SUCT) / (r * P_SUCT - P_SUCT + 1e-6));
    const gasCol = st.p > P_SUCT * 1.02 ? P.bad : P.water;
    c.fillStyle = withAlpha(gasCol, 0.14 + 0.30 * pRatio);
    c.fillRect(left + 2, topY, bore - 4, Math.max(2, pistonY - topY));

    // جسيمات: كثافتها تتبع الضغط (الحجم يصغر فالجسيمات تتزاحم)
    const gh = Math.max(4, pistonY - topY);
    c.fillStyle = withAlpha(gasCol, 0.85);
    for (const q of parts) {
      q.x += q.vx * dt; q.y += q.vy * dt * (1 + pRatio * 2);
      if (q.x < 0.04 || q.x > 0.96) q.vx *= -1;
      if (q.y < 0.04 || q.y > 0.96) q.vy *= -1;
      q.x = Math.min(0.96, Math.max(0.04, q.x));
      q.y = Math.min(0.96, Math.max(0.04, q.y));
      c.beginPath();
      c.arc(left + 2 + q.x * (bore - 4), topY + q.y * gh, 1.9 + pRatio * 1.4, 0, Math.PI * 2);
      c.fill();
    }

    // ── لوح الصمامات: السحب يسارًا والطرد يمينًا ──
    c.fillStyle = withAlpha(P.text, .22);
    c.fillRect(left - 10, plateY - 20, bore + 20, 20);
    c.strokeStyle = withAlpha(P.text, .5); c.lineWidth = 1.4;
    c.strokeRect(left - 10, plateY - 20, bore + 20, 20);
    const drawValve = (vx, open, col, nm) => {
      const w = bore * 0.26;
      c.strokeStyle = open ? col : withAlpha(P.text, .55);
      c.lineWidth = open ? 3.4 : 2.6;
      c.beginPath(); c.moveTo(vx - w / 2, plateY);
      c.lineTo(vx + w / 2, plateY + (open ? 11 : 0));   // ريشة الصمام تنثني عند الفتح
      c.stroke();
      if (open) {
        c.fillStyle = withAlpha(col, .9);
        c.beginPath(); c.arc(vx, plateY - 26, 4, 0, Math.PI * 2); c.fill();
      }
      label(c, nm, vx, plateY - 34, { size: 11, align: 'center', color: open ? col : P.text2 });
    };
    drawValve(cx - bore * 0.26, st.suction, P.water, 'سحب');
    drawValve(cx + bore * 0.26, st.discharge, P.bad, 'طرد');

    // أسهم دخول/خروج الغاز
    if (st.suction) arrow(c, cx - bore * 0.26, plateY - 48, cx - bore * 0.26, plateY - 8, { color: P.water });
    if (st.discharge) arrow(c, cx + bore * 0.26, plateY - 8, cx + bore * 0.26, plateY - 48, { color: P.bad });

    // ── المكبس + ذراع التوصيل + الكرنك ──
    c.fillStyle = withAlpha(P.amber, .85);
    c.fillRect(left + 2, pistonY, bore - 4, 26);
    c.strokeStyle = withAlpha(P.text, .6); c.lineWidth = 1.2;
    c.strokeRect(left + 2, pistonY, bore - 4, 26);
    for (let i = 1; i <= 2; i++) {
      c.beginPath(); c.moveTo(left + 2, pistonY + 6 * i); c.lineTo(right - 2, pistonY + 6 * i); c.stroke();
    }
    label(c, 'الكباس', cx, pistonY + 18, { size: 11, align: 'center', color: P.text });

    // مؤشر اتجاه حركة المكبس
    const moving = Math.abs(Math.sin(angle * Math.PI / 180)) > 0.08;
    if (moving) {
      const ay = pistonY + 44;
      arrow(c, cx, ay, cx, ay + (st.down ? 24 : -24), { color: P.badge, width: 3 });
      label(c, st.down ? 'هابط' : 'صاعد', cx + 16, ay + (st.down ? 14 : -14), { size: 11, align: 'left', color: P.badge });
    }

    // دائرة الكرنك يمين اللوحة
    const kx = Math.min(W - 52, right + 74), ky = plateY + 78, kr = 30;
    c.strokeStyle = withAlpha(P.text, .35); c.lineWidth = 1.4;
    c.beginPath(); c.arc(kx, ky, kr, 0, Math.PI * 2); c.stroke();
    const px = kx + kr * Math.sin(angle * Math.PI / 180);
    const py = ky - kr * Math.cos(angle * Math.PI / 180);
    c.strokeStyle = P.amber; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(kx, ky); c.lineTo(px, py); c.stroke();
    c.fillStyle = P.amber; c.beginPath(); c.arc(px, py, 4.5, 0, Math.PI * 2); c.fill();
    label(c, 'ن.م.ع', kx, ky - kr - 12, { size: 10.5, align: 'center', color: P.ok });
    label(c, `${Math.round(angle)}°`, kx, ky + kr + 14, { size: 12, align: 'center', color: P.amber });

    // ── شريط الدورة: الفترتان اللتان يُغلق فيهما الصمامان معًا ──
    const bx = 14, bw = W - 28, by = botY + 12;
    if (by + 22 < H) {
      const th4 = Math.acos(Math.max(-1, Math.min(1, 1 - 2 * (st.v4 - C)))) * 180 / Math.PI;
      const th2 = dischargeOpenAngle(C, r);
      const seg = (a, b, col) => { c.fillStyle = withAlpha(col, .55); c.fillRect(bx + bw * a / 360, by, bw * (b - a) / 360, 12); };
      seg(0, th4, P.badge); seg(th4, 180, P.water); seg(180, th2, P.badge); seg(th2, 360, P.bad);
      c.strokeStyle = withAlpha(P.text, .35); c.lineWidth = 1; c.strokeRect(bx, by, bw, 12);
      c.fillStyle = P.ok; c.fillRect(bx + bw * angle / 360 - 1.5, by - 3, 3, 18);
      label(c, 'بنفسجي = الصمامان مغلقان معًا (فترتان في الدورة)', W - 14, by + 26, { size: 11, color: P.text2 });
    }

    // وهج الإنجاز + رسالة
    if (pulse > 0) {
      c.strokeStyle = withAlpha(P.ok, 0.25 + 0.55 * pulse); c.lineWidth = 3;
      c.strokeRect(left - 12, plateY - 22, bore + 24, botY - plateY + 24);
      pulse = Math.max(0, pulse - dt * 1.2);
    }
    if (toast && performance.now() - toastT < 3200)
      label(c, toast, W / 2, 16, { size: 12, align: 'center', color: P.ok });

    read.set([
      { label: 'الحجم V/Vs', value: st.v.toFixed(3), color: P.amber },
      { label: 'الضغط', value: `${st.p.toFixed(2)} bar`, color: st.p > 1.02 ? P.bad : P.water },
      { label: 'السحب', value: st.suction ? 'مفتوح' : 'مغلق', color: st.suction ? P.water : P.text2 },
      { label: 'الطرد', value: st.discharge ? 'مفتوح' : 'مغلق', color: st.discharge ? P.bad : P.text2 },
      { label: 'الدوران المُنجز', value: `${Math.min(360, Math.round(rotAcc))}°`, color: P.badge },
    ]);
  });

  return {
    destroy() {
      clearInterval(timer);
      kit.destroy();
    },
  };
}
