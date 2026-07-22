// مأخذ الضغط: مجرى هواء واحد فيه مروحة، ومأخذان محتملان (سحب/دفع) — ولكل قراءة
// PT = ΔPS + PD (الشكل ٢-٥/٢-٦ من lab19) — الضغط الديناميكي دائمًا موجب ويُحسب
// بالصيغة القياسية PD = ½ρV² (الكتاب لا يذكر الصيغة صراحة؛ نعتمد كثافة هواء
// قياسية ρ = 1.2 kg/m³ — القيمة الفيزيائية الصحيحة، لا اختراع).
import { SimKit, label, arrow, withAlpha } from './simkit.js';
import { el } from '../ui.js';

const RHO = 1.2; // كثافة الهواء kg/m³ (قياسية)

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.72 });
  const read = kit.readout();

  // ===== شرح المصطلحات (أول ذكر) =====
  const intro = el('p', { class: 'sim-note', style: 'font-size:12.5px; line-height:1.7; margin:2px 0 8px' });
  intro.innerHTML =
    'مجرى هواء واحد ومروحة في وسطه: ' +
    '<span class="term">الضغط الاستاتيكي <i>Static Pressure</i></span> يمكن أن يكون سالبًا (جهة السحب) أو موجبًا (جهة الدفع)، ' +
    'و<span class="term">الضغط الديناميكي <i>Velocity Pressure</i></span> ينتج عن حركة الهواء ويكون موجبًا دائمًا، ' +
    'ومجموعهما هو <span class="term">الضغط الكلي <i>Total Pressure</i></span> الذي تقرؤه <span class="term">أنبوبة بيتو <i>Pitot Tube</i></span> مباشرة.';
  kit.controls.append(intro);

  let position = 'discharge'; // 'suction' قبل المروحة | 'discharge' بعد المروحة
  let pulse = 0;
  const done = new Set();
  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id);
    pulse = 1;
    ctx.completeMission(id);
  };

  // ===== أزرار موضع المأخذ =====
  const posBtns = kit.buttons([
    { label: 'المأخذ في جهة السحب (قبل المروحة)', onclick: () => { position = 'suction'; paintPos(); } },
    { label: 'المأخذ في جهة الدفع (بعد المروحة)', onclick: () => { position = 'discharge'; paintPos(); } },
  ]);
  const paintPos = () => posBtns.forEach((b, i) => {
    const active = (i === 0 && position === 'suction') || (i === 1 && position === 'discharge');
    b.className = `btn sm ${active ? '' : 'secondary'}`;
  });
  paintPos();

  // ===== منزلقا التحكم =====
  const vSl = kit.slider({
    label: 'سرعة الهواء V', min: 0, max: 30, step: 0.1, value: 5, unit: 'm/s',
    fmt: v => v.toFixed(1),
  });
  const psSl = kit.slider({
    label: 'الضغط الاستاتيكي عند المأخذ Ps', min: -400, max: 1000, step: 10, value: 200, unit: 'Pa',
    fmt: v => v.toFixed(0),
  });

  // جسيمات الهواء (لا تقل عن ٤٠ بأي حال)
  const N_PART = 46;
  const parts = Array.from({ length: N_PART }, (_, i) => ({
    x: i / N_PART, // كسر من طول المجرى 0..1
    yj: Math.random(), // كسر من ارتفاع المجرى (ثابت لكل جسيم)
  }));

  kit.loop((c, dt, t) => {
    const W = kit.W, H = kit.H;
    const V = vSl.value, Ps = psSl.value;

    // ===== الفيزياء =====
    const PD = 0.5 * RHO * V * V;   // الضغط الديناميكي Pa (دائمًا موجب)
    const PT = Ps + PD;             // الضغط الكلي Pa

    if (PD >= 43 && PD <= 47) complete('dyn45');
    if (position === 'suction' && Ps < -100) complete('neg100');
    if (PT >= 980 && PT <= 1020 && PD <= 0.05 * PT) complete('tot1000');

    // ===== هندسة المجرى =====
    const ductL = W * 0.05, ductR = W * 0.95;
    // ductT رُفع من 0.06 إلى 0.16 ليتّسع فوق المجرى لعلامة المأخذ ووسمها — عند 0.06
    // كان الوسم يقع فوق حافة اللوحة (y سالب) فيُقتطع على عروض الجوال.
    const ductT = H * 0.16, ductB = H * 0.34;
    const midY = (ductT + ductB) / 2;
    const fanW = W * 0.07, fanX = W * 0.5;

    // جدار المجرى
    c.strokeStyle = withAlpha(kit.pal.text, 0.55);
    c.lineWidth = 2;
    c.strokeRect(ductL, ductT, ductR - ductL, ductB - ductT);

    // ===== جسيمات الهواء (السريان يسار ← يمين دومًا) =====
    const pxPerSec = V * (W * 0.30);
    c.fillStyle = withAlpha(kit.pal.water, 0.85);
    for (const p of parts) {
      p.x += (pxPerSec * dt) / (ductR - ductL);
      if (p.x > 1) p.x -= 1;
      const px = ductL + p.x * (ductR - ductL);
      const py = ductT + 4 + p.yj * (ductB - ductT - 8);
      c.beginPath();
      c.arc(px, py, 2, 0, Math.PI * 2);
      c.fill();
    }

    // ===== المروحة في المنتصف =====
    c.fillStyle = withAlpha(kit.pal.text2, 0.9);
    c.fillRect(fanX - fanW / 2, ductT, fanW, ductB - ductT);
    const spin = t * (2 + V * 0.6);
    c.save();
    c.translate(fanX, midY);
    c.rotate(spin);
    c.strokeStyle = kit.pal.amber;
    c.lineWidth = 2.5;
    for (let k = 0; k < 4; k++) {
      c.rotate(Math.PI / 2);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, (ductB - ductT) * 0.4); c.stroke();
    }
    c.restore();
    label(c, 'المروحة', fanX, ductB + 14, { size: 11, color: kit.pal.text2, align: 'center' });

    // ===== موضع المأخذ =====
    const tapX = position === 'suction' ? ductL + (fanX - fanW / 2 - ductL) * 0.5 : fanX + fanW / 2 + (ductR - fanX - fanW / 2) * 0.5;
    c.strokeStyle = pulse > 0 ? withAlpha(kit.pal.ok, 0.4 + 0.5 * pulse) : kit.pal.bad;
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(tapX, ductT); c.lineTo(tapX, ductT - 14); c.stroke();
    c.beginPath(); c.arc(tapX, ductT - 14, 4, 0, Math.PI * 2);
    c.fillStyle = c.strokeStyle;
    c.fill();
    label(c, position === 'suction' ? 'مأخذ السحب' : 'مأخذ الدفع', tapX, ductT - 24, {
      size: 11, color: c.strokeStyle, align: 'center',
    });

    // سهم اتجاه السريان
    arrow(c, ductL + 6, ductB + 6, ductL + 30, ductB + 6, { color: kit.pal.water, width: 2 });
    label(c, 'اتجاه سريان الهواء', ductL + 36, ductB + 6, { size: 10.5, color: kit.pal.text2, align: 'left' });

    // ===== أعمدة القراءات (Ps, PD, PT) =====
    const y0 = H * 0.85;
    const topLim = H * 0.28, botLim = H * 0.97;
    const scale = (y0 - topLim) / 1600; // بكسل لكل Pa (اتجاه واحد يخدم الموجب والسالب)
    const barW = W * 0.14;
    const bars = [
      { x: W * 0.20, v: Ps, name: 'Ps', color: Ps < 0 ? kit.pal.bad : kit.pal.water },
      { x: W * 0.50, v: PD, name: 'PD', color: kit.pal.amber },
      { x: W * 0.80, v: PT, name: 'PT', color: kit.pal.ok },
    ];
    c.strokeStyle = withAlpha(kit.pal.text, 0.4);
    c.lineWidth = 1;
    c.beginPath(); c.moveTo(W * 0.08, y0); c.lineTo(W * 0.92, y0); c.stroke();
    label(c, 'صفر', W * 0.08 - 4, y0, { size: 10, color: kit.pal.text2, align: 'right' });

    for (const b of bars) {
      const yv = Math.min(botLim, Math.max(topLim, y0 - b.v * scale));
      c.fillStyle = withAlpha(b.color, 0.75);
      const top = Math.min(y0, yv), h = Math.abs(y0 - yv);
      c.fillRect(b.x - barW / 2, top, barW, Math.max(2, h));
      label(c, b.name, b.x, y0 + 16, { size: 12, color: b.color, align: 'center', weight: 800 });
      label(c, `${b.v.toFixed(0)} Pa`, b.x, yv + (yv < y0 ? -10 : 14), { size: 11.5, color: b.color, align: 'center' });
    }

    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.4);

    // ===== القراءات الحية =====
    read.set([
      { label: 'السرعة V', value: `${V.toFixed(1)} m/s`, color: kit.pal.water },
      { label: 'Ps الاستاتيكي', value: `${Ps.toFixed(0)} Pa`, color: kit.pal.bad },
      { label: 'PD الديناميكي', value: `${PD.toFixed(1)} Pa`, color: kit.pal.amber },
      { label: 'PT الكلي', value: `${PT.toFixed(1)} Pa`, color: kit.pal.ok },
    ]);
  });

  return { destroy() { kit.destroy(); } };
}
