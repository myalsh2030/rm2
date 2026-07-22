// الوحدة الثانية — منحنيات الأداء: كيف تختار المروحة وتتحكم فيها
// ملف بيانات خالص (ES Module) بدون أي منطق.
// المصادر: نظري ص79-96 (th03/th04/th05) + عملي ص88-96 (lab19/lab20).
// وسوم concept منسوخة حرفيًا من data/concepts.js، ونصوص مهام المحاكيات من js/sims/registry.js.

export const UNIT2 = {
  id: 'u2',
  title: 'منحنيات الأداء: كيف تختار المروحة وتتحكم فيها',
  icon: 'trending-down',
  color: '#0ea5e9',
  tagline: 'المروحة تخبرك بكل شيء عن نفسها… إن عرفت كيف تقرأ منحناها',
  lessons: [

    // ============================================================
    // u2l1 — منحنى المروحة: من نقطة القفل إلى السريان الحر
    // ============================================================
    {
      id: 'u2l1',
      title: 'منحنى المروحة: من نقطة القفل إلى السريان الحر',
      minutes: 10,
      concepts: ['pressure-flow-curve', 'shut-off-point', 'unstable-region', 'free-delivery-point'],
      blocks: [
        {
          t: 'concept',
          title: 'ضع كفّك أمام مخرج المروحة',
          icon: '✋',
          html: 'شغّل مروحة مجرى في الورشة ثم سُدّ مخرجها بلوح كرتون. لن يخرج هواء… لكن المانومتر يقفز إلى أعلى قراءة رأيتها. ارفع اللوح تمامًا فيندفع الهواء بأقصى ما يستطيع، وتهبط قراءة الضغط قرب الصفر. بين هاتين الحالتين تعيش المروحة كل حياتها، وهذا الشريط بينهما اسمه <span class="term">منحنى ضغط المروحة مقابل التصريف <i>Fan Pressure–Flow Curve</i></span>.',
        },
        {
          t: 'concept',
          title: 'هل تتذكر؟ في المضخات فعلنا هذا تمامًا',
          icon: '🔁',
          html: 'منحنى المضخة كان يربط <b>السمت</b> بالتصريف، وكلما زاد التصريف قلّ السمت المتاح. هنا القصة نفسها بمائع آخر: نستبدل السمت بـ<b>الضغط</b> بالباسكال، ونستبدل الماء بالهواء. القاعدة الذهبية لم تتغيّر: <b>ما تكسبه في التصريف تدفعه من الضغط</b>. الجديد وحده هو أن منحنى المروحة قد يخفي في يساره حفرة خطيرة لم تكن في منحنى المضخة.',
        },
        {
          t: 'figure',
          caption: 'المنحنى العام للمروحة: أربع محطات ومنطقة يُمنع التشغيل فيها',
          svg: '<svg viewBox="0 0 440 300" xmlns="http://www.w3.org/2000/svg"><g stroke="var(--c-text2)" stroke-width="2" fill="none"><path d="M60 260 L60 30"/><path d="M60 260 L410 260"/></g><path d="M56 36 L60 26 L64 36 Z" fill="var(--c-text2)"/><path d="M404 256 L414 260 L404 264 Z" fill="var(--c-text2)"/><text x="30" y="140" fill="var(--c-text2)" font-size="13" transform="rotate(-90 30 140)" text-anchor="middle">الضغط الاستاتيكي</text><text x="235" y="288" fill="var(--c-text2)" font-size="13" text-anchor="middle">معدل سريان الهواء</text><ellipse cx="150" cy="103" rx="62" ry="30" fill="var(--c-amber)" opacity="0.16" transform="rotate(-14 150 103)"/><path d="M60 55 C90 92 110 112 128 116 C158 122 178 96 196 82 C250 66 320 150 388 250" fill="none" stroke="var(--c-simwater)" stroke-width="3"/><g fill="var(--c-water)"><circle cx="60" cy="55" r="5"/><circle cx="128" cy="116" r="5"/><circle cx="196" cy="82" r="5"/><circle cx="388" cy="250" r="5"/></g><text x="70" y="48" fill="var(--c-text)" font-size="15" font-weight="bold">A</text><text x="132" y="136" fill="var(--c-text)" font-size="15" font-weight="bold">B</text><text x="199" y="72" fill="var(--c-text)" font-size="15" font-weight="bold">C</text><text x="372" y="243" fill="var(--c-text)" font-size="15" font-weight="bold">D</text><text x="150" y="66" fill="var(--c-amber)" font-size="12" text-anchor="middle">منطقة عدم الاتزان</text><path d="M210 96 L370 96" stroke="var(--c-ok)" stroke-width="2" stroke-dasharray="7 5"/><text x="292" y="88" fill="var(--c-ok)" font-size="12" text-anchor="middle">المدى الآمن للتشغيل</text><text x="96" y="278" fill="var(--c-text2)" font-size="11" text-anchor="middle">تصريف صفر</text><text x="380" y="278" fill="var(--c-text2)" font-size="11" text-anchor="middle">أقصى تصريف</text></svg>',
        },
        {
          t: 'concept',
          title: 'المحطات الأربع بالترتيب',
          icon: '📍',
          html: '<b>A — <span class="term">نقطة القفل <i>Shut-off Point</i></span>:</b> التصريف صفر والضغط أعلى ما تعطيه المروحة، لأن الطاقة كلها تحوّلت ضغطًا ولم يذهب منها شيء لتحريك هواء.<br><b>B إلى C — <span class="term">منطقة عدم الاتزان <i>Unstable Region</i></span>:</b> السريان فيها متقطّع مضطرب.<br><b>C:</b> قمة المنحنى بعد الاضطراب، ومنها يبدأ <b>المدى الآمن</b>.<br><b>D — <span class="term">نقطة السريان الحر <i>Free Delivery Point</i></span>:</b> لا مقاومة تقريبًا، فالتصريف أقصاه والضغط يقارب الصفر.',
        },
        {
          t: 'order',
          title: 'رتّب المحطات كما تمرّ عليها وأنت تفتح الخانق تدريجيًا',
          items: [
            'نقطة القفل: المخرج مسدود والتصريف صفر',
            'بداية منطقة عدم الاتزان: أول ضوضاء واهتزاز',
            'قمة المنحنى: بداية المدى الآمن للتشغيل',
            'نقطة السريان الحر: المخرج مفتوح تمامًا',
          ],
        },
        {
          t: 'concept',
          title: 'لماذا تُمنع منطقة عدم الاتزان؟',
          icon: '⚠️',
          html: 'في تلك المنطقة ينفصل الهواء عن سطح الريشة ويعود إليها بالتناوب عشرات المرات في الثانية. النتيجة: هدير متقطّع، واهتزاز يهزّ المجرى كله، وحمل متبدّل على المحامل والسيور. المروحة لا تتعطّل في دقيقة — بل تُستهلك محاملها في أسابيع. لهذا يُختار مدى التشغيل دائمًا <b>يمين</b> القمة، على الجزء الهابط من المنحنى.',
        },
        {
          t: 'flip',
          title: 'اقلب البطاقة: ما هذه النقطة؟',
          cards: [
            { front: 'التصريف صفر والضغط أعلى ما يكون', back: 'نقطة القفل (A). تُستعمل مرجعًا لقياس أقصى ضغط تعطيه المروحة، ولا تُشغَّل المروحة عندها إلا لحظات.' },
            { front: 'ضوضاء واهتزاز وسريان متقطّع', back: 'منطقة عدم الاتزان (B إلى C). ممنوع اختيار نقطة تشغيل داخلها مهما بدت الأرقام مناسبة.' },
            { front: 'أقصى تصريف وضغط يقارب الصفر', back: 'نقطة السريان الحر (D). المروحة تدفع الهواء في الجو الطلق بلا مجرى ولا فلتر يقاومها.' },
            { front: 'الجزء الهابط بعد القمة', back: 'المدى الآمن للتشغيل. هنا يقع أعلى كفاءة، وأي تغيّر في الشبكة ينقل نقطة التشغيل بهدوء لا بقفزة.' },
          ],
        },
        {
          t: 'tip',
          html: '<b>من الورشة:</b> إن سمعت مروحة مركّبة حديثًا تُصدر «هديرًا يتنفّس» يعلو ويخفت كل ثانية أو ثانيتين، فلا تبدأ بشدّ البراغي. افتح الخانق قليلًا أولًا: غالبًا نقطة تشغيلها وقعت داخل منطقة عدم الاتزان لأن الشبكة أضيق مما صُمّم لها.',
        },
        {
          t: 'sim',
          sim: 'fan-curve-explorer',
          title: 'سائق على منحنى المروحة',
          desc: 'حرّك نقطة التشغيل على المنحنى… وستشعر بالمروحة تشتكي قبل أن ترى الرقم',
          missions: [
            { id: 'shutoff', text: 'ضع نقطة التشغيل عند تصريف صفر وسجّل الضغط (نقطة القفل)' },
            { id: 'unstable', text: 'ادخل منطقة عدم الاتزان حتى يتجاوز مؤشر الاهتزاز <span class="ltr">70</span> وحدة، ثم اخرج منها إلى منطقة يقلّ فيها عن <span class="ltr">15</span>' },
            { id: 'freedel', text: 'حدّد نقطة السريان الحر بدقة: ضغط لا يتجاوز <span class="ltr">2%</span> من ضغط القفل' },
          ],
        },
        { t: 'quiz', ref: 'u2l1check' },
      ],
    },

    // ============================================================
    // u2l2 — ثلاثة منحنيات في مخطط واحد
    // ============================================================
    {
      id: 'u2l2',
      title: 'ثلاثة منحنيات في مخطط واحد: الضغط والقدرة والكفاءة',
      minutes: 10,
      concepts: ['fan-power-and-efficiency-curves', 'motor-overload-risk'],
      blocks: [
        {
          t: 'concept',
          title: 'المصنّع لا يعطيك منحنى واحدًا',
          icon: '📊',
          html: 'افتح أي كتالوج مروحة وستجد ثلاثة منحنيات مرسومة فوق بعضها على المحور الأفقي نفسه: <b>الضغط</b> و<b>القدرة</b> و<b>الكفاءة</b>، وكلها مقابل التصريف. المحور الأفقي واحد لأن السؤال واحد: «عند هذا التصريف بالذات — كم الضغط؟ وكم تسحب من الكهرباء؟ وكم يضيع منها هباءً؟».',
        },
        {
          t: 'figure',
          caption: 'منحنيات أداء مروحة طرد مركزي ذات ريش منحنية للخلف — والمدى العادي للتشغيل',
          svg: '<svg viewBox="0 0 440 300" xmlns="http://www.w3.org/2000/svg"><g stroke="var(--c-text2)" stroke-width="2" fill="none"><path d="M60 255 L60 30"/><path d="M60 255 L410 255"/></g><g stroke="var(--c-border2)" stroke-width="1" opacity="0.5"><path d="M130 255 L130 40"/><path d="M200 255 L200 40"/><path d="M270 255 L270 40"/><path d="M340 255 L340 40"/></g><text x="60" y="272" fill="var(--c-text2)" font-size="11" text-anchor="middle">0</text><text x="200" y="272" fill="var(--c-text2)" font-size="11" text-anchor="middle">50</text><text x="340" y="272" fill="var(--c-text2)" font-size="11" text-anchor="middle">100</text><text x="235" y="291" fill="var(--c-text2)" font-size="12" text-anchor="middle">النسبة المئوية لمعدل التدفق</text><path d="M60 78 C100 66 140 62 180 66 C230 74 280 130 340 250" fill="none" stroke="var(--c-simwater)" stroke-width="3"/><path d="M60 250 C110 232 160 190 210 152 C260 120 300 112 340 122" fill="none" stroke="var(--c-bad)" stroke-width="3"/><path d="M60 252 C110 210 150 150 200 118 C250 100 290 150 340 244" fill="none" stroke="var(--c-ok)" stroke-width="3"/><text x="112" y="56" fill="var(--c-simwater)" font-size="12">الضغط</text><text x="300" y="108" fill="var(--c-bad)" font-size="12">القدرة</text><text x="196" y="108" fill="var(--c-ok)" font-size="12">الكفاءة</text><path d="M155 205 L305 205" stroke="var(--c-amber)" stroke-width="2"/><path d="M155 198 L155 212" stroke="var(--c-amber)" stroke-width="2"/><path d="M305 198 L305 212" stroke="var(--c-amber)" stroke-width="2"/><text x="230" y="226" fill="var(--c-amber)" font-size="12" text-anchor="middle">المدى العادي للتشغيل</text></svg>',
        },
        {
          t: 'concept',
          title: 'كيف تقرأ المخطط في ثلاث خطوات',
          icon: '👁️',
          html: '<b>١)</b> عيّن التصريف المطلوب على المحور الأفقي وارسم منه خطًا رأسيًا لأعلى.<br><b>٢)</b> عند كل نقطة يقطع فيها هذا الخط منحنى، اقرأ القيمة أفقيًا على المحور المقابل: الضغط من محور، والقدرة والكفاءة من المحور الآخر.<br><b>٣)</b> تأكّد أن التصريف الذي اخترته يقع داخل <b>المدى العادي للتشغيل</b> المؤشَّر بالسهم المزدوج. خارج هذا المدى تكون الكفاءة قد هبطت، وتكون قد اشتريت مروحة لتشغّلها في أسوأ مكان على منحناها.',
        },
        {
          t: 'formula',
          name: 'كفاءة المروحة (استدعاء من الوحدة السابقة)',
          expr: 'η = (Δps × Q) ÷ P',
          terms: [
            { sym: 'η', ar: 'كفاءة المروحة (بلا وحدة)', unit: '—' },
            { sym: 'Δps', ar: 'الضغط الاستاتيكي', unit: 'Pa' },
            { sym: 'Q', ar: 'معدل السريان', unit: 'm³/s' },
            { sym: 'P', ar: 'القدرة على المحور', unit: 'W' },
          ],
          note: 'انتبه للوحدات: إن كان التصريف بالمتر المكعب في <b>الساعة</b> فاقسمه على <span class="ltr">3600</span> قبل التعويض، وإلا خرجت الكفاءة أكبر من الواحد بمقدار هائل.',
        },
        {
          t: 'example',
          title: 'مثال محلول: كفاءة مروحة من قراءات لوحة التشغيل',
          given: [
            'التصريف <span class="ltr">Q = 15 m³/s</span>',
            'الضغط الاستاتيكي <span class="ltr">Δps = 2.2 kPa = 2200 Pa</span>',
            'القدرة على المحور <span class="ltr">P = 44 kW = 44000 W</span>',
          ],
          steps: [
            'وحّد الوحدات: الضغط بالباسكال والقدرة بالواط.',
            'عوّض: <span class="ltr">η = (2200 × 15) ÷ 44000</span>',
            'الناتج: <span class="ltr">η = 33000 ÷ 44000 = 0.75</span>',
          ],
          answer: 'الكفاءة <span class="ltr">0.75</span> أي <span class="ltr">75%</span> — قراءة ممتازة تدل على أن نقطة التشغيل واقعة قرب قمة منحنى الكفاءة.',
        },
        {
          t: 'concept',
          title: 'الفخ الذي يحرق المحركات',
          icon: '🔥',
          html: 'منحنى القدرة لا يتصرّف بالطريقة نفسها في كل المراوح. في الريش <b>المنحنية للأمام</b> يظل منحنى القدرة صاعدًا كلما زاد التصريف ولا يبلغ قمة، فإن فتحتَ الشبكة أكثر مما صُمّم لها ارتفعت القدرة المسحوبة حتى تتجاوز طاقة المحرك — وهذا هو <span class="term">خطر التحميل الزائد <i>Motor Overload Risk</i></span>. أما الريش <b>المنحنية للخلف</b> فمنحنى قدرتها له قمة منبسطة ثم يستقر، فيمكن اختيار محرك يغطي مدى التصريف كله من صفر إلى الأقصى بأمان — ولهذا تُسمّى «غير مُحمِّلة للمحرك».',
        },
        {
          t: 'figure',
          caption: 'منحنى القدرة: الأمامية تصعد بلا توقّف، والخلفية تبلغ قمة ثم تستقر',
          svg: '<svg viewBox="0 0 440 280" xmlns="http://www.w3.org/2000/svg"><g stroke="var(--c-text2)" stroke-width="2" fill="none"><path d="M60 235 L60 25"/><path d="M60 235 L410 235"/></g><text x="30" y="130" fill="var(--c-text2)" font-size="12" transform="rotate(-90 30 130)" text-anchor="middle">القدرة على المحور</text><text x="235" y="266" fill="var(--c-text2)" font-size="12" text-anchor="middle">معدل السريان</text><path d="M60 90 L400 90" stroke="var(--c-amber)" stroke-width="2" stroke-dasharray="8 5"/><text x="300" y="82" fill="var(--c-amber)" font-size="12">طاقة المحرك المسموحة</text><path d="M62 228 C140 214 220 170 300 108 C330 84 360 62 396 40" fill="none" stroke="var(--c-bad)" stroke-width="3"/><path d="M62 228 C120 190 170 156 230 142 C290 132 340 138 396 146" fill="none" stroke="var(--c-ok)" stroke-width="3"/><text x="330" y="60" fill="var(--c-bad)" font-size="12">منحنية للأمام</text><text x="300" y="168" fill="var(--c-ok)" font-size="12">منحنية للخلف</text><circle cx="322" cy="90" r="6" fill="none" stroke="var(--c-bad)" stroke-width="2"/><text x="322" y="115" fill="var(--c-bad)" font-size="11" text-anchor="middle">هنا يقطع القاطع</text></svg>',
        },
        {
          t: 'match',
          title: 'وصّل كل نوع ريشة بسلوك محركها',
          pairs: [
            { a: 'ريش منحنية للأمام', b: 'قدرتها تصعد باستمرار فتُحمّل المحرك' },
            { a: 'ريش منحنية للخلف', b: 'قمة قدرة منبسطة فلا تُحمّل المحرك' },
            { a: 'ريش مستقيمة شعاعية', b: 'قدرتها تزيد تناسبيًا مع التصريف' },
          ],
        },
        {
          t: 'tip',
          html: '<b>من الورشة:</b> قبل أن تفتح خانقًا أو تزيل مقاومة من شبكة فيها مروحة أمامية الريش، ضع <span class="term">كماشة قياس التيار <i>Clamp Meter</i></span> على أحد أطوار المحرك وراقب القراءة وأنت تفتح. إن اقترب التيار من التيار المدوَّن على لوحة المحرك فتوقّف فورًا — الشبكة الأنظف قد تحرق محركًا سليمًا.',
        },
        { t: 'quiz', ref: 'u2l2check' },
      ],
    },

    // ============================================================
    // u2l3 — منحنى المنظومة ونقطة التشغيل والكتالوج
    // ============================================================
    {
      id: 'u2l3',
      title: 'منحنى المنظومة ونقطة التشغيل واختيار المروحة من الكتالوج',
      minutes: 10,
      concepts: ['system-resistance-curve', 'resistance-shift', 'catalogue-nomogram'],
      blocks: [
        {
          t: 'concept',
          title: 'المروحة لا تختار نقطة تشغيلها وحدها',
          icon: '🤝',
          html: 'منحنى المروحة يقول: «هذا ما أستطيع». والشبكة — مجاري وأكواع وفلاتر وشبكات توزيع — تقول: «وهذا ما أطلبه». نقطة التشغيل الفعلية هي النقطة الوحيدة التي يتفق عندها الطرفان، أي <b>تقاطع المنحنيين</b>. لا مروحة تعمل عند نقطة تختارها أنت من الكتالوج، بل عند النقطة التي تفرضها عليها شبكتك.',
        },
        {
          t: 'concept',
          title: '<span class="term">منحنى مقاومة المنظومة <i>System Resistance Curve</i></span> وقانون المربع',
          icon: '📐',
          html: 'فقد الضغط في أي شبكة هواء لا يزيد تناسبيًا مع التصريف، بل مع <b>مربّعه</b>. ضاعِف التصريف فيصير الفقد أربعة أمثاله، وثلّثه فيصير تسعة أمثاله. لهذا يخرج منحنى المنظومة من نقطة الأصل صاعدًا بانحناء يشتد كلما اتجهنا يمينًا — وهو نفس شكل منحنى مقاومة الشبكة الذي رأيته في المضخات.',
        },
        {
          t: 'formula',
          name: 'مقاومة الشبكة',
          expr: 'ΔHt = Z × qv²',
          terms: [
            { sym: 'ΔHt', ar: 'فقد الضغط الكلي في الشبكة', unit: 'Pa' },
            { sym: 'Z', ar: 'معامل الشبكة (ثابت مقاومتها)', unit: '—' },
            { sym: 'qv', ar: 'التصريف الحجمي', unit: 'm³/h' },
          ],
          note: 'المعامل <span class="ltr">Z</span> يمثل الشبكة نفسها: كل كوع يضاف وكل فلتر يتّسخ يرفع قيمته، فيصير المنحنى أشدّ انحدارًا.',
        },
        {
          t: 'figure',
          caption: 'نقطة التشغيل A، وانزياحها إلى B عند زيادة المقاومة وإلى C عند نقصانها',
          svg: '<svg viewBox="0 0 440 300" xmlns="http://www.w3.org/2000/svg"><g stroke="var(--c-text2)" stroke-width="2" fill="none"><path d="M60 255 L60 28"/><path d="M60 255 L410 255"/></g><text x="30" y="140" fill="var(--c-text2)" font-size="12" transform="rotate(-90 30 140)" text-anchor="middle">الضغط</text><text x="235" y="286" fill="var(--c-text2)" font-size="12" text-anchor="middle">معدل سريان الهواء</text><path d="M62 60 C120 54 180 66 240 96 C300 132 350 190 396 250" fill="none" stroke="var(--c-simwater)" stroke-width="3"/><text x="330" y="196" fill="var(--c-simwater)" font-size="12">منحنى المروحة</text><path d="M60 255 Q118 210 152 82" fill="none" stroke="var(--c-bad)" stroke-width="2.5"/><path d="M60 255 Q170 205 232 92" fill="none" stroke="var(--c-amber)" stroke-width="2.5"/><path d="M60 255 Q230 210 330 148" fill="none" stroke="var(--c-ok)" stroke-width="2.5"/><g fill="var(--c-text)"><circle cx="150" cy="66" r="5"/><circle cx="228" cy="90" r="5"/><circle cx="318" cy="156" r="5"/></g><text x="140" y="52" fill="var(--c-bad)" font-size="14" font-weight="bold">B</text><text x="234" y="78" fill="var(--c-amber)" font-size="14" font-weight="bold">A</text><text x="324" y="146" fill="var(--c-ok)" font-size="14" font-weight="bold">C</text><text x="150" y="288" fill="var(--c-bad)" font-size="11" text-anchor="middle">مقاومة أعلى</text><text x="330" y="288" fill="var(--c-ok)" font-size="11" text-anchor="middle">مقاومة أقل</text></svg>',
        },
        {
          t: 'concept',
          title: 'الفلتر المتّسخ: العكس هو الصحيح',
          icon: '🧹',
          html: 'كثير من الفنيين يظن أن الفلتر المتّسخ «يخفض الضغط». الحقيقة عكسها تمامًا: الاتساخ يرفع مقاومة الشبكة فيصير منحنى المنظومة أشدّ انحدارًا، فتنزلق نقطة التشغيل على منحنى المروحة إلى اليسار ← <b>التصريف يقل والضغط يرتفع</b>. لهذا يشكو المستخدم من ضعف الهواء بينما مانومتر المروحة يقرأ رقمًا أعلى من المعتاد. وهذه القراءة المرتفعة نفسها هي دليلك على وجوب تنظيف الفلتر.',
        },
        {
          t: 'example',
          title: 'مثال محلول: خفض تصريف شبكة قائمة',
          given: [
            'شبكة تنقل <span class="ltr">4000 m³/h</span> عند فرق ضغط <span class="ltr">350 Pa</span> وسرعة مروحة <span class="ltr">1300 rpm</span>',
            'المطلوب خفض التصريف إلى <span class="ltr">3000 m³/h</span>',
          ],
          steps: [
            'الحل الأول — خفض السرعة: التصريف يتناسب مع السرعة، فالسرعة الجديدة <span class="ltr">1300 × (3000 ÷ 4000) = 975 rpm</span>. وعلى منحنى الشبكة نفسها يهبط الضغط إلى <span class="ltr">350 × (0.75)² = 197 Pa</span>.',
            'الحل الثاني — الخنق مع بقاء السرعة <span class="ltr">1300 rpm</span>: نغلق الخانق جزئيًا فيرتفع منحنى المنظومة، وتنزلق نقطة التشغيل يسارًا على منحنى المروحة إلى <span class="ltr">3000 m³/h</span> عند ضغط <span class="ltr">400 Pa</span>.',
          ],
          answer: 'التصريف واحد والنتيجة مختلفة تمامًا: بالخنق ارتفع الضغط من <span class="ltr">350</span> إلى <span class="ltr">400 Pa</span> وبقيت القدرة عالية، وبخفض السرعة هبط الضغط إلى <span class="ltr">197 Pa</span> وهبطت معه القدرة هبوطًا كبيرًا.',
        },
        {
          t: 'concept',
          title: '<span class="term">نوموغرام الكتالوج <i>Catalogue Nomogram</i></span>: خريطة المروحة كلها في لوحة',
          icon: '🗺️',
          html: 'المصنّع لا يطبع لك منحنى لكل سرعة على حدة، بل يرصّها كلها في لوحة واحدة: منحنيات سرعة بالأحمر، ومنحنيات قدرة المحرك بالأسود، ومنحنيات مستوى الضوضاء بالمتقطّع. تدخل من محور التصريف أسفل ومن محور الضغط جانبًا، وعند نقطة التقائهما تقرأ كل ما يهمّك: السرعة اللازمة والقدرة والكفاءة والضوضاء.',
        },
        {
          t: 'example',
          title: 'مثال محلول: قراءة نقطة تشغيل من نوموغرام مصنّع',
          given: [
            'التصريف المطلوب <span class="ltr">8000 m³/h</span>',
            'فقد ضغط الشبكة <span class="ltr">955 Pa</span>، والضغط الديناميكي عند المخرج <span class="ltr">45 Pa</span>',
          ],
          steps: [
            'الضغط الكلي الواجب على المروحة توفيره: <span class="ltr">955 + 45 = 1000 Pa</span>.',
            'ادخل النوموغرام من <span class="ltr">8000 m³/h</span> أفقيًا ومن <span class="ltr">1000 Pa</span> رأسيًا، وعلّم نقطة التقائهما.',
            'اقرأ عند النقطة: منحنى السرعة يمرّ عند <span class="ltr">1950 rpm</span>، ومنحنى القدرة عند <span class="ltr">2.8 kW</span>، ومنحنى الكفاءة عند <span class="ltr">81%</span>.',
          ],
          answer: 'اختر مروحة تُدار عند <span class="ltr">1950 rpm</span> بمحرك لا يقل عن <span class="ltr">2.8 kW</span> — والكفاءة <span class="ltr">81%</span> تؤكد أن النقطة واقعة في المدى الجيد لا على أطرافه.',
        },
        {
          t: 'match',
          title: 'وصّل كل أساس من أسس الاختيار بالسؤال الذي يجيب عنه',
          pairs: [
            { a: 'المقاومة الكلية للشبكة', b: 'كم ضغطًا يجب أن تعطي المروحة؟' },
            { a: 'مستوى الضوضاء المسموح', b: 'هل تصلح لمكتب أم لورشة فقط؟' },
            { a: 'احتياجات الصيانة والسعر', b: 'كم تكلّف على مدى عمر تشغيلها؟' },
            { a: 'درجة حرارة الهواء المنقول', b: 'هل تتحمّل المواد والمحامل الحرارة؟' },
          ],
        },
        {
          t: 'tip',
          html: '<b>من الورشة:</b> سجّل قراءة مانومتر الشبكة يوم التشغيل الأول واكتبها على ملصق داخل باب لوحة المروحة. هذه القراءة هي «بصمة الشبكة نظيفة»، وأي ارتفاع عنها لاحقًا يعني اتساخًا أو انسدادًا — دون حاجة إلى فك شيء.',
        },
        {
          t: 'sim',
          sim: 'system-curve',
          title: 'الفلتر المتّسخ يزيح نقطة التشغيل',
          desc: 'اتساخ الفلتر يرفع مقاومة الشبكة — فأين تذهب نقطة التشغيل؟',
          missions: [
            { id: 'dirty3000', text: 'ابدأ من <span class="ltr">(4000 m³/h ، 350 Pa)</span> وارفع اتساخ الفلتر حتى يهبط التصريف إلى <span class="ltr">3000 m³/h</span>، وسجّل الضغط الجديد (<span class="ltr">400 Pa ± 15</span>)' },
            { id: 'restore', text: 'أعد التصريف إلى <span class="ltr">4000 m³/h</span> — والفلتر ما زال متّسخًا — برفع سرعة المروحة فقط، وسجّل السرعة اللازمة' },
            { id: 'catalogue', text: 'من الكتالوج: اقرأ السرعة والقدرة والكفاءة عند <span class="ltr">8000 m³/h</span> و<span class="ltr">1000 Pa</span> (المتوقع <span class="ltr">1950 rpm</span> و<span class="ltr">2.8 kW</span> و<span class="ltr">81%</span>)' },
          ],
        },
        { t: 'quiz', ref: 'u2l3check' },
      ],
    },

    // ============================================================
    // u2l4 — قوانين المراوح وطرق تغيير التصريف
    // ============================================================
    {
      id: 'u2l4',
      title: 'قوانين المراوح وطرق تغيير التصريف',
      minutes: 10,
      concepts: ['affinity-law-flow', 'affinity-law-pressure', 'affinity-law-power', 'sheave-ratio-equation', 'flow-control-methods'],
      blocks: [
        {
          t: 'concept',
          title: 'هل تتذكر قوانين التآلف في المضخات؟',
          icon: '🧮',
          html: 'التصريف مع السرعة، والسمت مع مربّعها، والقدرة مع مكعّبها. القوانين نفسها بحرفها تعمل هنا وتُسمّى <span class="term">قوانين المراوح <i>Fan Laws</i></span>، مع استبدال السمت بالضغط. لكن أثرها العملي في المراوح أعنف: مروحة تهوية تعمل <span class="ltr">8000</span> ساعة في السنة، وخفض سرعتها <span class="ltr">10%</span> وحده يقتطع أكثر من رُبع فاتورتها.',
        },
        {
          t: 'formula',
          name: 'قوانين المراوح الثلاثة',
          expr: 'Q₂ = Q₁ × (N₂/N₁)   ·   Δps₂ = Δps₁ × (N₂/N₁)²   ·   P₂ = P₁ × (N₂/N₁)³',
          terms: [
            { sym: 'N₁ , N₂', ar: 'السرعة قبل التغيير وبعده', unit: 'rpm' },
            { sym: 'Q₁ , Q₂', ar: 'التصريف قبل التغيير وبعده', unit: 'm³/s' },
            { sym: 'Δps₁ , Δps₂', ar: 'الضغط الاستاتيكي قبل وبعد', unit: 'Pa' },
            { sym: 'P₁ , P₂', ar: 'القدرة قبل التغيير وبعده', unit: 'W' },
          ],
          note: 'الشرط: القطر نفسه والمروحة نفسها وكثافة الهواء ثابتة. غيّر المروحة أو المائع فالقوانين لا تنطبق.',
        },
        {
          t: 'figure',
          caption: 'أثر رفع السرعة <span class="ltr">10%</span>: التصريف يزيد <span class="ltr">10%</span> والضغط <span class="ltr">21%</span> والقدرة <span class="ltr">33%</span>',
          svg: '<svg viewBox="0 0 440 270" xmlns="http://www.w3.org/2000/svg"><path d="M60 220 L410 220" stroke="var(--c-text2)" stroke-width="2"/><path d="M60 220 L60 30" stroke="var(--c-text2)" stroke-width="2"/><rect x="100" y="166" width="70" height="54" rx="4" fill="var(--c-simwater)" opacity="0.85"/><rect x="200" y="106" width="70" height="114" rx="4" fill="var(--c-amber)" opacity="0.85"/><rect x="300" y="52" width="70" height="168" rx="4" fill="var(--c-bad)" opacity="0.85"/><text x="135" y="158" fill="var(--c-text)" font-size="14" text-anchor="middle" font-weight="bold">+10%</text><text x="235" y="98" fill="var(--c-text)" font-size="14" text-anchor="middle" font-weight="bold">+21%</text><text x="335" y="44" fill="var(--c-text)" font-size="14" text-anchor="middle" font-weight="bold">+33%</text><text x="135" y="240" fill="var(--c-text2)" font-size="13" text-anchor="middle">التصريف</text><text x="235" y="240" fill="var(--c-text2)" font-size="13" text-anchor="middle">الضغط</text><text x="335" y="240" fill="var(--c-text2)" font-size="13" text-anchor="middle">القدرة</text><text x="235" y="262" fill="var(--c-text2)" font-size="12" text-anchor="middle">عند رفع السرعة بمقدار عُشرها فقط</text></svg>',
        },
        {
          t: 'example',
          title: 'مثال محلول (١): سرعة جديدة لتصريف مطلوب',
          given: [
            'السرعة الحالية <span class="ltr">N₁ = 900 rpm</span> والتصريف <span class="ltr">Q₁ = 40 m³/s</span>',
            'الضغط الحالي <span class="ltr">Δps₁ = 400 mm W.G.</span>',
            'المطلوب رفع التصريف إلى <span class="ltr">Q₂ = 60 m³/s</span>',
          ],
          steps: [
            'السرعة: <span class="ltr">N₂ = (60 ÷ 40) × 900 = 1350 rpm</span>',
            'الضغط: <span class="ltr">Δps₂ = (1350 ÷ 900)² × 400 = (1.5)² × 400</span>',
            'الناتج: <span class="ltr">Δps₂ = 2.25 × 400 = 900 mm W.G.</span>',
          ],
          answer: 'زيادة التصريف بمقدار النصف كلّفتنا أكثر من ضعف الضغط — وستكلّف القدرة <span class="ltr">(1.5)³</span> أي أكثر من ثلاثة أمثالها. الترقية ليست مجانية.',
        },
        {
          t: 'example',
          title: 'مثال محلول (٢): من ضغط جديد إلى تصريف جديد',
          given: [
            'عند <span class="ltr">N₁ = 700 rpm</span> كان هبوط الضغط <span class="ltr">200 mm W.G.</span> والتصريف <span class="ltr">184 m³/min</span>',
            'تغيّرت السرعة حتى صار هبوط الضغط <span class="ltr">140 mm W.G.</span>',
          ],
          steps: [
            'من قانون الضغط: <span class="ltr">N₂ = 700 × √(140 ÷ 200)</span>',
            'الجذر: <span class="ltr">√0.7 = 0.8367</span> ← <span class="ltr">N₂ = 585.7 rpm</span>',
            'من قانون التصريف: <span class="ltr">Q₂ = (585.7 ÷ 700) × 184</span>',
          ],
          answer: 'التصريف الجديد <span class="ltr">Q₂ = 153.9 m³/min</span>. لاحظ أن الضغط هبط <span class="ltr">30%</span> بينما التصريف لم يهبط إلا <span class="ltr">16%</span> — لأن الضغط يتبع مربّع السرعة والتصريف يتبعها مباشرة.',
        },
        {
          t: 'formula',
          name: 'معادلة قطري الطارتين (نقل الحركة بالسيور)',
          expr: 'N(المروحة) = N(المحرك) × D(طارة المحرك) ÷ D(طارة المروحة)',
          terms: [
            { sym: 'N(المحرك)', ar: 'سرعة دوران المحرك', unit: 'rpm' },
            { sym: 'N(المروحة)', ar: 'سرعة دوران المروحة الناتجة', unit: 'rpm' },
            { sym: 'D(طارة المحرك)', ar: 'قطر الطارة على عمود المحرك', unit: 'mm' },
            { sym: 'D(طارة المروحة)', ar: 'قطر الطارة على عمود المروحة', unit: 'mm' },
          ],
          note: 'مثال: محرك <span class="ltr">1165 rpm</span> بطارة <span class="ltr">175 mm</span> وطارة مروحة <span class="ltr">250 mm</span> ← سرعة المروحة <span class="ltr">1165 × 175 ÷ 250 = 815 rpm</span>. تبديل طارة بأخرى أرخص وسيلة لضبط التصريف نهائيًا.',
        },
        {
          t: 'concept',
          title: 'ثلاث طرق لخفض التصريف — وواحدة فقط اقتصادية',
          icon: '💡',
          html: '<b>١) الخنق:</b> تغلق الخانق جزئيًا فيرتفع منحنى المنظومة وتنزلق نقطة التشغيل يسارًا. التصريف يقل والضغط <b>يرتفع</b>، والقدرة تكاد لا تنخفض — أنت تدفع كهرباء لتصنع ضغطًا ثم تُتلفه في الخانق.<br><b>٢) خفض السرعة:</b> المنحنى كله ينزل ونقطة التشغيل تنزل معه على منحنى الشبكة نفسه. الضغط يقل والقدرة تهبط مع <b>مكعّب</b> السرعة — وهذه هي الطريقة الاقتصادية.<br><b>٣) تغيير زاوية ريش الدفاعة:</b> تُبقي المروحة قرب أعلى كفاءتها على مدى واسع، لكن تكلفتها الابتدائية عالية.',
        },
        {
          t: 'figure',
          caption: 'التصريف نفسه بطريقتين: الخنق يرفع الضغط إلى B، وخفض السرعة ينزل به إلى C',
          svg: '<svg viewBox="0 0 440 290" xmlns="http://www.w3.org/2000/svg"><g stroke="var(--c-text2)" stroke-width="2" fill="none"><path d="M60 245 L60 28"/><path d="M60 245 L410 245"/></g><text x="30" y="136" fill="var(--c-text2)" font-size="12" transform="rotate(-90 30 136)" text-anchor="middle">الضغط</text><text x="235" y="278" fill="var(--c-text2)" font-size="12" text-anchor="middle">معدل السريان</text><path d="M62 56 C160 62 250 100 340 240" fill="none" stroke="var(--c-simwater)" stroke-width="3"/><path d="M62 130 C140 136 216 168 286 244" fill="none" stroke="var(--c-bad)" stroke-width="3"/><text x="300" y="70" fill="var(--c-simwater)" font-size="12">السرعة N₁</text><text x="240" y="200" fill="var(--c-bad)" font-size="12">السرعة N₂</text><path d="M60 245 Q140 214 178 78" fill="none" stroke="var(--c-amber)" stroke-width="2" stroke-dasharray="7 4"/><path d="M60 245 Q190 208 268 130" fill="none" stroke="var(--c-ok)" stroke-width="2" stroke-dasharray="7 4"/><text x="150" y="66" fill="var(--c-amber)" font-size="11">شبكة مخنوقة</text><text x="286" y="122" fill="var(--c-ok)" font-size="11">شبكة مفتوحة</text><g fill="var(--c-text)"><circle cx="176" cy="72" r="5"/><circle cx="262" cy="132" r="5"/><circle cx="176" cy="152" r="5"/></g><text x="164" y="62" fill="var(--c-text)" font-size="14" font-weight="bold">B</text><text x="268" y="124" fill="var(--c-text)" font-size="14" font-weight="bold">A</text><text x="164" y="172" fill="var(--c-text)" font-size="14" font-weight="bold">C</text><path d="M176 245 L176 160" stroke="var(--c-text2)" stroke-width="1" stroke-dasharray="4 4"/><text x="176" y="262" fill="var(--c-text2)" font-size="11" text-anchor="middle">التصريف المطلوب</text></svg>',
        },
        {
          t: 'order',
          title: 'رتّب طرق خفض التصريف من الأوفر في الكهرباء إلى الأكثر إهدارًا',
          items: [
            'خفض سرعة المروحة بمغيّر تردد',
            'تغيير زاوية ريش الدفاعة أثناء التشغيل',
            'تبديل طارة السيور بطارة أكبر قطرًا',
            'خنق مجرى الهواء بغلق الخانق جزئيًا',
          ],
        },
        {
          t: 'tip',
          html: '<b>من الورشة:</b> بعد تبديل أي طارة، أعد ضبط شدّ السير واستقامة الطارتين معًا. طارة جديدة بقطر مختلف تغيّر خط السير كله، وسير مائل بدرجة واحدة يأكل نفسه في أسابيع ويرفع حمل المحامل — فتظن أن المشكلة في المروحة وهي في مسطرة الاستقامة.',
        },
        {
          t: 'sim',
          sim: 'affinity-laws',
          title: 'قانون التكعيب: لماذا خفض السرعة يوفّر؟',
          desc: 'خفّض السرعة عُشرًا… وراقب القدرة تهبط ثلاثة أعشار',
          missions: [
            { id: 'up10', text: 'ارفع السرعة <span class="ltr">10%</span> وتحقّق من أن القدرة ارتفعت <span class="ltr">33%</span> (<span class="ltr">±2%</span>) والضغط <span class="ltr">21%</span> (<span class="ltr">±2%</span>)' },
            { id: 'half', text: 'اعثر على نسبة السرعة التي تنصّف القدرة (<span class="ltr">79.4% ± 1%</span>)' },
            { id: 'sheave', text: 'اضبط قطر طارة المحرك على <span class="ltr">175 mm</span> وطارة المروحة على <span class="ltr">250 mm</span> بسرعة محرك <span class="ltr">1165 rpm</span>، وتحقّق أن سرعة المروحة <span class="ltr">815 rpm</span> (<span class="ltr">±5</span>)' },
            { id: 'vsthrottle', text: 'حقّق التصريف نفسه بطريقتين — خنقًا وخفضَ سرعة — وسجّل فرق القدرة بينهما (يتجاوز <span class="ltr">25%</span>)' },
          ],
        },
        { t: 'quiz', ref: 'u2l4check' },
      ],
    },

    // ============================================================
    // u2l5 — التوالي والتوازي
    // ============================================================
    {
      id: 'u2l5',
      title: 'مروحتان أفضل من واحدة؟ التوالي والتوازي',
      minutes: 10,
      concepts: ['fans-in-series', 'fans-in-parallel', 'parallel-pulsation-risk'],
      blocks: [
        {
          t: 'concept',
          title: 'المروحة الواحدة لم تعد تكفي',
          icon: '➕',
          html: 'وسّعت المصنع فطالت المجاري وزادت المقاومة، أو احتجت مضاعفة كمية الهواء. أمامك أن تشتري مروحة أكبر، أو أن تضيف مروحة ثانية إلى الموجودة. والسؤال الحاسم قبل أي شيء: <b>هل تنقصك ضغوط أم تنقصك كمية هواء؟</b> الجواب وحده يقرّر: على التوالي أم على التوازي.',
        },
        {
          t: 'concept',
          title: '<span class="term">على التوالي <i>Fans in Series</i></span>: الضغوط تُجمع',
          icon: '🔗',
          html: 'المروحتان في مجرى واحد، الواحدة خلف الأخرى. الهواء الذي يمرّ في الأولى هو نفسه الذي يمرّ في الثانية، فالتصريف <b>واحد لا يتغيّر</b>، بينما الثانية تستلم الهواء بضغط الأولى وتضيف عليه ضغطها: <span class="ltr">p(الكلي) = p(a) + p(b)</span>. هذا التوصيل حلّك حين تكون المقاومة عالية والكمية كافية.',
        },
        {
          t: 'figure',
          caption: 'على التوالي: المنحنى المركّب يُبنى بجمع ضغطَي المروحتين عند كل تصريف',
          svg: '<svg viewBox="0 0 440 300" xmlns="http://www.w3.org/2000/svg"><g stroke="var(--c-text2)" stroke-width="2" fill="none"><path d="M60 250 L60 28"/><path d="M60 250 L410 250"/></g><text x="30" y="140" fill="var(--c-text2)" font-size="12" transform="rotate(-90 30 140)" text-anchor="middle">ضغط المروحة</text><text x="235" y="284" fill="var(--c-text2)" font-size="12" text-anchor="middle">معدل السريان</text><path d="M62 172 C140 168 220 186 330 248" fill="none" stroke="var(--c-simwater)" stroke-width="2.5"/><path d="M62 146 C140 142 226 162 344 246" fill="none" stroke="var(--c-bad)" stroke-width="2.5"/><path d="M62 68 C150 62 240 92 356 246" fill="none" stroke="var(--c-badge)" stroke-width="3"/><path d="M60 250 Q170 224 246 96" fill="none" stroke="var(--c-text2)" stroke-width="2" stroke-dasharray="6 4"/><text x="90" y="164" fill="var(--c-simwater)" font-size="12">المروحة a</text><text x="90" y="136" fill="var(--c-bad)" font-size="12">المروحة b</text><text x="150" y="58" fill="var(--c-badge)" font-size="12">المروحتان معًا</text><text x="268" y="88" fill="var(--c-text2)" font-size="11">منحنى الشبكة</text><circle cx="242" cy="104" r="5" fill="var(--c-text)"/><text x="228" y="96" fill="var(--c-text)" font-size="14" font-weight="bold">C</text><path d="M242 104 L242 250" stroke="var(--c-text2)" stroke-width="1" stroke-dasharray="4 4"/><text x="300" y="120" fill="var(--c-badge)" font-size="11">pC = pa + pb</text></svg>',
        },
        {
          t: 'concept',
          title: '<span class="term">على التوازي <i>Fans in Parallel</i></span>: التصاريف تُجمع',
          icon: '⚖️',
          html: 'المروحتان جنبًا إلى جنب، كلٌّ في فرعها، والفرعان يصبّان في شبكة واحدة. عند أي ضغط معيّن نجمع تصريف الأولى وتصريف الثانية: <span class="ltr">Q(الكلي) = Q(a) + Q(b)</span>. لكن انتبه للفخ: مجموع التصريفين لا يظهر كاملًا في الشبكة إلا إذا كانت الشبكة <b>مسطّحة المنحنى</b> أي قليلة المقاومة. أما إن كانت شديدة الانحدار فمضاعفة المراوح لا تعطيك إلا زيادة متواضعة.',
        },
        {
          t: 'figure',
          caption: 'على التوازي: شبكة مسطّحة تقترب من ضعف التصريف، وشبكة حادة لا تعطي إلا زيادة قليلة',
          svg: '<svg viewBox="0 0 440 300" xmlns="http://www.w3.org/2000/svg"><g stroke="var(--c-text2)" stroke-width="2" fill="none"><path d="M60 250 L60 28"/><path d="M60 250 L410 250"/></g><text x="30" y="140" fill="var(--c-text2)" font-size="12" transform="rotate(-90 30 140)" text-anchor="middle">الضغط</text><text x="235" y="284" fill="var(--c-text2)" font-size="12" text-anchor="middle">معدل السريان</text><path d="M62 60 C120 78 170 130 214 244" fill="none" stroke="var(--c-simwater)" stroke-width="2.5"/><path d="M62 60 C160 82 268 140 368 244" fill="none" stroke="var(--c-badge)" stroke-width="3"/><text x="118" y="132" fill="var(--c-simwater)" font-size="12">مروحة واحدة</text><text x="270" y="176" fill="var(--c-badge)" font-size="12">مروحتان معًا</text><path d="M60 250 Q104 214 128 60" fill="none" stroke="var(--c-bad)" stroke-width="2" stroke-dasharray="6 4"/><path d="M60 250 Q230 206 372 150" fill="none" stroke="var(--c-ok)" stroke-width="2" stroke-dasharray="6 4"/><text x="146" y="52" fill="var(--c-bad)" font-size="11">شبكة حادة</text><text x="316" y="140" fill="var(--c-ok)" font-size="11">شبكة مسطّحة</text><g fill="var(--c-text)"><circle cx="126" cy="80" r="5"/><circle cx="150" cy="86" r="5"/><circle cx="196" cy="196" r="5"/><circle cx="330" cy="192" r="5"/></g><text x="176" y="76" fill="var(--c-bad)" font-size="11">زيادة قليلة</text><text x="258" y="216" fill="var(--c-ok)" font-size="11">تصريف يقارب الضعف</text></svg>',
        },
        {
          t: 'example',
          title: 'مثال محلول: مروحتان على التوازي في شبكة مشتركة',
          given: [
            'مروحتان متماثلتان في فرعين يصبّان في شبكة واحدة',
            'فقد الضغط: <span class="ltr">350 Pa</span> قبل المروحتين، و<span class="ltr">300 Pa</span> عبر مجموعة الأجهزة، و<span class="ltr">350 Pa</span> بعدهما',
            'التصريف المطلوب في الشبكة المشتركة <span class="ltr">120000 m³/h</span>',
          ],
          steps: [
            'كل مروحة تمرّ بالمسار كله وحدها، فعليها التغلّب على مجموع الفقد: <span class="ltr">350 + 300 + 350 = 1000 Pa</span>.',
            'الضغط <b>لا يُقسَم</b> بين المروحتين على التوازي — كلتاهما تعطي <span class="ltr">1000 Pa</span>.',
            'التصريف وحده هو الذي يُقسَم: <span class="ltr">120000 ÷ 2 = 60000 m³/h</span> لكل مروحة.',
          ],
          answer: 'المطلوب مروحتان، كل واحدة بتصريف <span class="ltr">60000 m³/h</span> عند ضغط <span class="ltr">1000 Pa</span>. لو اخترت مروحتين بنصف الضغط ظنًّا أن الضغط يُقسم، لما تحرّك الهواء أصلًا.',
        },
        {
          t: 'concept',
          title: 'ميزة واحدة… وخطر واحد',
          icon: '🌊',
          html: '<b>الميزة:</b> لو تعطّلت إحدى المروحتين المتوازيتين لا تتوقف الشبكة — تظل الثانية تعطي جزءًا معتبرًا من التصريف يزيد على النصف، لأن مقاومة الشبكة تقل بانخفاض التصريف. هذا الاحتياط وحده سبب كافٍ لاختيار التوازي في التهوية الحرجة.<br><b>الخطر:</b> <span class="term">النبض <i>Pulsation</i></span>. إن غيّرت تصريف إحدى المروحتين وحدها، اختلّ توازن الضغط بين الفرعين فبدأت الشبكة تتذبذب ويرتدّ الهواء بينهما. القاعدة: <b>ما يُفعل بمروحة يُفعل بقرينتها في اللحظة نفسها</b>.',
        },
        {
          t: 'match',
          title: 'وصّل كل حالة بالتوصيل الصحيح لها',
          pairs: [
            { a: 'الكمية كافية والمقاومة زادت', b: 'التوالي: يجمع الضغوط والتصريف ثابت' },
            { a: 'المقاومة كما هي والكمية قلّت', b: 'التوازي: يجمع التصاريف عند الضغط نفسه' },
            { a: 'تهوية لا تحتمل توقّفًا كاملًا', b: 'التوازي: تبقى الثانية عاملة عند العطل' },
            { a: 'تغيير تصريف فرع واحد فقط', b: 'ممنوع: يُحدث نبضًا وتذبذبًا في الشبكة' },
          ],
        },
        {
          t: 'tip',
          html: '<b>من الورشة:</b> في التوازي ركّب صمّام رد لا رجعة على مخرج كل مروحة. عند توقّف إحداهما يمنع الصمّام هواء قرينتها من الارتداد عبر الدفاعة المتوقفة — وارتداد كهذا يُدير الدفاعة عكسيًا ويُتلف اتزانها ومحاملها قبل أن ينتبه أحد.',
        },
        {
          t: 'sim',
          sim: 'fans-series-parallel',
          title: 'مروحتان: توالٍ أم توازٍ؟',
          desc: 'مروحتان على التوازي تعطيان ضعف الهواء… إلا إذا كانت الشبكة شديدة الانحدار',
          missions: [
            { id: 'steep15', text: 'على التوازي مع شبكة شديدة الانحدار، أثبت أن التصريف الناتج أقل من <span class="ltr">1.5</span> ضعف تصريف مروحة واحدة' },
            { id: 'flat19', text: 'على التوازي مع شبكة مسطّحة، حقّق تصريفًا لا يقل عن <span class="ltr">1.9</span> ضعف تصريف مروحة واحدة' },
            { id: 'series', text: 'على التوالي، تحقّق من أن الضغط عند نقطة التشغيل يساوي مجموع ضغطَي المروحتين (<span class="ltr">±3%</span>)' },
            { id: 'failone', text: 'عطّل مروحة على التوازي وسجّل النسبة الباقية من التصريف (تتجاوز <span class="ltr">50%</span>)' },
          ],
        },
        { t: 'quiz', ref: 'u2l5check' },
      ],
    },
  ],
};

