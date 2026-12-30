// The routine a person is preparing here. Used by the page and by the server, so both follow the same limits.
export const TITLE = 'Muscle Court', MAX_EX = 30, MAX_SETS = 20;
export const RESTS = [0, 30, 45, 60, 90, 120, 150, 180, 240, 300];
const KG = { f: 'kg', name: 'kg', lo: 0, hi: 500, by: 1 }, REPS = { f: 'r', name: 'reps', lo: 1, hi: 100, by: 1, whole: true }, SEC = { f: 's', name: 'sec', lo: 5, hi: 7200, by: 1 }, MIN = { f: 's', name: 'min', lo: 1, hi: 600, by: 60 }, KM = { f: 'm', name: 'km', lo: 0.01, hi: 100, by: 1000 }, M = { f: 'm', name: 'm', lo: 1, hi: 5000, by: 1 };
const KINDS = { reps_only: [REPS], bodyweight_reps: [REPS], duration: [SEC], weight_duration: [KG, SEC], distance_duration: [KM, MIN], floors_duration: [MIN], steps_duration: [MIN], short_distance_weight: [KG, M], weight_distance: [KG, M] };
// The columns Hevy shows for each type of exercise.
export const fields = (k) => KINDS[k] ?? [KG, REPS];
export const show = (x, v) => (v === null || v === undefined ? null : Math.round((v / x.by) * 1000) / 1000);
const num = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(+v) || +v < 0 || +v > 1e6 ? null : +v);
export function clean(d, T) {
  const ex = (Array.isArray(d?.ex) ? d.ex : []).filter((e, i, l) => e && Object.hasOwn(T, e.id) && l.findIndex((x) => x?.id === e.id) === i).slice(0, MAX_EX).map((e) => ({ id: e.id, rest: RESTS.includes(e.rest) ? e.rest : 90, sets: (Array.isArray(e.sets) ? e.sets : []).slice(0, MAX_SETS).map((s) => ({ ...(s?.t === 'w' && { t: 'w' }), ...Object.fromEntries(fields(T[e.id].k).map((x) => [x.f, num(s?.[x.f])])) })) })).filter((e) => e.sets.length);
  return { title: String(d?.title ?? TITLE).slice(0, 80), ex };
}
// The first thing that stops the routine from being created, in words, or null.
export function problem(d, T) {
  if (!d.ex.length) return 'Add an exercise first.';
  for (const e of d.ex) for (const [i, s] of e.sets.entries()) for (const x of fields(T[e.id].k)) { const v = show(x, s[x.f]); if (v !== null && (v < x.lo || v > x.hi || (x.whole && !Number.isInteger(v)))) return `${T[e.id].t}, set ${i + 1}: ${x.name} must be ${x.whole ? 'a whole number ' : ''}from ${x.lo} to ${x.hi}.`; }
  return null;
}
// Sets of the most recent session with this exercise.
export function lastSets(id, list) { let w = null; for (const x of list) if ((!w || x.start_time > w.start_time) && x.ex.some((e) => e.id === id && e.s.length)) w = x; return w?.ex.find((e) => e.id === id && e.s.length).s ?? null; }
const blank = (k) => (['duration', 'weight_duration'].includes(k) ? { s: 30 } : /duration/.test(k ?? '') ? { s: 1200 } : /distance/.test(k ?? '') ? { m: 20 } : { r: 10 });
const pick = (k, s) => Object.fromEntries(fields(k).map((x) => [x.f, s[x.f] ?? null]));
// A new exercise starts from the person's last session with it, as in Hevy. Without one, it gets three plain sets.
export function starter(id, T, list) { const k = T[id].k, l = lastSets(id, list)?.slice(0, MAX_SETS); return { id, rest: 90, sets: l ? l.map((s) => ({ ...(s.t === 'w' && { t: 'w' }), ...pick(k, s) })) : Array.from({ length: /distance_duration|floors|steps/.test(k ?? '') ? 1 : 3 }, () => pick(k, blank(k))) }; }
// Puts the exercises of a sentence in the routine. One that is already there only gets the sets it is missing.
export function addSentence(d, ex, T) {
  const out = { ...d, ex: [...d.ex] };
  for (const e of ex) { const set = pick(e.k, e.secs ? { s: e.secs } : e.k === 'duration' ? { s: 30 } : { r: e.reps ?? 10, kg: e.kg ?? null }), i = out.ex.findIndex((x) => x.id === e.id); if (i < 0) { out.ex.push({ id: e.id, rest: 90, sets: Array.from({ length: e.sets }, () => ({ ...set })) }); continue; }
    const have = out.ex[i], more = e.sets - have.sets.filter((s) => s.t !== 'w').length; if (more > 0) out.ex[i] = { ...have, sets: [...have.sets, ...Array.from({ length: more }, () => ({ ...set }))].slice(0, MAX_SETS) }; }
  return clean(out, T);
}
export function describe(k, s) { const f = fields(k).map((x) => [show(x, s[x.f]), x.name]).filter(([v]) => v !== null); return f.map(([v, n]) => `${v} ${n}`).join(' × '); }
