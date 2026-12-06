/* Parent platform: term score per subject. Classic script, no imports. */
(function () {
  const PScore = {};

  PScore.WEIGHTS = {
    english: { test: 30, homework: 15, check: 15, reading: 20, participation: 10, attendance: 10 },
    science: { test: 30, homework: 15, participation: 10, attendance: 10 },
  };

  const num = v => typeof v === 'number' && isFinite(v);
  const clamp = v => Math.min(1, Math.max(0, v));

  PScore.termScore = (subject, parts) => {
    const w = PScore.WEIGHTS[subject] || {};
    let got = 0, tot = 0;
    const missing = [];
    for (const k of Object.keys(w)) {
      const v = parts && parts[k];
      if (num(v)) { got += clamp(v) * w[k]; tot += w[k]; } else missing.push(k);
    }
    return { pct: tot ? Math.round(got / tot * 100) : null, missing };
  };

  PScore.attendancePart = (present, schoolDays) =>
    num(present) && num(schoolDays) && schoolDays > 0 ? clamp(present / schoolDays) : null;

  PScore.participationPart = (marks, top) => {
    const m = (marks || []).filter(num);
    return m.length && top > 0 ? clamp(m.reduce((a, b) => a + b, 0) / (top * m.length)) : null;
  };

  PScore.checkPart = scores => {
    const v = Object.values(scores || {}).filter(x => num(x) && x >= 0 && x <= 3);
    return v.length ? v.reduce((a, b) => a + b, 0) / (3 * v.length) : null;
  };

  globalThis.PScore = PScore;
})();
