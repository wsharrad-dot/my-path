(function (g) {
  const TIPS = {
    test: { ar: "راجع مع طفلك تمارين هذا الأسبوع قبل الاختبار، جزءًا واحدًا كل يوم.", button: 'practice', label: "📚 Practice" },
    homework: { ar: "اجلس مع طفلك ١٠ دقائق كل يوم لإنهاء تمرين واحد من واجب هذا الأسبوع.", button: 'practice', label: "📚 Practice" },
    check: { ar: "أكمل مع طفلك تمارين الإصلاح للمهارة الأضعف هذا الأسبوع ({skill}).", button: 'fix', label: "🔧 Fix exercises" },
    reading: { ar: "اطلب من طفلك قراءة قصة الأسبوع بصوت عالٍ مرتين، وامدحه عند كل كلمة صحيحة.", button: 'read', label: "🎤 Read aloud" },
    participation: { ar: "اسأل طفلك كل يوم: ماذا تعلّمت اليوم؟ وشجّعه على المشاركة في الصف.", button: 'practice', label: "📚 Practice" },
    attendance: { ar: "الحضور كل يوم يساعد طفلك ألّا تفوته الدروس. إذا غاب، افتحا معًا تمارين ذلك الأسبوع.", button: 'practice', label: "📚 Practice" },
    strong: { ar: "أحسنت! طفلك متقدّم هذا الأسبوع. جرّبا معًا تمارين التحدّي.", button: 'further', label: "⭐ Go further" },
  };

  // Tie order when scores are equal.
  const ORDER = ['test', 'reading', 'homework', 'check', 'participation', 'attendance'];
  const SHARED = ['participation', 'attendance'];

  function pickTips(bySubject, weakSkill) {
    const cand = [];
    for (const subject of ['english', 'science']) {
      const parts = (bySubject && bySubject[subject]) || {};
      for (const part of ORDER) {
        const v = parts[part];
        if (typeof v !== 'number' || v >= 0.8) continue;
        // participation and attendance are shared: count once, as english
        if (SHARED.includes(part) && subject === 'science' && cand.some(c => c.part === part)) continue;
                cand.push({ subject: SHARED.includes(part) ? 'english' : subject, part, v });
      }
    }
    cand.sort((a, b) => a.v - b.v || ORDER.indexOf(a.part) - ORDER.indexOf(b.part));
    const out = cand.slice(0, 2).map(({ subject, part }) => {
      const t = TIPS[part];
      return { subject, part, ar: weakSkill ? t.ar.replace('{skill}', weakSkill) : t.ar.replace(' ({skill})', ''), button: t.button, label: t.label };
    });
    if (out.length) return out;
    const s = TIPS.strong;
    return [{ subject: 'english', part: 'strong', ar: s.ar, button: s.button, label: s.label }];
  }

  g.PTips = { TIPS, pickTips };
})(globalThis);
