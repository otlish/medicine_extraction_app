// Finds the medicines from the list whose whole name is in the text that was read.
const words = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
const filler = new Set(['and', 'with', 'the', 'of', 'for', 'plus', 'vitamin', 'acid', 'sodium', 'sulphate', 'sulfate', 'hydrochloride', 'citrate', 'phosphate', 'maleate', 'tartrate', 'magnesium', 'calcium', 'potassium', 'tablet', 'tablets', 'injection', 'cream', 'oral', 'solution']);

export function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}

// A wrong medicine is worse than none, so short words must be read exactly and long ones may have one or two wrong letters.
const allowed = n => (n < 7 ? 0 : n < 11 ? 1 : 2);

export function match(text, medicines) {
  const read = [...new Set(words(text))];
  const names = new Set(medicines.flatMap(m => words(m.name)));
  const found = [];
  for (const m of medicines) {
    // "Acetaminophen (paracetamol)": either name is enough.
    const hits = m.name.split(/[(/]/).map(words).map(all => {
      const key = all.filter(w => !filler.has(w) && w.length > 3);
      const need = key.length ? key : all;
      if (!need.length || need.some(w => w.length < 4)) return null;
      let wrong = 0;
      const ok = need.every(w => {
        const best = Math.min(...read.map(r => (Math.abs(r.length - w.length) > 2 || (r !== w && names.has(r)) ? 9 : distance(r, w))));
        wrong += best;
        return best <= allowed(w.length);
      });
      return ok ? { medicine: m, wrong, size: need.length } : null;
    }).filter(Boolean);
    if (hits.length) found.push(hits.sort((a, b) => a.wrong - b.wrong)[0]);
  }
  return found.sort((a, b) => b.size - a.size || a.wrong - b.wrong).map(f => ({ ...f.medicine, sure: f.wrong === 0 }));
}
