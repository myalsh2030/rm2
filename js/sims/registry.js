// سجل المحاكيات: التعريف + المهام + وسوم المفاهيم + التحميل الكسول
//
// هذا الملف **مصدر الحقيقة** لمعرفات المحاكيات ونصوص المهام — مؤلفو الدروس ومؤلفو
// المحاكيات ينسخون منه حرفيًا. أي تعديل في نص مهمة هنا يلزم أن ينعكس في شرط
// `completeMission` داخل شيفرة المحاكاة، والعكس.
//
// concepts: معرّفات من data/concepts.js — بها يعرف tools/validate-course.mjs
// أن المفهوم «يُتمرَّن» فعلًا لا أنه مذكور فحسب.
export const SIMS = [
  // ═══════════ u1 — المراوح: من المضخة إلى الهواء ═══════════
  {
    id: 'pressure-tap', icon: 'manometer', unit: 'u1',
    title: 'مأخذ الضغط: ماذا يقرأ كل أنبوب؟',
    concepts: ['static-pressure', 'velocity-pressure', 'total-pressure', 'pitot-tube-reading'],
    desc: 'ثلاثة مآخذ على مجرى هواء واحد — ولكلٍّ قراءة مختلفة. أيّها الضغط «الحقيقي»؟',
    missions: [
      { id: 'dyn45', text: 'اضبط السرعة حتى يصير الضغط الديناميكي <span class="ltr">45 Pa</span> بالضبط (<span class="ltr">±2 Pa</span>) وسجّل السرعة' },
      { id: 'neg100', text: 'انقل المأخذ إلى جهة السحب واجعل قراءة الضغط الاستاتيكي سالبة أقل من <span class="ltr">−100 Pa</span>' },
      { id: 'tot1000', text: 'حقّق حالة يكون فيها الضغط الكلي <span class="ltr">1000 Pa</span> والضغط الديناميكي لا يتجاوز <span class="ltr">5%</span> منه' },
    ],
  },
  {
    id: 'fan-anatomy', icon: 'fan', unit: 'u1',
    title: 'طاولة تشريح المروحة',
    concepts: ['fan-flow-paths', 'centrifugal-fan-parts', 'fan-drive-systems'],
    desc: 'فكّك مروحتين — محورية وطاردة مركزية — وتتبّع مسار الهواء في كلٍّ منهما',
    missions: [
      { id: 'assemble6', text: 'ركّب مروحة الطرد المركزي كاملة (<span class="ltr">6</span> أجزاء) بترتيب صحيح دون خطأ واحد' },
      { id: 'axial0', text: 'حدّد فتحة الدخول وفتحة الخروج في المروحة المحورية بحيث تكون الزاوية بينهما صفرًا (سريان محوري)' },
      { id: 'drive20', text: 'اختر نظام نقل حركة يسمح بتغيير السرعة ثم غيّرها بنسبة <span class="ltr">20%</span> وسجّل السرعة الجديدة' },
    ],
  },
  {
    id: 'blade-shape', icon: 'tornado', unit: 'u1',
    title: 'مختبر شكل الريشة',
    concepts: ['forward-curved-blade', 'backward-curved-blade', 'radial-blade', 'blade-count-vs-efficiency', 'fan-noise-level', 'motor-overload-risk'],
    desc: 'بدّل شكل الريشة وعددها — وشاهد الضغط والقدرة والكفاءة والضوضاء تتبدّل معًا',
    missions: [
      { id: 'eff80', text: 'اضبط الشكل والعدد للحصول على كفاءة <span class="ltr">80%</span> فأكثر مع عدد ريش لا يتجاوز <span class="ltr">16</span>' },
      { id: 'smallhigh', text: 'اختر الشكل الذي يعطي أعلى تصريف عند أصغر حجم دفاعة، وسجّل الكفاءة الناتجة (تقلّ عن <span class="ltr">65%</span>)' },
      { id: 'noise6', text: 'حقّق فرقًا في مستوى الضوضاء لا يقل عن <span class="ltr">6 dB(A)</span> بين اختيارين متتاليين' },
      { id: 'overload', text: 'بمحرك <span class="ltr">1.5 kW</span> وريش منحنية للأمام: ارفع التصريف حتى يومض إنذار التحميل الزائد، ثم بدّل إلى ريش منحنية للخلف وأثبت أن الإنذار لا يومض على كامل المدى' },
    ],
  },
  {
    id: 'fan-efficiency-calc', icon: 'scale', unit: 'u1',
    title: 'حاسبة كفاءة المروحة',
    concepts: ['fan-efficiency', 'axial-fan-types'],
    desc: 'ثلاثة مقادير تدخل ومقدار واحد يخرج — والفرق بين الأنواع يظهر بالأرقام لا بالكلام',
    missions: [
      { id: 'calc067', text: 'احسب كفاءة مروحة عند <span class="ltr">Δps = 100 Pa</span> و<span class="ltr">Q = 1.5 m³/s</span> و<span class="ltr">P = 225 W</span> وأدخل القيمة (<span class="ltr">0.67 ± 0.02</span>)' },
      { id: 'power188', text: 'اعثر على القدرة اللازمة لتحقيق كفاءة <span class="ltr">0.80</span> عند الضغط والتصريف نفسيهما (<span class="ltr">188 W ± 5</span>)' },
      { id: 'beatcent', text: 'اضبط نوعًا محوريًّا يتجاوز أعلى كفاءة تبلغها مراوح الطرد المركزي في اللوحة' },
    ],
  },

  // ═══════════ u2 — منحنيات الأداء ═══════════
  {
    id: 'fan-curve-explorer', icon: 'trending-down', unit: 'u2',
    title: 'سائق على منحنى المروحة',
    concepts: ['pressure-flow-curve', 'shut-off-point', 'unstable-region', 'free-delivery-point', 'fan-power-and-efficiency-curves'],
    desc: 'حرّك نقطة التشغيل على المنحنى… وستشعر بالمروحة تشتكي قبل أن ترى الرقم',
    missions: [
      { id: 'shutoff', text: 'ضع نقطة التشغيل عند تصريف صفر وسجّل الضغط (نقطة القفل)' },
      { id: 'unstable', text: 'ادخل منطقة عدم الاتزان حتى يتجاوز مؤشر الاهتزاز <span class="ltr">70</span> وحدة، ثم اخرج منها إلى منطقة يقلّ فيها عن <span class="ltr">15</span>' },
      { id: 'freedel', text: 'حدّد نقطة السريان الحر بدقة: ضغط لا يتجاوز <span class="ltr">2%</span> من ضغط القفل' },
    ],
  },
  {
    id: 'system-curve', icon: 'pipe', unit: 'u2',
    title: 'الفلتر المتّسخ يزيح نقطة التشغيل',
    concepts: ['system-resistance-curve', 'resistance-shift', 'catalogue-nomogram'],
    desc: 'اتساخ الفلتر يرفع مقاومة الشبكة — فأين تذهب نقطة التشغيل؟',
    missions: [
      { id: 'dirty3000', text: 'ابدأ من <span class="ltr">(4000 m³/h ، 350 Pa)</span> وارفع اتساخ الفلتر حتى يهبط التصريف إلى <span class="ltr">3000 m³/h</span>، وسجّل الضغط الجديد (<span class="ltr">400 Pa ± 15</span>)' },
      { id: 'restore', text: 'أعد التصريف إلى <span class="ltr">4000 m³/h</span> — والفلتر ما زال متّسخًا — برفع سرعة المروحة فقط، وسجّل السرعة اللازمة' },
      { id: 'catalogue', text: 'من الكتالوج: اقرأ السرعة والقدرة والكفاءة عند <span class="ltr">8000 m³/h</span> و<span class="ltr">1000 Pa</span> (المتوقع <span class="ltr">1950 rpm</span> و<span class="ltr">2.8 kW</span> و<span class="ltr">81%</span>)' },
    ],
  },
  {
    id: 'affinity-laws', icon: 'zap', unit: 'u2',
    title: 'قانون التكعيب: لماذا خفض السرعة يوفّر؟',
    concepts: ['affinity-law-flow', 'affinity-law-pressure', 'affinity-law-power', 'sheave-ratio-equation', 'flow-control-methods'],
    desc: 'خفّض السرعة عُشرًا… وراقب القدرة تهبط ثلاثة أعشار',
    missions: [
      { id: 'up10', text: 'ارفع السرعة <span class="ltr">10%</span> وتحقّق من أن القدرة ارتفعت <span class="ltr">33%</span> (<span class="ltr">±2%</span>) والضغط <span class="ltr">21%</span> (<span class="ltr">±2%</span>)' },
      { id: 'half', text: 'اعثر على نسبة السرعة التي تنصّف القدرة (<span class="ltr">79.4% ± 1%</span>)' },
      { id: 'sheave', text: 'اضبط قطر طارة المحرك على <span class="ltr">175 mm</span> وطارة المروحة على <span class="ltr">250 mm</span> بسرعة محرك <span class="ltr">1165 rpm</span>، وتحقّق أن سرعة المروحة <span class="ltr">815 rpm</span> (<span class="ltr">±5</span>)' },
      { id: 'vsthrottle', text: 'حقّق التصريف نفسه بطريقتين — خنقًا وخفضَ سرعة — وسجّل فرق القدرة بينهما (يتجاوز <span class="ltr">25%</span>)' },
    ],
  },
  {
    id: 'fans-series-parallel', icon: 'waves', unit: 'u2',
    title: 'مروحتان: توالٍ أم توازٍ؟',
    concepts: ['fans-in-series', 'fans-in-parallel', 'parallel-pulsation-risk'],
    desc: 'مروحتان على التوازي تعطيان ضعف الهواء… إلا إذا كانت الشبكة شديدة الانحدار',
    missions: [
      { id: 'steep15', text: 'على التوازي مع شبكة شديدة الانحدار، أثبت أن التصريف الناتج أقل من <span class="ltr">1.5</span> ضعف تصريف مروحة واحدة' },
      { id: 'flat19', text: 'على التوازي مع شبكة مسطّحة، حقّق تصريفًا لا يقل عن <span class="ltr">1.9</span> ضعف تصريف مروحة واحدة' },
      { id: 'series', text: 'على التوالي، تحقّق من أن الضغط عند نقطة التشغيل يساوي مجموع ضغطَي المروحتين (<span class="ltr">±3%</span>)' },
      { id: 'failone', text: 'عطّل مروحة على التوازي وسجّل النسبة الباقية من التصريف (تتجاوز <span class="ltr">50%</span>)' },
    ],
  },

  // ═══════════ u3 — الضواغط ═══════════
  {
    id: 'compressor-family', icon: 'compass', unit: 'u3',
    title: 'شجرة الضواغط',
    concepts: ['compressor-classification', 'compression-ratio', 'suction-discharge-pressure', 'screw-and-scroll-compressors', 'centrifugal-compressor'],
    desc: 'سبعة ضواغط وفرعان — والمعيار ليس الشكل بل كيف يرتفع الضغط',
    missions: [
      { id: 'sort7', text: 'صنّف الضواغط السبعة كلها بلا خطأ' },
      { id: 'novalve', text: 'حدّد الضاغط الوحيد الذي لا يحتوي صمامات، وعلّل اختيارك من القائمة' },
      { id: 'ratio7', text: 'اضبط مانومتر السحب على <span class="ltr">2 bar</span> والطرد على <span class="ltr">14 bar</span> واستخرج نسبة انضغاط <span class="ltr">7</span> (<span class="ltr">±0.2</span>)' },
    ],
  },
  {
    id: 'valve-timing', icon: 'piston', unit: 'u3',
    title: 'شوطان وصمامان',
    concepts: ['valve-plate', 'top-dead-centre', 'reciprocating-compressor'],
    desc: 'لا كامة تدير هذين الصمامين — بل فرق الضغط وحده',
    missions: [
      { id: 'intake', text: 'اضبط زاوية الكرنك بحيث يكون صمام السحب مفتوحًا وصمام الطرد مغلقًا والمكبس هابطًا' },
      { id: 'tdc', text: 'حدّد زاوية النقطة الميتة العليا بدقة <span class="ltr">±5°</span>' },
      { id: 'openangle', text: 'اعثر على الزاوية التي يبدأ عندها صمام الطرد بالفتح عند نسبة انضغاط <span class="ltr">4</span>، وسجّلها' },
      { id: 'bothshut', text: 'دُر دورة كاملة وسجّل عدد الفترات التي يكون فيها الصمامان مغلقين معًا (فترتان)' },
    ],
  },
  {
    id: 'clearance-volume', icon: 'gauge', unit: 'u3',
    title: 'الحجم الميت: العدو الخفي للكفاءة',
    concepts: ['clearance-volume', 'clearance-ratio', 'volumetric-efficiency', 'pv-diagram-cycle', 'multistage-compression'],
    desc: 'ليس التسريب ما يأكل كفاءتك الحجمية — بل غاز حُبس ولم يخرج',
    missions: [
      { id: 'under60', text: 'اضبط <span class="ltr">C = 5%</span> و<span class="ltr">n = 1.2</span>، وارفع نسبة الانضغاط حتى تهبط الكفاءة الحجمية تحت <span class="ltr">60%</span>، وسجّل النسبة (نحو <span class="ltr">14</span>)' },
      { id: 'double-c', text: 'ثبّت نسبة الانضغاط على <span class="ltr">8</span> وضاعِف <span class="ltr">C</span> من <span class="ltr">3%</span> إلى <span class="ltr">6%</span>، وسجّل هبوط الكفاءة الحجمية (يتجاوز <span class="ltr">12</span> نقطة مئوية)' },
      { id: 'zero-eff', text: 'اعثر على نسبة الانضغاط التي تنعدم عندها الكفاءة الحجمية عند <span class="ltr">C = 8%</span> (نحو <span class="ltr">22 ± 2</span>)' },
      { id: 'twostage', text: 'فعّل الوضع ثنائي المرحلة عند <span class="ltr">P₁ = 1 bar</span> و<span class="ltr">P₄ = 16 bar</span>، واضبط الضغط البيني لتصغير الشغل الكلي (المتوقع <span class="ltr">4 bar ± 0.3</span>)، وسجّل نسبة التوفير' },
    ],
  },
  {
    id: 'rotary-vane-cycle', icon: 'hourglass', unit: 'u3',
    title: 'الرحوي ذو الريشة',
    concepts: ['rotary-vane-compressor', 'eccentric-rotor'],
    desc: 'ليست الريشة هي التي تضغط الغاز — بل لامركزية الدوّار',
    missions: [
      { id: 'maxvol', text: 'أدر الدوّار حتى يبلغ الحيز المحبوس أقصى حجم وسجّل الزاوية' },
      { id: 'ecc7', text: 'اضبط اللامركزية بحيث تبلغ نسبة الانضغاط <span class="ltr">7:1</span> (<span class="ltr">±0.3</span>)' },
      { id: 'overlap', text: 'اعثر على الزاوية التي يفتح عندها صمام الطرد، وأثبت أن السحب الجديد بدأ قبلها' },
    ],
  },

  // ═══════════ u4 — التوربينات ═══════════
  {
    id: 'impulse-vs-reaction', icon: 'droplets', unit: 'u4',
    title: 'أين يهبط الضغط؟ الدفع مقابل رد الفعل',
    concepts: ['turbine-energy-reversal', 'impulse-vs-reaction', 'turbine-classification'],
    desc: 'مقطع مفتوح لتوربين، ومنزلق يبيّن أين يقع هبوط الضغط: كلّه في الفوهة أم جزء كبير منه عبر الريش',
    missions: [
      { id: 'nozzle-drop', text: 'في توربين الدفع: أثبت أن كل هبوط الضغط يقع في الفوهة وأن الضغط عبر الريش ثابت (فرق أقل من <span class="ltr">5%</span>)' },
      { id: 'blade-drop', text: 'في توربين رد الفعل: حقّق هبوط ضغط عبر الريش لا يقلّ عن <span class="ltr">40%</span> من الهبوط الكلي' },
      { id: 'reverse', text: 'اعكس اتجاه الطاقة: شغّل الآلة نفسها مضخةً وسجّل أن القدرة صارت داخلة بدل خارجة' },
    ],
  },
  {
    id: 'turbine-selector', icon: 'target', unit: 'u4',
    title: 'السمت يختار التوربين',
    concepts: ['turbine-selection-by-specific-speed', 'pelton-wheel', 'francis-turbine', 'kaplan-turbine'],
    desc: 'ثلاثة منزلقات ورقم واحد يقرّر: بلتون أم فرانسيس أم كابلن؟',
    missions: [
      { id: 'ns378', text: 'اضبط <span class="ltr">H = 29.9 m</span> و<span class="ltr">P = 25 MW</span> و<span class="ltr">N = 166.7 rpm</span> وتحقّق أن <span class="ltr">Ns = 378</span> (<span class="ltr">±8</span>) وأن التوصية «كابلن»' },
      { id: 'flip', text: 'ابحث عن السمت الذي تنقلب عنده التوصية من فرانسيس إلى بلتون مع تثبيت القدرة والسرعة، وسجّله (بين <span class="ltr">250</span> و<span class="ltr">300 m</span>)' },
      { id: 'pelton-band', text: 'حقّق <span class="ltr">Ns</span> في مدى بلتون (<span class="ltr">31-70</span>) دون تغيير القدرة، بتغيير السمت والسرعة فقط' },
      { id: 'q1895', text: 'اضبط <span class="ltr">H = 855 m</span> و<span class="ltr">P = 14.2 MW</span> وتحقّق أن التصريف <span class="ltr">1.895 m³/s</span> عند كفاءة <span class="ltr">89.2%</span> (<span class="ltr">±0.05</span>)' },
    ],
  },
  {
    id: 'pelton-speed-ratio', icon: 'droplet', unit: 'u4',
    title: 'نسبة السرعة المثلى لعجلة بلتون',
    concepts: ['speed-ratio-and-efficiency-curve', 'pelton-wheel', 'overall-turbine-efficiency'],
    desc: 'العجلة الأسرع ليست الأقوى — والكفاءة قوس له قمة واحدة',
    missions: [
      { id: 'peak046', text: 'اعثر على نسبة السرعة التي تعطي أقصى كفاءة (<span class="ltr">0.46 ± 0.02</span>)' },
      { id: 'fast09', text: 'اضبط النسبة على <span class="ltr">0.9</span> وسجّل الكفاءة (تقلّ عن <span class="ltr">20%</span>)' },
      { id: 'stalled', text: 'اضبط النسبة على صفر (عجلة متوقفة) وأثبت أن القدرة الخارجة صفر رغم أقصى قوة على القدح' },
      { id: 'gate50', text: 'عند فتحة بوابة <span class="ltr">50%</span> اعثر على السرعة التي تعطي أقصى قدرة وقارنها بسرعة أقصى قدرة عند فتحة كاملة' },
    ],
  },
  {
    id: 'gas-turbine-startup', icon: 'flame', unit: 'u4',
    title: 'تسلسل بدء التوربين الغازي',
    concepts: ['gas-turbine-layout', 'startup-sequence', 'bleed-valve-surge'],
    desc: 'لا يُدار بمفتاح — بل بخطوات لكلٍّ منها عتبة سرعة لا تُتجاوز',
    missions: [
      { id: 'drain150', text: 'أغلق صمام تصريف وقود غرفة الاحتراق عند <span class="ltr">150 rpm</span> (<span class="ltr">±20</span>) دون مخالفة' },
      { id: 'ignite600', text: 'شغّل الاشتعال الابتدائي عند <span class="ltr">600 rpm</span> (<span class="ltr">±40</span>) وحقّق إشارة لهب خلال <span class="ltr">10</span> ثوانٍ' },
      { id: 'starter1980', text: 'افصل نظام بدء الحركة عند <span class="ltr">1980 rpm</span> (<span class="ltr">±60</span>) وشغّل المحرض عند <span class="ltr">2700 rpm</span>' },
      { id: 'sync3000', text: 'أغلق صمامات نزف الهواء عند <span class="ltr">2800 rpm</span> (<span class="ltr">±60</span>) ثم حقّق توافق المولد عند <span class="ltr">3000 rpm</span> بصفر مخالفة' },
      { id: 'shutdown', text: 'نفّذ تسلسل الإيقاف كاملًا: تبريد <span class="ltr">5</span> دقائق، وإيقاف الاشتعال عند <span class="ltr">1800 rpm</span>، وفتح صمام التصريف عند <span class="ltr">84 rpm</span>' },
    ],
  },
  {
    id: 'balance-and-fit', icon: 'circle-check', unit: 'u4',
    title: 'البيضوية والسلبة والاتزان الديناميكي',
    concepts: ['shaft-ovality', 'shaft-taper', 'dynamic-balancing', 'bearing-replacement'],
    desc: 'ساعة قياس وأربعة مواضع — واحكم بنفسك: يُقبل المحور أم يُرفض؟',
    missions: [
      { id: 'ovality', text: 'قِس قطرين متعامدين عند المحمل وسجّل البيضوية، واحكم بالقبول إن لم تتجاوز <span class="ltr">0.002 in</span>' },
      { id: 'taper', text: 'قِس عند بداية المحمل ونهايته وسجّل السلبة وقارنها بحدّ <span class="ltr">0.015 in</span>' },
      { id: 'findfault', text: 'في وضع محور معيب، حدّد بدقة أيُّ القياسات الأربعة تجاوز الحد' },
      { id: 'balance28', text: 'أضف كتلة تصحيح بالزاوية والكتلة المناسبتين حتى ينخفض مؤشر الاهتزاز تحت <span class="ltr">2.8 mm/s</span>' },
    ],
  },
];