// ================================================================
// بنوك أسئلة الوحدة الثانية
// ================================================================
export const U2_QUIZZES = {

  // ---- الاختبار القبلي: ٦ أسئلة تغطي الدروس الخمسة ----
  u2pre: {
    title: 'قبل الانطلاق: ماذا تعرف عن منحنيات المراوح؟',
    questions: [
      {
        t: 'mc',
        q: 'متى يبلغ ضغط المروحة أقصى قيمة له؟',
        opts: [
          'عند تصريف صفر',
          'عند أقصى تصريف تعطيه',
          'عند منتصف مدى التصريف',
        ],
        correct: 0,
        why: 'حين لا يخرج هواء لا تُصرف الطاقة في تحريكه، فتتحوّل كلها إلى ضغط. ولهذا يبدأ منحنى كل مروحة من أعلى نقطة له عند التصريف صفر ثم يهبط.',
        unit: 'u2',
        concept: 'pressure-flow-curve',
      },
      {
        t: 'mc',
        q: 'مروحة ريشها منحنٍ للأمام: ماذا يحدث لقدرة محركها كلما زاد التصريف؟',
        opts: [
          'ترتفع باستمرار مع زيادة التصريف',
          'تبلغ قمة منبسطة ثم تثبت على مدى التصريف كله',
          'تهبط بعد منتصف المدى حتى تقارب الصفر',
        ],
        correct: 0,
        why: 'غياب القمة في منحنى قدرة الريش الأمامية هو مصدر الخطر: كل توسعة في الشبكة تزيد التصريف فتزيد القدرة المسحوبة، ولا شيء في المنحنى نفسه يوقف هذا الصعود قبل حدّ المحرك.',
        unit: 'u2',
        concept: 'motor-overload-risk',
      },
      {
        t: 'tf',
        q: 'منحنى المنظومة يمثّل مقاومة الشبكة، وفقد الضغط فيه يزيد مع مربّع التصريف.',
        correct: true,
        why: 'العلاقة تربيعية لأن فقد الاحتكاك في المجاري يتناسب مع مربّع سرعة الهواء. ولهذا يكفي أن يزيد التصريف قليلًا حتى يقفز الفقد قفزة كبيرة — وهذا ما يجعل توسعة الشبكة أغلى مما يبدو.',
        unit: 'u2',
        concept: 'system-resistance-curve',
      },
      {
        t: 'mc',
        q: 'ما الذي يلزم معرفته أولًا لاختيار مروحة من كتالوج المصنّع؟',
        opts: [
          'التصريف المطلوب وفقد ضغط الشبكة',
          'قطر الدفاعة وعدد ريشها ووزن المروحة',
          'سرعة المحرك ونوع نقل الحركة إليه',
        ],
        correct: 0,
        why: 'مدخلا النوموغرام هما التصريف والضغط، وكل ما عداهما — السرعة والقدرة والكفاءة والضوضاء — يُقرأ مخرَجًا عند نقطة التقائهما. من يبدأ بالسرعة يكون قد اختار الحل قبل أن يعرف المشكلة.',
        unit: 'u2',
        concept: 'catalogue-nomogram',
      },
      {
        t: 'mc',
        q: 'خُفّضت سرعة مروحة بمقدار <span class="ltr">10%</span>. كم تنخفض القدرة تقريبًا؟',
        opts: [
          '<span class="ltr">27%</span>',
          '<span class="ltr">10%</span>',
          '<span class="ltr">19%</span>',
        ],
        correct: 0,
        why: 'القدرة تتبع مكعّب السرعة، ومكعّب <span class="ltr">0.9</span> يساوي <span class="ltr">0.729</span>. الأرقام الأخرى ليست عشوائية: <span class="ltr">10%</span> هو هبوط التصريف و<span class="ltr">19%</span> هو هبوط الضغط عند التخفيض نفسه.',
        unit: 'u2',
        concept: 'affinity-law-power',
      },
      {
        t: 'mc',
        q: 'مروحتان متماثلتان على التوازي في شبكة شديدة الانحدار. التصريف الناتج يكون:',
        opts: [
          'أقل من ضعف تصريف مروحة واحدة',
          'ضعف تصريف المروحة الواحدة بالضبط',
          'أكبر من ضعف تصريف مروحة واحدة',
        ],
        correct: 0,
        why: 'جمع التصريفين يتم عند الضغط الواحد نظريًا، لكن الشبكة الحادة ترفع ضغطها المطلوب بسرعة كلما زاد التصريف، فتلتقي المروحتان بمنحنى الشبكة عند نقطة أعلى ضغطًا وأقل كسبًا في الكمية.',
        unit: 'u2',
        concept: 'fans-in-parallel',
      },
    ],
  },

  // ---- نقطة تفتيش الدرس الأول ----
  u2l1check: {
    title: 'نقطة تفتيش: منحنى المروحة ومحطاته',
    questions: [
      {
        t: 'mc',
        q: 'ما الذي تمثّله نقطة القفل على منحنى المروحة؟',
        opts: [
          'الضغط الذي تعطيه عند تصريف صفر',
          'التصريف الذي تعطيه عند ضغط صفر',
          'الضغط الذي تعطيه عند أعلى كفاءة',
        ],
        correct: 0,
        why: 'اسمها من حالتها: المخرج مقفول فلا يمرّ هواء. الخياران الآخران يصفان نقطتين حقيقيتين لكن مختلفتين — الأولى هي السريان الحر والثانية تقع في وسط المدى الآمن.',
        unit: 'u2',
        concept: 'shut-off-point',
      },
      {
        t: 'tf',
        q: 'التشغيل داخل منطقة عدم الاتزان مصحوب بضوضاء واهتزاز، ويُستهلك المحامل قبل أوانها.',
        correct: true,
        why: 'الاضطراب ليس صوتًا فقط: انفصال الهواء عن الريشة وعودته عشرات المرات في الثانية يعني حملًا متبدّلًا على المحور والمحامل، وهو أسرع طرق إتلافها.',
        unit: 'u2',
        concept: 'unstable-region',
      },
      {
        t: 'mc',
        q: 'متى تبلغ المروحة نقطة السريان الحر؟',
        opts: [
          'حين لا تواجه مقاومة تُذكر',
          'حين يُغلق مخرجها إغلاقًا تامًا',
          'حين تعمل عند أعلى كفاءة لها',
        ],
        correct: 0,
        why: 'بلا مقاومة لا حاجة إلى ضغط، فتذهب الطاقة كلها إلى تحريك أكبر كمية ممكنة. لاحظ أن أعلى كفاءة ليست هنا بل قبلها، لأن الكفاءة تحتاج ضغطًا وتصريفًا معًا لا أحدهما.',
        unit: 'u2',
        concept: 'free-delivery-point',
      },
      {
        t: 'mc',
        q: 'مروحة يهبط ضغطها من <span class="ltr">400 Pa</span> عند <span class="ltr">2000 m³/h</span> إلى <span class="ltr">250 Pa</span> عند <span class="ltr">4000 m³/h</span>. ماذا يعني ذلك؟',
        opts: [
          'كلما زاد التصريف قلّ الضغط الذي تعطيه',
          'كلما زاد التصريف زاد الضغط المتاح',
          'الضغط لا يتأثر بتغيّر التصريف',
        ],
        correct: 0,
        why: 'هذه هي المقايضة الأساسية في كل آلة تحرّك مائعًا: طاقة المروحة محدودة، فما يُنفَق منها على دفع كمية أكبر يُقتطع من الضغط المتاح. القراءتان في السؤال تُظهران المقايضة بالأرقام.',
        unit: 'u2',
        concept: 'pressure-flow-curve',
      },
    ],
  },

  // ---- نقطة تفتيش الدرس الثاني ----
  u2l2check: {
    title: 'نقطة تفتيش: قراءة المنحنيات الثلاثة',
    questions: [
      {
        t: 'mc',
        q: 'على مخطط أداء مروحة، أين تقع قمة منحنى الكفاءة عادةً؟',
        opts: [
          'قرب منتصف مدى التصريف',
          'عند تصريف صفر أي نقطة القفل',
          'عند أقصى تصريف تعطيه المروحة',
        ],
        correct: 0,
        why: 'الكفاءة حاصل ضرب الضغط في التصريف مقسومًا على القدرة. عند الطرفين يكون أحد المقدارين صفرًا فتنعدم الكفاءة، فلا بد أن تقع قمتها بينهما.',
        unit: 'u2',
        concept: 'fan-power-and-efficiency-curves',
      },
      {
        t: 'tf',
        q: 'تُسمّى الريش المنحنية للخلف «غير مُحمِّلة للمحرك» لأن منحنى قدرتها له قمة منبسطة لا يتجاوزها.',
        correct: true,
        why: 'وجود سقف لمنحنى القدرة يعني أن مقاسًا واحدًا للمحرك يكفي مدى التشغيل كله من صفر إلى الأقصى، فلا يمكن لأي تغيّر في الشبكة أن يدفع القدرة فوق ما صُمّم له المحرك.',
        unit: 'u2',
        concept: 'motor-overload-risk',
      },
      {
        t: 'mc',
        q: 'محرك مروحة أمامية الريش يسخن ويقطع القاطع كلما فُتح الخانق أكثر. ما التفسير الأسلم؟',
        opts: [
          'التصريف زاد فزادت القدرة',
          'عطل في ملفات المحرك نفسه',
          'الضغط الاستاتيكي تجاوز حدّه',
        ],
        correct: 0,
        why: 'ارتباط الأعراض بفتح الخانق هو الدليل: عطل الملفات لا ينتظر حركة الخانق ليظهر. والضغط في هذه الحالة ينخفض لا يرتفع، لأن فتح الخانق يقلّل مقاومة الشبكة.',
        unit: 'u2',
        concept: 'motor-overload-risk',
      },
      {
        t: 'mc',
        q: 'مروحة تعطي <span class="ltr">15 m³/s</span> عند ضغط <span class="ltr">2.2 kPa</span> وقدرة محورها <span class="ltr">44 kW</span>. كم كفاءتها؟',
        opts: [
          '<span class="ltr">75%</span>',
          '<span class="ltr">33%</span>',
          '<span class="ltr">95%</span>',
        ],
        correct: 0,
        why: 'بعد توحيد الوحدات: <span class="ltr">(2200 × 15) ÷ 44000 = 0.75</span>. أكثر ما يُفسد هذا الحساب هو نسيان تحويل الكيلوباسكال إلى باسكال أو الكيلوواط إلى واط، فيخرج الناتج بعامل ألف.',
        unit: 'u2',
        concept: 'fan-power-and-efficiency-curves',
      },
    ],
  },

  // ---- نقطة تفتيش الدرس الثالث ----
  u2l3check: {
    title: 'نقطة تفتيش: المنظومة ونقطة التشغيل والكتالوج',
    questions: [
      {
        t: 'mc',
        q: 'اتّسخ فلتر شبكة تهوية. إلى أين تنزاح نقطة التشغيل؟',
        opts: [
          'يقل التصريف ويرتفع الضغط',
          'يزيد التصريف ويرتفع الضغط',
          'يقل التصريف وينخفض الضغط',
        ],
        correct: 0,
        why: 'الاتساخ يرفع مقاومة الشبكة فيصير منحنى المنظومة أشدّ انحدارًا، ويتقاطع مع منحنى المروحة عند نقطة أعلى وأقصى يسارًا. المروحة لم تتغيّر — الشبكة هي التي تغيّرت.',
        unit: 'u2',
        concept: 'resistance-shift',
      },
      {
        t: 'tf',
        q: 'إذا تضاعف التصريف في الشبكة نفسها صار فقد الضغط فيها أربعة أمثاله.',
        correct: true,
        why: 'لأن العلاقة تربيعية ومربّع الاثنين أربعة. النتيجة العملية أن مضاعفة كمية الهواء في شبكة قائمة تحتاج مروحة أقوى بكثير مما يتصوّره الحدس الخطّي.',
        unit: 'u2',
        concept: 'system-resistance-curve',
      },
      {
        t: 'mc',
        q: 'من النوموغرام عند <span class="ltr">8000 m³/h</span> و<span class="ltr">1000 Pa</span> قرأت <span class="ltr">1950 rpm</span> و<span class="ltr">2.8 kW</span> و<span class="ltr">81%</span>. ماذا تمثّل <span class="ltr">2.8 kW</span>؟',
        opts: [
          'القدرة اللازمة على المحور',
          'الضغط الذي تتغلب عليه الشبكة',
          'الكفاءة عند نقطة التشغيل هذه',
        ],
        correct: 0,
        why: 'قيمة القدرة هي التي تحدّد مقاس المحرك الذي تشتريه، ولا بد أن يكون مقاسه فوقها لا عندها بالضبط. أما الضغط فمدخَل عرفته أنت، والكفاءة قُرئت في المخطط نفسه بقيمة أخرى.',
        unit: 'u2',
        concept: 'catalogue-nomogram',
      },
      {
        t: 'mc',
        q: 'ماذا يمثّل تقاطع منحنى المروحة مع منحنى المنظومة؟',
        opts: [
          'نقطة التشغيل الفعلية',
          'نقطة أعلى كفاءة للمروحة',
          'نقطة القفل عند تصريف صفر',
        ],
        correct: 0,
        why: 'التقاطع هو الحالة الوحيدة التي يتساوى فيها ما تعطيه المروحة مع ما تطلبه الشبكة. وأعلى كفاءة قد لا تقع عنده إطلاقًا — وحسن الاختيار هو أن تُقرّب بينهما.',
        unit: 'u2',
        concept: 'system-resistance-curve',
      },
    ],
  },

  // ---- نقطة تفتيش الدرس الرابع ----
  u2l4check: {
    title: 'نقطة تفتيش: قوانين المراوح والتحكم في التصريف',
    questions: [
      {
        t: 'mc',
        q: 'مروحة عند <span class="ltr">900 rpm</span> تعطي <span class="ltr">40 m³/s</span>. ما السرعة اللازمة لتعطي <span class="ltr">60 m³/s</span>؟',
        opts: [
          '<span class="ltr">1350 rpm</span>',
          '<span class="ltr">1200 rpm</span>',
          '<span class="ltr">2025 rpm</span>',
        ],
        correct: 0,
        why: 'التصريف يتناسب مع السرعة تناسبًا مباشرًا: <span class="ltr">(60 ÷ 40) × 900 = 1350</span>. القيمة <span class="ltr">2025</span> تنتج عن تطبيق قانون الضغط بالخطأ هنا، أي رفع النسبة إلى المربّع.',
        unit: 'u2',
        concept: 'affinity-law-flow',
      },
      {
        t: 'mc',
        q: 'رُفعت سرعة مروحة <span class="ltr">10%</span>. كم يرتفع ضغطها تقريبًا؟',
        opts: [
          '<span class="ltr">21%</span>',
          '<span class="ltr">10%</span>',
          '<span class="ltr">33%</span>',
        ],
        correct: 0,
        why: 'الضغط يتبع مربّع السرعة، ومربّع <span class="ltr">1.1</span> يساوي <span class="ltr">1.21</span>. الخيار <span class="ltr">10%</span> هو مقدار زيادة التصريف، والخيار <span class="ltr">33%</span> هو زيادة القدرة — الأسس الثلاثة مختلفة فلا تخلط بينها.',
        unit: 'u2',
        concept: 'affinity-law-pressure',
      },
      {
        t: 'mc',
        q: 'أردت خفض تصريف شبكة تهوية بأقل استهلاك للكهرباء. ماذا تفعل؟',
        opts: [
          'أخفض سرعة المروحة',
          'أخنق مجرى الهواء جزئيًا',
          'أغلق نصف فتحات التوزيع',
        ],
        correct: 0,
        why: 'الخنق وإغلاق الفتحات كلاهما يزيد مقاومة الشبكة، والمروحة تظل تسحب قدرتها لتصنع ضغطًا يُتلَف في المقاومة الجديدة. خفض السرعة وحده يُنزل القدرة مع مكعّبها.',
        unit: 'u2',
        concept: 'flow-control-methods',
      },
      {
        t: 'tf',
        q: 'تركيب طارة أكبر قطرًا على عمود المروحة مع بقاء طارة المحرك كما هي يخفض سرعة المروحة.',
        correct: true,
        why: 'قطر طارة المروحة في مقام المعادلة، فكبره يصغّر الناتج. وهذه أرخص طريقة لضبط تصريف دائم لا يحتاج تغييرًا يوميًا — بلا مغيّر تردد ولا تكاليف إضافية.',
        unit: 'u2',
        concept: 'sheave-ratio-equation',
      },
    ],
  },

  // ---- نقطة تفتيش الدرس الخامس ----
  u2l5check: {
    title: 'نقطة تفتيش: التوالي والتوازي',
    questions: [
      {
        t: 'mc',
        q: 'مروحتان موصولتان على التوالي في مجرى واحد. ما الذي يُجمع بينهما؟',
        opts: [
          'الضغطان معًا عند التصريف نفسه',
          'التصريفان عند الضغط نفسه',
          'القدرتان عند نقطة التشغيل',
        ],
        correct: 0,
        why: 'الهواء الذي يعبر الأولى هو نفسه الذي يعبر الثانية، فالتصريف مقدار واحد لا يمكن جمعه. الثانية تستلم الهواء بضغط الأولى وتضيف عليه، فالضغوط وحدها هي التي تتراكم.',
        unit: 'u2',
        concept: 'fans-in-series',
      },
      {
        t: 'tf',
        q: 'تغيير تصريف إحدى المروحتين المتوازيتين وحدها قد يُحدث نبضًا وتذبذبًا في الشبكة.',
        correct: true,
        why: 'اختلاف الضغط بين الفرعين يجعل الأقوى يدفع هواءه نحو الأضعف بدل الشبكة، فيتذبذب السريان بين الفرعين. لهذا يجب أن يكون أي تغيير على المروحتين معًا وفي اللحظة نفسها.',
        unit: 'u2',
        concept: 'parallel-pulsation-risk',
      },
      {
        t: 'mc',
        q: 'توقّفت إحدى مروحتين متوازيتين. كم يبقى من التصريف تقريبًا؟',
        opts: [
          'أكثر من النصف',
          'النصف بالضبط لا أكثر',
          'الربع فقط لا غير',
        ],
        correct: 0,
        why: 'مع هبوط التصريف تهبط مقاومة الشبكة هبوطًا تربيعيًا، فتجد المروحة الباقية أمامها شبكة أسهل وتنزلق نقطة تشغيلها يمينًا. لهذا يبقى أكثر من النصف لا نصفه بالضبط.',
        unit: 'u2',
        concept: 'fans-in-parallel',
      },
      {
        t: 'mc',
        q: 'شبكة يكفيها تصريفها الحالي لكن مقاومتها زادت بعد إطالة المجاري. ما التوصيل المناسب؟',
        opts: [
          'توصيلهما على التوالي',
          'توصيلهما على التوازي',
          'تشغيل واحدة بسرعة أعلى',
        ],
        correct: 0,
        why: 'الحاجة ضغط لا كمية، والتوالي هو الذي يجمع الضغوط. أما رفع سرعة مروحة واحدة فيرفع الضغط مع مربّع السرعة لكنه يرفع القدرة مع مكعّبها ويزيد التصريف والضوضاء بلا حاجة.',
        unit: 'u2',
        concept: 'fans-in-series',
      },
    ],
  },
};

