// السمت يختار التوربين — السرعة النوعية Ns تقرر: بلتون أم فرانسيس أم كابلن؟
// الفيزياء من التفريغات: Ns = N·√Pt / H^1.25  (th09 مثال ١) و Pt = γ·Q·H·ηt (th09 مثال ٢)
// نطاقات Ns من جدول (٥-٢) في th08: بلتون 14-70، فرانسيس 60-400، كابلن 300-1100.
// الألوان كلها من kit.pal — لا hex صلب.
import { SimKit, label, arrow, withAlpha } from './simkit.js';

const GAMMA = 9.81;            // الوزن النوعي للماء kN/m³
const NS_MIN = 8, NS_MAX = 1200;

const ns = (N, Pmw, H) => N * Math.sqrt(Pmw * 1000) / Math.pow(H, 1.25);
const flow = (Pmw, H, eta) => (Pmw * 1000) / (GAMMA * H * eta);   // m³/s

// التوصية حسب جدول السرعة النوعية
function recommend(v) {
  if (v < 70) return { name: 'بلتون', key: 'pelton' };
  if (v < 300) return { name: 'فرانسيس', key: 'francis' };
  return { name: 'كابلن', key: 'kaplan' };
}

// موضع Ns على محور لوغاريتمي
const nsX = (v, x0, x1) => {
  const t = (Math.log(Math.min(Math.max(v, NS_MIN), NS_MAX)) - Math.log(NS_MIN)) /
            (Math.log(NS_MAX) - Math.log(NS_MIN));
  return x0 + t * (x1 - x0);
};