const loaders = {
  'pressure-tap': () => import('./pressure-tap.js'),
  'fan-anatomy': () => import('./fan-anatomy.js'),
  'blade-shape': () => import('./blade-shape.js'),
  'fan-efficiency-calc': () => import('./fan-efficiency-calc.js'),
  'fan-curve-explorer': () => import('./fan-curve-explorer.js'),
  'system-curve': () => import('./system-curve.js'),
  'affinity-laws': () => import('./affinity-laws.js'),
  'fans-series-parallel': () => import('./fans-series-parallel.js'),
  'compressor-family': () => import('./compressor-family.js'),
  'valve-timing': () => import('./valve-timing.js'),
  'clearance-volume': () => import('./clearance-volume.js'),
  'rotary-vane-cycle': () => import('./rotary-vane-cycle.js'),
  'impulse-vs-reaction': () => import('./impulse-vs-reaction.js'),
  'turbine-selector': () => import('./turbine-selector.js'),
  'pelton-speed-ratio': () => import('./pelton-speed-ratio.js'),
  'gas-turbine-startup': () => import('./gas-turbine-startup.js'),
  'balance-and-fit': () => import('./balance-and-fit.js'),
};

export function loadSim(id) {
  const l = loaders[id];
  return l ? l() : Promise.resolve(null);
}
