// عقد المفاهيم — مصدر الحقيقة الوحيد لمفردات المقرر ومخرجاته
// «آلات دوارة (2): المراوح والضواغط والتوربينات» — ٢٦٢ مصيم
// يستهلكه: المنصة (الدروس والأسئلة والمحاكيات والمسرد ومحرك الاستحضار المتباعد)
//           وحقيبة القاعة (الحصص الاثنتا عشرة والجلسات العملية الاثنتا عشرة)
// ويفحصه: node tools/validate-course.mjs
// ملف بيانات خالص — لا منطق.
//
// حقول المفهوم:
//   id      — المعرّف، وهو ما تُوسم به الدروس والأسئلة والمحاكيات والجلسات. لا يُغيَّر.
//   label   — التسمية العربية القصيرة.
//   term    — المصطلح الإنجليزي.
//   outcome — المخرَج الذي يخدمه (واحد فقط).
//   depth   — core: يُدرَّس ويُقاس ويُتمرَّن (محاكاة أو جلسة عملية) ويُعرَض في حصة وله مدخل مسرد.
//             support: يُدرَّس ويُقاس. aware: يُدرَّس فقط.
//   needs   — مفاهيم سابقة لازمة معرفيًا (مُدرَّسة في درس أسبق أو الدرس نفسه).
//
// ملاحظة مُلزِمة: هذا المقرر يبني على «آلات دوارة (1): المضخات» و«أساسيات ميكانيكا
// الموائع». فالسمت والتصرف والكفاءة العامة ونقطة التشغيل مفاهيم **مفروضة سابقًا**،
// تُستدعى بإطار «هل تتذكر؟» ولا تُعلَن هنا ولا تدخل في needs.

export const OUTCOMES = [
  { id: 'O1', text: 'يميّز ضغوط الهواء الثلاثة في مجرى المروحة ويقرؤها بأنبوبة بيتو والمانومتر، ويصنّف الآلة مروحةً أو نافخة بدلالة نسبة الانضغاط.' },
  { id: 'O2', text: 'يصنّف المراوح إلى محورية وطاردة مركزية، ويربط شكل الريشة وعددها ونظام نقل الحركة بالكفاءة والضوضاء ومجال الاستخدام.' },
  { id: 'O3', text: 'يقرأ منحنيات أداء المروحة ومنحنى مقاومة المنظومة، ويحدد المدى الآمن للتشغيل، ويختار المروحة من كتالوج المصنّع.' },
  { id: 'O4', text: 'يطبّق قوانين المراوح لحساب التصريف والضغط والقدرة عند سرعة جديدة، ويوازن بين طرق تغيير التصريف وتوصيل مروحتين على التوالي والتوازي.' },
  { id: 'O5', text: 'يصنّف الضواغط إلى موجبة الإزاحة وديناميكية، ويسمّي أجزاء الضاغط الترددي ويتتبّع عمل صماماته وتغليفه وتزييته، ويميّز الضواغط الدوارة عن الطاردة المركزية.' },
  { id: 'O6', text: 'يحسب الكفاءة الحجمية من نسبة الخلوص ونسبة الانضغاط، ويقرأ دورة الضاغط على مخطط الضغط والحجم، ويعلّل اللجوء إلى الانضغاط متعدد المراحل.' },
  { id: 'O7', text: 'يفرّق بين توربينات الدفع ورد الفعل وأنواعها، ويختار التوربين بدلالة السمت والسرعة النوعية، ويشرح أداءه وحاكم سرعته ومسار الطاقة في التوربين الغازي.' },
  { id: 'O8', text: 'ينفّذ فكّ الآلة الدوّارة وفحص أجزائها، ويقيس البيضوية والسلبة ويقارنهما بالحدود المسموحة، ويستبدل المحامل ويضبط السيور، ويبرّر الموازنة الديناميكية بعد كل تركيب.' },
];