// ================================================================
// أسئلة الوحدة الثانية في الاختبار التشخيصي الشامل
// ================================================================
export const U2_DIAG = [
  {
    t: 'mc',
    q: 'مروحة تسحب <span class="ltr">10 kW</span> عند سرعتها الحالية. لو خُفّضت سرعتها إلى نصفها، كم تصير القدرة تقريبًا؟',
    opts: [
      '<span class="ltr">1.25 kW</span>',
      '<span class="ltr">5.00 kW</span>',
      '<span class="ltr">2.50 kW</span>',
    ],
    correct: 0,
    why: 'القدرة تتبع مكعّب السرعة، ونصف السرعة يعني ثُمن القدرة. الخيار <span class="ltr">5.00</span> يفترض علاقة خطية والخيار <span class="ltr">2.50</span> يفترض علاقة تربيعية — وكلاهما يبالغ في تقدير الاستهلاك الباقي.',
    unit: 'u2',
    concept: 'affinity-law-power',
  },
  {
    t: 'mc',
    q: 'زاد تصريف شبكة تهوية زيادة ملحوظة بعد تنظيف فلاترها. ما التفسير الصحيح؟',
    opts: [
      'قلّت مقاومة الشبكة فزاد التصريف',
      'ارتفع منحنى المروحة نفسه فزاد التصريف',
      'زادت سرعة المروحة تلقائيًا بعد التنظيف',
    ],
    correct: 0,
    why: 'منحنى المروحة خاصية ثابتة فيها لا تتغيّر بتنظيف ولا باتساخ، والسرعة لا تتغيّر وحدها. الذي تحرّك هو منحنى المنظومة فقط، فانزاحت نقطة التقاطع يمينًا نحو تصريف أعلى وضغط أقل.',
    unit: 'u2',
    concept: 'resistance-shift',
  },
  {
    t: 'mc',
    q: 'مروحة تُصدر ضوضاء واهتزازًا شديدين وتصريفها ضعيف جدًا. أين تعمل غالبًا على منحناها؟',
    opts: [
      'في منطقة عدم الاتزان',
      'عند نقطة السريان الحر الكامل',
      'داخل مدى الكفاءة القصوى',
    ],
    correct: 0,
    why: 'اجتماع العَرَضين — تصريف ضعيف مع ضوضاء واهتزاز — لا يجتمع إلا في يسار المنحنى. عند السريان الحر يكون التصريف أقصاه لا أضعفه، وفي مدى الكفاءة القصوى يعمل الهواء بهدوء.',
    unit: 'u2',
    concept: 'unstable-region',
  },
];
