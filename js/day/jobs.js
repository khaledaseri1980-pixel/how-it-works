// مهمات «كهربائي الحي» بترتيبها. كل مهمة تفتح التي بعدها، ونجومها محفوظة باسمها.
export const JOBS = [
  { id: 'layla', who: 'أم ليلى', place: 'بيت أم ليلى', name: 'لمبة أم ليلى', hint: 'اللمبة مطفأة' },
  { id: 'yusuf', who: 'أم يوسف', place: 'بيت أم يوسف', name: 'المقبس الميت', hint: 'الثلاجة لا تعمل' },
  { id: 'nasser', who: 'أبو ناصر', of: 'أبي ناصر', door: 'باب العمارة', place: 'عمارة السلم', name: 'درج بلا نور', hint: 'لمبة الدرج تضيء حينًا ولا تضيء حينًا' },
  { id: 'salem', who: 'أم سالم', place: 'بيت أم سالم', name: 'اللمبة ترفرف', hint: 'الضوء لا يثبت' },
];
export const open = (set, i) => i === 0 || !!set[JOBS[i - 1].id];
export const starsOf = (set, id) => Math.max(0, Math.min(3, +set[id]?.stars || 0));
export const total = set => JOBS.reduce((a, j) => a + starsOf(set, j.id), 0);
export const count = set => JOBS.filter(j => set[j.id]).length;
/** من يتصل الآن: أول مهمة لم تُنجز. وبعدها يتصل الجيران من جديد بأعطال أخرى، بالتناوب. */
export const nextJob = set => JOBS.find(j => !set[j.id]) || [...JOBS].sort((a, b) => (+set[a.id].n || 0) - (+set[b.id].n || 0))[0];
