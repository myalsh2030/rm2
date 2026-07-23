// تجميع وحدات المقرر
// أضف وحدة جديدة: أنشئ data/unitN.js على غرار unit1.js، ثم استورده وأضفه إلى units[] هنا.
import { UNIT1 } from './unit1.js';
import { UNIT2 } from './unit2.js';
import { UNIT3 } from './unit3.js';
import { UNIT4 } from './unit4.js';

export const COURSE = {
  title: 'آلات دوارة (2): المراوح والضواغط والتوربينات',
  // هوية تُقرأ في شاشة الترحيب — لا تُكرَّر في js/ فتنحرف
  emoji: '💨',
  tagline: 'من نسمة المروحة إلى دفعة التوربين: كيف تُحرّك الآلاتُ الدوّارة الهواءَ والغازَ والبخار؟',
  audience: 'متدربي تقنية صيانة الآلات الميكانيكية',
  units: [UNIT1, UNIT2, UNIT3, UNIT4],
};