export function mount(container, ctx) {
  const kit = new SimKit(container, { ratio: 0.66 });
  const read = kit.readout();

  let pulse = 0, spin = 0, lastKey = '';
  let lockP = false, lockedP = 0, lockH = 0, lockN = 0, guard = false;
  const sawFrancis = new Set();   // مفاتيح "P|N" شوهدت عندها التوصية فرانسيس
  const done = new Set();
  const drops = Array.from({ length: 22 }, (_, i) => ({ p: i / 22, w: 0.55 + Math.random() * 0.8 }));

  const complete = id => {
    if (done.has(id) || ctx.isMissionDone?.(id)) return;
    done.add(id);
    pulse = 1;
    ctx.completeMission(id);
  };

  // ===== المنزلقات =====
  const hSl = kit.slider({
    label: 'السمت H', min: 5, max: 900, step: 0.1, value: 120, unit: 'm',
    fmt: v => v.toFixed(1),
  });
  const pSl = kit.slider({
    label: 'قدرة التوربين P', min: 0.5, max: 40, step: 0.1, value: 8, unit: 'MW',
    fmt: v => v.toFixed(1),
    oninput: () => { if (lockP && !guard) { guard = true; pSl.set(lockedP); guard = false; } },
  });
  const nSl = kit.slider({
    label: 'سرعة الدوران N', min: 60, max: 1500, step: 0.1, value: 500, unit: 'rpm',
    fmt: v => v.toFixed(1),
  });
  const eSl = kit.slider({
    label: 'الكفاءة الكلية ηt', min: 0.70, max: 0.95, step: 0.001, value: 0.85, unit: '',
    fmt: v => (v * 100).toFixed(1) + '%',
  });

  // ===== أزرار أمثلة الكتاب وقفل القدرة =====
  const btns = kit.buttons([
    {
      label: 'مثال ١: 25 MW تحت 29.9 m 📖', cls: 'ghost',
      onclick: () => { if (lockP) toggleLock(); hSl.set(29.9); pSl.set(25); nSl.set(166.7); },
    },
    {
      label: 'مثال ٢: بلتون 855 m 📖', cls: 'ghost',
      onclick: () => { if (lockP) toggleLock(); hSl.set(855); pSl.set(14.2); nSl.set(600); eSl.set(0.892); },
    },
    { label: '🔓 القدرة حرة', cls: 'secondary', onclick: () => toggleLock() },
  ]);
  const lockBtn = btns[2];

  function toggleLock() {
    lockP = !lockP;
    lockedP = pSl.value; lockH = hSl.value; lockN = nSl.value;
    lockBtn.textContent = lockP ? `🔒 القدرة مثبّتة عند ${lockedP.toFixed(1)} MW` : '🔓 القدرة حرة';
    lockBtn.className = `btn sm ${lockP ? '' : 'secondary'}`;
    pSl.input.disabled = lockP;
  }

  // ===== منطق المهام: مؤقّت مستقل عن حلقة الرسم =====
  const missionTimer = setInterval(() => {
    const H = hSl.value, P = pSl.value, N = nSl.value, eta = eSl.value;
    const v = ns(N, P, H);
    const rec = recommend(v);
    const Q = flow(P, H, eta);
    const pnKey = `${P.toFixed(1)}|${N.toFixed(1)}`;

    // ١) مثال الكتاب: Ns = 378 والتوصية كابلن
    if (Math.abs(H - 29.9) < 0.15 && Math.abs(P - 25) < 0.15 &&
        Math.abs(N - 166.7) < 0.15 && Math.abs(v - 378) <= 8 && rec.key === 'kaplan')
      complete('ns378');

    // ٢) انقلاب التوصية من فرانسيس إلى بلتون بتغيير السمت وحده
    if (rec.key === 'francis') sawFrancis.add(pnKey);
    if (rec.key === 'pelton' && H >= 250 && H <= 300 && sawFrancis.has(pnKey))
      complete('flip');

    // ٣) مدى بلتون 31-70 مع تثبيت القدرة
    if (lockP && v >= 31 && v <= 70 && (Math.abs(H - lockH) > 0.05 || Math.abs(N - lockN) > 0.05))
      complete('pelton-band');

    // ٤) التصريف من معادلة القدرة
    if (Math.abs(H - 855) < 5 && Math.abs(P - 14.2) < 0.15 &&
        Math.abs(eta - 0.892) < 0.003 && Math.abs(Q - 1.895) <= 0.05)
      complete('q1895');
  }, 180);

  // ===== الرسم =====
  kit.loop((c, dt, t) => {
    const W = kit.W, Hc = kit.H;
    const pal = kit.pal;
    const H = hSl.value, P = pSl.value, N = nSl.value, eta = eSl.value;
    const v = ns(N, P, H);
    const rec = recommend(v);
    const Q = flow(P, H, eta);

    const bandCol = { pelton: pal.amber, francis: pal.water, kaplan: pal.ok }[rec.key];
    spin += dt * (0.4 + N / 900) * (rec.key === 'pelton' ? 1.6 : 1);

    // ---- مقاسات آمنة داخل [0..W]×[0..Hc] ----
    const barY = Hc - 58, barH = 20;
    const x0 = 46, x1 = W - 46;
    const cy = 22 + (Hc - 96) / 2;
    const R = Math.max(22, Math.min(W * 0.16, ((Hc - 110) / 2) * 0.9));
    const cx = W * 0.5;

    // ===== النفث المائي الداخل إلى الآلة =====
    const jx0 = Math.max(6, cx - R - 62);
    c.strokeStyle = withAlpha(pal.water, 0.35);
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(jx0, cy); c.lineTo(cx - R * 0.92, cy); c.stroke();
    for (const d of drops) {
      d.p += dt * (0.35 + N / 1600) * d.w;
      if (d.p > 1) d.p -= 1;
      const dx = jx0 + d.p * (cx - R * 0.92 - jx0);
      c.fillStyle = withAlpha(pal.water2, 0.85);
      c.beginPath(); c.arc(dx, cy + Math.sin(d.p * 9 + t) * 2.2, 2.1, 0, Math.PI * 2); c.fill();
    }
    label(c, 'الماء الداخل', jx0 + 4, cy - 16, { size: 11, color: pal.text2, align: 'left' });

    // ===== مخطط الآلة الموصى بها =====
    c.save();
    c.translate(cx, cy);
    c.rotate(spin);
    c.strokeStyle = pulse > 0 ? withAlpha(pal.ok, 0.5 + 0.5 * pulse) : withAlpha(pal.text, 0.6);
    c.lineWidth = pulse > 0 ? 2.6 : 1.8;
    c.beginPath(); c.arc(0, 0, R * 0.22, 0, Math.PI * 2); c.stroke();

    if (rec.key === 'pelton') {
      c.beginPath(); c.arc(0, 0, R * 0.72, 0, Math.PI * 2); c.stroke();
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        c.save(); c.rotate(a); c.translate(R * 0.78, 0);
        c.fillStyle = withAlpha(bandCol, 0.55);
        c.beginPath(); c.ellipse(0, 0, R * 0.2, R * 0.13, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.restore();
      }
    } else if (rec.key === 'francis') {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        c.save(); c.rotate(a);
        c.fillStyle = withAlpha(bandCol, 0.45);
        c.beginPath();
        c.moveTo(R * 0.22, 0);
        c.quadraticCurveTo(R * 0.6, R * 0.3, R * 0.9, R * 0.12);
        c.lineTo(R * 0.86, -R * 0.06);
        c.quadraticCurveTo(R * 0.58, R * 0.1, R * 0.24, -R * 0.1);
        c.closePath(); c.fill(); c.stroke();
        c.restore();
      }
      c.beginPath(); c.arc(0, 0, R * 0.98, 0, Math.PI * 2); c.stroke();
    } else {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        c.save(); c.rotate(a);
        c.fillStyle = withAlpha(bandCol, 0.45);
        c.beginPath();
        c.moveTo(R * 0.2, -R * 0.08);
        c.quadraticCurveTo(R * 0.65, -R * 0.34, R * 0.98, -R * 0.04);
        c.quadraticCurveTo(R * 0.62, R * 0.14, R * 0.2, R * 0.1);
        c.closePath(); c.fill(); c.stroke();
        c.restore();
      }
    }
    c.restore();
    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.3);

    // اسم الآلة تحتها + السمت فوقها
    label(c, `التوصية: عنفة ${rec.name}`, cx, cy + R + 20, { size: 14, color: bandCol, align: 'center', weight: 800 });
    arrow(c, cx + R + 26, cy + 24, cx + R + 26, cy - 24, { color: pal.amber });
    label(c, `H = ${H.toFixed(1)} m`, cx + R + 34, cy, { size: 12, color: pal.amber, align: 'left' });

    // ===== شريط نطاقات السرعة النوعية (محور لوغاريتمي) =====
    const bands = [
      { a: 14, b: 70, col: pal.amber, nm: 'بلتون' },
      { a: 60, b: 400, col: pal.water, nm: 'فرانسيس' },
      { a: 300, b: 1100, col: pal.ok, nm: 'كابلن' },
    ];
    c.fillStyle = withAlpha(pal.text, 0.06);
    c.fillRect(x0, barY, x1 - x0, barH);
    bands.forEach((b, i) => {
      const bx = nsX(b.a, x0, x1), bw = nsX(b.b, x0, x1) - bx;
      c.fillStyle = withAlpha(b.col, 0.3);
      c.fillRect(bx, barY + i * 1.5, bw, barH - 3);
      label(c, b.nm, bx + bw / 2, barY + barH / 2, { size: 11, color: b.col, align: 'center', weight: 800 });
    });
    c.strokeStyle = pal.line; c.lineWidth = 1;
    c.strokeRect(x0, barY, x1 - x0, barH);

    // مؤشّر Ns الحالي
    const mx = nsX(v, x0, x1);
    c.strokeStyle = bandCol; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(mx, barY - 10); c.lineTo(mx, barY + barH + 6); c.stroke();
    c.fillStyle = bandCol;
    c.beginPath();
    c.moveTo(mx, barY - 11); c.lineTo(mx - 5, barY - 19); c.lineTo(mx + 5, barY - 19);
    c.closePath(); c.fill();
    label(c, `Ns = ${v.toFixed(1)}`, mx, Math.max(10, barY - 28), { size: 12.5, color: bandCol, align: 'center', weight: 800 });

    // شريط سفلي: التصريف والمعادلة المستعملة
    label(c, `Q = ${Q.toFixed(3)} m³/s   |   Ns = N·√P ÷ H^1.25`, W / 2, Hc - 16,
      { size: 11.5, color: pal.text2, align: 'center' });

    // إشارات أمثلة الكتاب
    if (Math.abs(v - 378) <= 8 && Math.abs(H - 29.9) < 0.15)
      label(c, '✓ مطابق لمثال الكتاب: Ns ≈ 378 ← كابلن', W / 2, 12, { size: 12, color: pal.ok, align: 'center' });
    else if (Math.abs(Q - 1.895) <= 0.05 && Math.abs(H - 855) < 5)
      label(c, '✓ مطابق لمثال الكتاب: Q ≈ 1.895 m³/s', W / 2, 12, { size: 12, color: pal.ok, align: 'center' });
    else if (lockP)
      label(c, `القدرة مثبّتة — غيّر السمت والسرعة فقط`, W / 2, 12, { size: 12, color: pal.badge, align: 'center' });

    // ===== القراءات الحية =====
    const key = `${H}|${P}|${N}|${eta}|${lockP}`;
    if (key !== lastKey) {
      lastKey = key;
      read.set([
        { label: 'السرعة النوعية Ns', value: v.toFixed(1), color: bandCol },
        { label: 'التوصية', value: rec.name, color: bandCol },
        { label: 'التصريف Q', value: `${Q.toFixed(3)} m³/s`, color: kit.pal.water },
        { label: 'القدرة P', value: `${(P * 1000).toFixed(0)} kW`, color: kit.pal.amber },
      ]);
    }
  });

  return {
    destroy() {
      clearInterval(missionTimer);
      kit.destroy();
    },
  };
}