export const CONCEPTS = [
  // ═══════════════════════════════════════════════════════════════════
  // u1 — المراوح: من المضخة إلى الهواء
  // ═══════════════════════════════════════════════════════════════════

  // u1l1 — الهواء مائع أيضًا: الضغوط الثلاثة في المروحة
  {
    id: 'static-pressure',
    label: 'الضغط الاستاتيكي',
    term: 'Static Pressure',
    outcome: 'O1',
    depth: 'core',
    needs: [],
  },
  {
    id: 'velocity-pressure',
    label: 'ضغط السرعة',
    term: 'Velocity (Dynamic) Pressure',
    outcome: 'O1',
    depth: 'core',
    needs: [],
  },
  {
    id: 'total-pressure',
    label: 'الضغط الكلي',
    term: 'Total Pressure',
    outcome: 'O1',
    depth: 'core',
    needs: ['static-pressure', 'velocity-pressure'],
  },
  {
    id: 'pitot-tube-reading',
    label: 'القياس بأنبوبة بيتو',
    term: 'Pitot Tube Reading',
    outcome: 'O1',
    depth: 'core',
    needs: ['static-pressure', 'velocity-pressure'],
  },
  {
    // دُمج فيه fan-vs-blower-ratio: نسبة الانضغاط واحدة، والتصنيف تطبيقها.
    // ويُستدعى مرة أخرى في u3l1 وu3l3 — فلا يُعاد إعلانه هناك.
    id: 'compression-ratio',
    label: 'نسبة الانضغاط: مروحة أم نافخة أم ضاغط',
    term: 'Compression Ratio',
    outcome: 'O1',
    depth: 'core',
    needs: ['static-pressure'],
  },
  {
    id: 'air-density-constant',
    label: 'ثبات كثافة الهواء في المراوح',
    term: 'Constant Air Density',
    outcome: 'O1',
    depth: 'aware',
    needs: ['compression-ratio'],
  },

  // u1l2 — عائلتان لا ثالثة لهما: محورية وطاردة مركزية
  {
    // دمج axial-flow-path + radial-flow-path: العائلتان يُدرَّسان ويُقاسان بالتقابل.
    id: 'fan-flow-paths',
    label: 'مسارا الهواء: محوري وشعاعي',
    term: 'Axial and Radial Flow Paths',
    outcome: 'O2',
    depth: 'core',
    needs: [],
  },
  {
    // دمج impeller-eye + scroll-housing وبقية أجزاء الطاردة المركزية.
    id: 'centrifugal-fan-parts',
    label: 'مكوّنات مروحة الطرد المركزي',
    term: 'Centrifugal Fan Components',
    outcome: 'O2',
    depth: 'support',
    needs: ['fan-flow-paths'],
  },
  {
    // دمج direct-drive + belt-drive + variable-speed-drive: خيار واحد بثلاثة أوضاع.
    id: 'fan-drive-systems',
    label: 'أنظمة نقل الحركة: مباشر وبالسيور ومتغير',
    term: 'Fan Drive Systems',
    outcome: 'O2',
    depth: 'support',
    needs: [],
  },

  // u1l3 — شكل الريشة يحكم سلوك المروحة
  {
    id: 'forward-curved-blade',
    label: 'الريش المنحنية للأمام',
    term: 'Forward-Curved Blades',
    outcome: 'O2',
    depth: 'core',
    needs: ['centrifugal-fan-parts'],
  },
  {
    id: 'backward-curved-blade',
    label: 'الريش المنحنية للخلف',
    term: 'Backward-Curved Blades',
    outcome: 'O2',
    depth: 'core',
    needs: ['centrifugal-fan-parts'],
  },
  {
    // دُمج فيه self-cleaning-impeller: الدفاعة ذاتية التنظيف هي علّة وجود الريشة المستقيمة.
    id: 'radial-blade',
    label: 'الريش المستقيمة الشعاعية والدفاعة ذاتية التنظيف',
    term: 'Radial (Straight) Blades',
    outcome: 'O2',
    depth: 'support',
    needs: ['centrifugal-fan-parts'],
  },
  {
    id: 'blade-count-vs-efficiency',
    label: 'عدد الريش والكفاءة',
    term: 'Blade Count vs Efficiency',
    outcome: 'O2',
    depth: 'support',
    needs: ['forward-curved-blade', 'backward-curved-blade'],
  },
  {
    id: 'fan-noise-level',
    label: 'مستوى ضوضاء المروحة',
    term: 'Fan Noise Level',
    outcome: 'O2',
    depth: 'support',
    needs: ['blade-count-vs-efficiency'],
  },

  // u1l4 — المراوح المحورية الثلاث وحساب الكفاءة
  {
    // دمج propeller-fan + tube-axial-fan + vane-axial-fan + guide-vanes:
    // الأنواع الثلاثة تُفرَّق بمدى الضغط والكفاءة، وريش التوجيه هي فارق الثالث.
    id: 'axial-fan-types',
    label: 'المراوح المحورية الثلاث وريش التوجيه',
    term: 'Axial Fan Types and Guide Vanes',
    outcome: 'O2',
    depth: 'support',
    needs: ['fan-flow-paths'],
  },
  {
    // دمج fan-efficiency-formula + peak-efficiency-range: المعادلة ومداها لكل نوع.
    id: 'fan-efficiency',
    label: 'كفاءة المروحة ومداها لكل نوع',
    term: 'Fan Efficiency and Peak Ranges',
    outcome: 'O2',
    depth: 'core',
    needs: ['static-pressure', 'axial-fan-types'],
  },

  // ═══════════════════════════════════════════════════════════════════
  // u2 — منحنيات الأداء: كيف تختار المروحة وتتحكم فيها
  // ═══════════════════════════════════════════════════════════════════

  // u2l1 — منحنى المروحة: من نقطة القفل إلى السريان الحر
  {
    id: 'pressure-flow-curve',
    label: 'منحنى ضغط المروحة مقابل التصريف',
    term: 'Fan Pressure–Flow Curve',
    outcome: 'O3',
    depth: 'core',
    needs: ['total-pressure'],
  },
  {
    // دُمج فيه peak-static-pressure: قمة الضغط وطرف المنحنى عند التصريف صفر شيء واحد يُقرأ.
    id: 'shut-off-point',
    label: 'نقطة القفل وقمة الضغط',
    term: 'Shut-off Point',
    outcome: 'O3',
    depth: 'support',
    needs: ['pressure-flow-curve'],
  },
  {
    // دُمج فيه stable-operating-range: المدى الآمن هو ما خارج منطقة عدم الاتزان.
    id: 'unstable-region',
    label: 'منطقة عدم الاتزان والمدى الآمن',
    term: 'Unstable Region and Stable Range',
    outcome: 'O3',
    depth: 'core',
    needs: ['pressure-flow-curve'],
  },
  {
    id: 'free-delivery-point',
    label: 'نقطة السريان الحر',
    term: 'Free Delivery Point',
    outcome: 'O3',
    depth: 'support',
    needs: ['pressure-flow-curve'],
  },

  // u2l2 — ثلاثة منحنيات في مخطط واحد: الضغط والقدرة والكفاءة
  {
    // دمج power-curve + efficiency-curve: يُقرآن من المخطط نفسه عند التصريف نفسه.
    id: 'fan-power-and-efficiency-curves',
    label: 'منحنيا القدرة والكفاءة',
    term: 'Power and Efficiency Curves',
    outcome: 'O3',
    depth: 'support',
    needs: ['pressure-flow-curve', 'fan-efficiency'],
  },
  {
    // دُمج فيه non-overloading-characteristic: «غير مُحمِّلة للمحرك» هي غياب الخطر نفسه.
    id: 'motor-overload-risk',
    label: 'خطر التحميل الزائد على المحرك',
    term: 'Motor Overload Risk',
    outcome: 'O3',
    depth: 'core',
    needs: ['fan-power-and-efficiency-curves', 'forward-curved-blade', 'backward-curved-blade'],
  },

  // u2l3 — منحنى المنظومة ونقطة التشغيل واختيار المروحة من الكتالوج
  {
    // دُمج فيه square-law-resistance: قانون المربع هو معادلة المنحنى نفسه.
    id: 'system-resistance-curve',
    label: 'منحنى مقاومة المنظومة',
    term: 'System Resistance Curve',
    outcome: 'O3',
    depth: 'core',
    needs: ['pressure-flow-curve'],
  },
  {
    id: 'resistance-shift',
    label: 'انزياح نقطة التشغيل بتغيّر المقاومة',
    term: 'Resistance Shift',
    outcome: 'O3',
    depth: 'core',
    needs: ['system-resistance-curve'],
  },
  {
    // دُمج فيه selection-criteria: أسس الاختيار تُقرأ من المخطط نفسه.
    id: 'catalogue-nomogram',
    label: 'نوموغرام الكتالوج وأسس اختيار المروحة',
    term: 'Catalogue Nomogram and Selection Criteria',
    outcome: 'O3',
    depth: 'core',
    needs: ['system-resistance-curve', 'fan-noise-level'],
  },

  // u2l4 — قوانين المراوح وطرق تغيير التصريف
  {
    // القوانين الثلاثة تبقى ثلاثة مفاهيم: الخطأ الشائع هو الخلط بين الأسس الثلاثة تحديدًا.
    id: 'affinity-law-flow',
    label: 'قانون المراوح: التصريف مع السرعة',
    term: 'Fan Law — Flow',
    outcome: 'O4',
    depth: 'core',
    needs: ['pressure-flow-curve'],
  },
  {
    id: 'affinity-law-pressure',
    label: 'قانون المراوح: الضغط مع مربع السرعة',
    term: 'Fan Law — Pressure',
    outcome: 'O4',
    depth: 'core',
    needs: ['affinity-law-flow'],
  },
  {
    id: 'affinity-law-power',
    label: 'قانون المراوح: القدرة مع مكعب السرعة',
    term: 'Fan Law — Power',
    outcome: 'O4',
    depth: 'core',
    needs: ['affinity-law-flow', 'fan-power-and-efficiency-curves'],
  },
  {
    id: 'sheave-ratio-equation',
    label: 'معادلة قطري الطارتين',
    term: 'Sheave Diameter Ratio',
    outcome: 'O4',
    depth: 'support',
    needs: ['fan-drive-systems', 'affinity-law-flow'],
  },
  {
    // دمج damper-throttling + speed-control-economy + blade-angle-control:
    // ثلاث طرق لسؤال واحد، والمقارنة بينها هي المهارة لا كل طريقة على حدة.
    id: 'flow-control-methods',
    label: 'طرق تغيير التصريف: الخنق والسرعة وزاوية الريشة',
    term: 'Flow Control Methods',
    outcome: 'O4',
    depth: 'core',
    needs: ['affinity-law-power', 'resistance-shift'],
  },

  // u2l5 — مروحتان أفضل من واحدة؟ التوالي والتوازي
  {
    // دُمج فيه نصف combined-curve: جمع الضغوط هو المنحنى المركّب للتوالي.
    id: 'fans-in-series',
    label: 'المراوح على التوالي',
    term: 'Fans in Series',
    outcome: 'O4',
    depth: 'support',
    needs: ['pressure-flow-curve', 'system-resistance-curve'],
  },
  {
    // دُمج فيه redundancy-on-failure وmixed-parallel-arrangement.
    id: 'fans-in-parallel',
    label: 'المراوح على التوازي وتعطّل إحداهما',
    term: 'Fans in Parallel',
    outcome: 'O4',
    depth: 'core',
    needs: ['pressure-flow-curve', 'system-resistance-curve'],
  },
  {
    id: 'parallel-pulsation-risk',
    label: 'خطر النبض على التوازي',
    term: 'Parallel Pulsation Risk',
    outcome: 'O4',
    depth: 'support',
    needs: ['fans-in-parallel', 'unstable-region'],
  },

  // ═══════════════════════════════════════════════════════════════════
  // u3 — الضواغط: رفع الضغط بالإزاحة أو بالطرد
  // ═══════════════════════════════════════════════════════════════════

  // u3l1 — لغة الضواغط: خمسة مصطلحات وشجرة تصنيف
  {
    // دمج suction-pressure + discharge-pressure: قراءتا مانومتر متلازمتان، ونسبتهما مفهوم آخر.
    id: 'suction-discharge-pressure',
    label: 'ضغطا السحب والطرد',
    term: 'Suction and Discharge Pressure',
    outcome: 'O5',
    depth: 'support',
    needs: ['static-pressure'],
  },
  {
    id: 'compressor-capacity',
    label: 'سعة الضاغط',
    term: 'Compressor Capacity',
    outcome: 'O5',
    depth: 'support',
    needs: ['suction-discharge-pressure'],
  },
  {
    // دمج positive-displacement + dynamic-compressor: المعيار واحد وفرعاه لا يُقاسان منفصلين.
    // brake-power غير مُعلَن هنا: مفهوم مفروض من مقرر المضخات.
    id: 'compressor-classification',
    label: 'تصنيف الضواغط: إزاحة موجبة وديناميكي',
    term: 'Compressor Classification',
    outcome: 'O5',
    depth: 'core',
    needs: ['compression-ratio', 'suction-discharge-pressure'],
  },

  // u3l2 — الضاغط الترددي: تشريحه وتغليفه وتزييته
  {
    // دُمج فيه piston-rings وcylinder-arrangement وبقية أجزاء المقطع.
    id: 'reciprocating-compressor',
    label: 'الضاغط الترددي وأجزاؤه',
    term: 'Reciprocating Compressor',
    outcome: 'O5',
    depth: 'core',
    needs: ['compressor-classification'],
  },
  {
    id: 'valve-plate',
    label: 'لوح الصمامات وعملهما بفرق الضغط',
    term: 'Valve Plate',
    outcome: 'O5',
    depth: 'core',
    needs: ['reciprocating-compressor', 'suction-discharge-pressure'],
  },
  {
    id: 'top-dead-centre',
    label: 'النقطة الميتة العليا',
    term: 'Top Dead Centre',
    outcome: 'O5',
    depth: 'support',
    needs: ['reciprocating-compressor'],
  },
  {
    id: 'clearance-volume',
    label: 'الحجم الميت',
    term: 'Clearance Volume',
    outcome: 'O6',
    depth: 'core',
    needs: ['reciprocating-compressor', 'top-dead-centre'],
  },
  {
    // دمج hermetic + semi-hermetic + open-compressor.
    id: 'compressor-enclosure',
    label: 'تغليف الضاغط: محكم وشبه مغلق ومفتوح',
    term: 'Compressor Enclosure',
    outcome: 'O5',
    depth: 'support',
    needs: ['reciprocating-compressor'],
  },
  {
    // دمج splash-lubrication + forced-lubrication + oil-specifications.
    id: 'compressor-lubrication',
    label: 'تزييت الضاغط ومواصفات زيته',
    term: 'Compressor Lubrication',
    outcome: 'O5',
    depth: 'support',
    needs: ['reciprocating-compressor'],
  },

  // u3l3 — الحجم الميت والكفاءة الحجمية ودورة الضغط
  {
    id: 'clearance-ratio',
    label: 'نسبة الخلوص',
    term: 'Clearance Ratio',
    outcome: 'O6',
    depth: 'support',
    needs: ['clearance-volume'],
  },
  {
    // دُمج فيه actual-volumetric-efficiency وpolytropic-index: الأس متغيّر داخل المعادلة نفسها،
    // وصيغة الكفاءة الحقيقية في الكتاب مغلوطة فيزيائيًا (ص140) فلا تُفرَد بمعرّف مستقل.
    id: 'volumetric-efficiency',
    label: 'الكفاءة الحجمية',
    term: 'Volumetric Efficiency',
    outcome: 'O6',
    depth: 'core',
    needs: ['clearance-ratio', 'compression-ratio'],
  },
  {
    id: 'pv-diagram-cycle',
    label: 'دورة الضاغط على مخطط الضغط والحجم',
    term: 'Pressure–Volume Diagram Cycle',
    outcome: 'O6',
    depth: 'core',
    needs: ['clearance-volume', 'top-dead-centre'],
  },
  {
    // دمج multistage-compression + intercooling: التبريد البيني علّة تعدد المراحل لا فكرة مستقلة.
    id: 'multistage-compression',
    label: 'الانضغاط متعدد المراحل والتبريد البيني',
    term: 'Multistage Compression and Intercooling',
    outcome: 'O6',
    depth: 'core',
    needs: ['pv-diagram-cycle', 'volumetric-efficiency'],
  },
  {
    id: 'compressor-displacement',
    label: 'الإزاحة الحجمية للضاغط',
    term: 'Compressor Displacement',
    outcome: 'O6',
    depth: 'support',
    needs: ['volumetric-efficiency'],
  },

  // u3l4 — ما بعد الترددي: الدوراني واللولبي والحلزوني والطارد المركزي
  {
    id: 'rotary-vane-compressor',
    label: 'الضاغط الرحوي ذو الريشة',
    term: 'Rotary Vane Compressor',
    outcome: 'O5',
    depth: 'support',
    needs: ['compressor-classification'],
  },
  {
    id: 'eccentric-rotor',
    label: 'الدوّار اللامركزي',
    term: 'Eccentric Rotor',
    outcome: 'O5',
    depth: 'core',
    needs: ['rotary-vane-compressor'],
  },
  {
    // دمج screw-compressor + scroll-compressor + oil-injection-sealing:
    // يُقاسان بسؤال تمييز واحد، وحقن الزيت خاصية إحكام داخل اللولبي.
    id: 'screw-and-scroll-compressors',
    label: 'الضاغطان اللولبي والحلزوني',
    term: 'Screw and Scroll Compressors',
    outcome: 'O5',
    depth: 'support',
    needs: ['compressor-classification'],
  },
  {
    // دُمج فيه labyrinth-seal + axial-thrust-balance: تفصيلان داخل الطارد المركزي متعدد المراحل.
    id: 'centrifugal-compressor',
    label: 'الضاغط الطارد المركزي وإحكامه واتزانه المحوري',
    term: 'Centrifugal Compressor',
    outcome: 'O5',
    depth: 'support',
    needs: ['compressor-classification', 'fan-flow-paths'],
  },

  // ═══════════════════════════════════════════════════════════════════
  // u4 — التوربينات: الآلة التي تعكس الاتجاه
  // ═══════════════════════════════════════════════════════════════════

  // u4l1 — التوربين يعكس الاتجاه: تصنيفان لا واحد
  {
    // core بعد إضافة محاكاة impulse-vs-reaction إلى u4l1: كان u4l1 الدرس الوحيد
    // في المقرر بلا محاكاة أصلًا، وهو مؤسِّس الوحدة الرابعة كلها.
    id: 'turbine-energy-reversal',
    label: 'التوربين ينتج القدرة لا يستهلكها',
    term: 'Turbine Energy Reversal',
    outcome: 'O7',
    depth: 'core',
    needs: ['compressor-classification'],
  },
  {
    // دمج fluid-type-classification + tangential/radial/axial-flow-turbine:
    // «تصنيفان لا واحد» — بالمائع وباتجاه الجريان.
    id: 'turbine-classification',
    label: 'تصنيف التوربينات: بالمائع وباتجاه الجريان',
    term: 'Turbine Classification',
    outcome: 'O7',
    depth: 'support',
    needs: ['turbine-energy-reversal', 'fan-flow-paths'],
  },
  {
    // دمج impulse-turbine + reaction-turbine: التمييز محورٌ واحد — أين ينخفض الضغط.
    // core: تُمرِّنه محاكاة impulse-vs-reaction بمقارنة هبوط الضغط في الفوهة مقابل الريش.
    id: 'impulse-vs-reaction',
    label: 'توربين الدفع مقابل توربين رد الفعل',
    term: 'Impulse vs Reaction Turbine',
    outcome: 'O7',
    depth: 'core',
    needs: ['turbine-energy-reversal'],
  },
  {
    id: 'rotor-stator-parts',
    label: 'العضو الدوّار والثابت وأنبوب التصريف',
    term: 'Rotor and Stator Parts',
    outcome: 'O7',
    depth: 'support',
    needs: ['impulse-vs-reaction'],
  },

  // u4l2 — بلتون وفرانسيس وكابلن: السمت يختار التوربين
  {
    // دُمج فيه bucket-count: عدد الأقداح خاصية العجلة ويتبع السرعة النوعية.
    id: 'pelton-wheel',
    label: 'عجلة بلتون',
    term: 'Pelton Wheel',
    outcome: 'O7',
    depth: 'core',
    needs: ['impulse-vs-reaction'],
  },
  {
    id: 'francis-turbine',
    label: 'توربين فرانسيس',
    term: 'Francis Turbine',
    outcome: 'O7',
    depth: 'support',
    needs: ['impulse-vs-reaction'],
  },
  {
    id: 'kaplan-turbine',
    label: 'توربين كابلن',
    term: 'Kaplan Turbine',
    outcome: 'O7',
    depth: 'support',
    needs: ['impulse-vs-reaction'],
  },
  {
    // دمج head-range-selection + specific-speed: جدول السمت والسرعة النوعية استدلال واحد.
    id: 'turbine-selection-by-specific-speed',
    label: 'اختيار التوربين بالسمت والسرعة النوعية',
    term: 'Turbine Selection by Head and Specific Speed',
    outcome: 'O7',
    depth: 'core',
    needs: ['pelton-wheel', 'francis-turbine', 'kaplan-turbine'],
  },
  {
    id: 'overall-turbine-efficiency',
    label: 'الكفاءة الكلية للتوربين',
    term: 'Overall Turbine Efficiency',
    outcome: 'O7',
    depth: 'support',
    needs: ['turbine-selection-by-specific-speed'],
  },

  // u4l3 — أداء التوربين وحاكم السرعة
  {
    // دمج turbine-performance-curve + speed-ratio-optimum: المنحنى هو الكفاءة مقابل نسبة السرعة.
    id: 'speed-ratio-and-efficiency-curve',
    label: 'نسبة السرعة المثلى ومنحنى كفاءة التوربين',
    term: 'Optimum Speed Ratio and Efficiency Curve',
    outcome: 'O7',
    depth: 'core',
    needs: ['pelton-wheel', 'overall-turbine-efficiency'],
  },
  {
    // دمج gate-opening + nozzle-flow-control: تحكّمان في التدفق عند مدخل العجلة.
    id: 'gate-and-nozzle-control',
    label: 'فتحة البوابة والفوهة والتحكم بالتدفق',
    term: 'Gate and Nozzle Control',
    outcome: 'O7',
    depth: 'support',
    needs: ['pelton-wheel', 'speed-ratio-and-efficiency-curve'],
  },
  {
    // دمج mechanical + hydraulic + oil-pressure + overspeed governor:
    // أربع تقنيات لوظيفة واحدة تُقاس بسؤال مقارنة واحد.
    id: 'speed-governor',
    label: 'حاكم السرعة وحاكم السرعة الزائدة',
    term: 'Speed Governor and Overspeed Trip',
    outcome: 'O7',
    depth: 'support',
    needs: ['gate-and-nozzle-control'],
  },

  // u4l4 — التوربين البخاري والغازي: من الوقود إلى العادم
  {
    // دُمج فيه combined-cycle: الدورة المركبة هي الجناح البخاري للتوربين الغازي.
    id: 'steam-turbine-staging',
    label: 'التوربين البخاري ومراحله والدورة المركبة',
    term: 'Steam Turbine Staging and Combined Cycle',
    outcome: 'O7',
    depth: 'aware',
    needs: ['impulse-vs-reaction'],
  },
  {
    // دُمج فيه axial-compressor-stages: الضاغط المحوري حلقة في مسار الطاقة نفسه.
    id: 'gas-turbine-layout',
    label: 'مسار الطاقة في التوربين الغازي',
    term: 'Gas Turbine Layout',
    outcome: 'O7',
    depth: 'core',
    needs: ['turbine-energy-reversal', 'compressor-classification'],
  },
  {
    // دمج combustion-liner + hot-gas-casing + blade-internal-cooling: القسم الساخن.
    id: 'hot-section-cooling',
    label: 'غرفة الاحتراق وتبريد ريش المرحلة الأولى',
    term: 'Combustion Liner and Blade Cooling',
    outcome: 'O7',
    depth: 'support',
    needs: ['gas-turbine-layout'],
  },
  {
    id: 'bleed-valve-surge',
    label: 'صمامات النزف ومنع الطفح',
    term: 'Bleed Valves and Surge Prevention',
    outcome: 'O7',
    depth: 'core',
    needs: ['gas-turbine-layout', 'centrifugal-compressor'],
  },
  {
    id: 'startup-sequence',
    label: 'تسلسل بدء التشغيل والإيقاف',
    term: 'Startup and Shutdown Sequence',
    outcome: 'O7',
    depth: 'core',
    needs: ['gas-turbine-layout', 'bleed-valve-surge'],
  },

  // u4l5 — صيانة الآلات الدوارة: الفك والفحص والاتزان الديناميكي
  {
    id: 'rotor-lifting',
    label: 'رفع الغطاء والمحور الدوّار',
    term: 'Rotor Lifting',
    outcome: 'O8',
    depth: 'support',
    needs: ['rotor-stator-parts'],
  },
  {
    id: 'blade-inspection',
    label: 'فحص الريش والحكم على صلاحيتها',
    term: 'Blade Inspection',
    outcome: 'O8',
    depth: 'support',
    needs: ['rotor-lifting'],
  },
  {
    // البيضوية والسلبة تبقيان مفهومين: الكتاب نفسه يرمز لهما بـ A وB بحدّين مختلفين
    // دون تمييز (عملي ص139)، والخلط بينهما هو الخطأ المقيس.
    id: 'shaft-ovality',
    label: 'بيضوية المحور',
    term: 'Shaft Ovality',
    outcome: 'O8',
    depth: 'core',
    needs: ['rotor-lifting'],
  },
  {
    id: 'shaft-taper',
    label: 'سلبة المحور',
    term: 'Shaft Taper',
    outcome: 'O8',
    depth: 'core',
    needs: ['rotor-lifting'],
  },
  {
    id: 'seal-clearance',
    label: 'خلوص موانع التسرب',
    term: 'Seal Clearance',
    outcome: 'O8',
    depth: 'support',
    needs: ['shaft-ovality'],
  },
  {
    // دمج bearing-puller + bearing-heater: عدّتان لإجراء واحد.
    id: 'bearing-replacement',
    label: 'استبدال المحمل بالسحّابة وسخّانة الرمان',
    term: 'Bearing Replacement',
    outcome: 'O8',
    depth: 'core',
    needs: ['rotor-lifting'],
  },
  {
    // دمج belt-tension + pulley-alignment: ضبطان متلازمان في الخطوة نفسها.
    id: 'belt-tension-and-alignment',
    label: 'شد السير واستقامة البكرات',
    term: 'Belt Tension and Pulley Alignment',
    outcome: 'O8',
    depth: 'support',
    needs: ['fan-drive-systems', 'bearing-replacement'],
  },
  {
    id: 'dynamic-balancing',
    label: 'الموازنة الديناميكية',
    term: 'Dynamic Balancing',
    outcome: 'O8',
    depth: 'core',
    needs: ['shaft-ovality', 'bearing-replacement'],
  },
];
