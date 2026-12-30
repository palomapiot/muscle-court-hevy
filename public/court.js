// The law. Finds cases in a training log, hears the plea, and decides when a sentence is served. Plain rules, no AI. Every number in a case comes from the log.
import { backed } from './science.js';
import { GUILTY, DENY, BLAME, OWN, SAYS } from './lines.js';
const DAY = 864e5;
export const MUSCLES = { chest: 'Chest', shoulders: 'Shoulders', triceps: 'Triceps', biceps: 'Biceps', forearms: 'Forearms', lats: 'Lats', upper_back: 'Upper back', traps: 'Traps', lower_back: 'Lower back', abdominals: 'Abs', glutes: 'Glutes', quadriceps: 'Quads', hamstrings: 'Hamstrings', calves: 'Calves', adductors: 'Adductors', abductors: 'Abductors', neck: 'Neck', cardio: 'Heart' };
// These only sue if you used to train them. Many people never log them, and that is no crime.
const QUIET = ['forearms', 'traps', 'lower_back', 'adductors', 'abductors', 'neck', 'cardio'];
const ONE = new Set(['chest', 'upper_back', 'lower_back', 'neck', 'cardio']); // grammar: "Chest was", "Calves were"
const LEGS = ['quadriceps', 'hamstrings', 'glutes', 'calves', 'adductors', 'abductors'], BACK = ['lats', 'upper_back'];
const name = (m) => MUSCLES[m].toLowerCase(), pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const since = (d) => (d < 60 ? pl(d, 'day') : d < 365 ? pl(Math.round(d / 30.4), 'month') : 'over a year');
const kg = (v) => `${Math.round(v * 10) / 10} kg`;
// On assisted exercises the weight is help from the machine, so less of it is harder.
const assisted = (t) => /assisted/i.test(t ?? '');
const lifted = (e) => e.s.filter((s) => s.t !== 'w' && ((s.r ?? 0) > 0 || (s.s ?? 0) > 0 || (s.m ?? 0) > 0 || (s.c ?? 0) > 0 || (s.kg ?? 0) > 0));
// Hevy files these under "full body" without saying which muscles work. The name tells, and they count as helpers.
const WHOLE = [[/swing/i, ['glutes', 'hamstrings', 'lower_back']], [/\bclean\b|snatch|high pull/i, ['glutes', 'hamstrings', 'quadriceps', 'traps']], [/jerk|press under|thruster|wall ball|clean and press|squat and press/i, ['quadriceps', 'glutes', 'shoulders', 'triceps']], [/squat/i, ['quadriceps', 'glutes']], [/\brow\b/i, ['upper_back', 'lats', 'biceps']], [/farmer|carry/i, ['forearms', 'traps', 'abdominals']], [/sled/i, ['quadriceps', 'glutes', 'calves']], [/burpee/i, ['chest', 'triceps', 'quadriceps']], [/mountain climber|bear crawl/i, ['abdominals', 'shoulders']], [/get.?up/i, ['shoulders', 'abdominals', 'glutes']], [/slam/i, ['abdominals', 'lats']], [/front lever/i, ['lats', 'abdominals']], [/muscle.?up/i, ['lats', 'chest', 'triceps']], [/handstand/i, ['shoulders', 'triceps']]];
// People file their own exercises in many ways, for example a shrug under "other" or "upper back". Where the name is clear, that muscle counts as trained directly too.
const NAMED = [[/shrug/i, 'traps'], [/\bcalf|\bcalves/i, 'calves'], [/wrist curl|forearm/i, 'forearms'], [/hip thrust|glute bridge/i, 'glutes'], [/(leg|hamstring|nordic) curl/i, 'hamstrings'], [/leg extension/i, 'quadriceps'], [/lateral raise|shoulder press/i, 'shoulders'], [/pull.?down|pull.?ups?\b/i, 'lats'], [/tricep/i, 'triceps'], [/bicep/i, 'biceps'], [/adduct|copenhagen/i, 'adductors'], [/abduct/i, 'abductors'], [/crunch|sit.?up/i, 'abdominals']], IDLE = /warm.?up|stretch|yoga|pilates|mobility|massage|foam roll/i;
export const mains = (t) => { const own = MUSCLES[t.m] ? [t.m] : []; if (own.length && !t.c || IDLE.test(t.t ?? '')) return own; return [...new Set([...own, ...NAMED.flatMap(([re, m]) => (re.test(t.t ?? '') ? [m] : []))])]; };
// An exercise Hevy no longer describes still has its name in the workout.
const about = (T, e) => (T[e.id]?.t ? T[e.id] : { t: e.t, m: null, o: [], c: true });
export const helpers = (t) => { const direct = mains(t), all = MUSCLES[t.m] || IDLE.test(t.t ?? '') ? t.o ?? [] : [...(t.o ?? []), ...WHOLE.flatMap(([re, l]) => (re.test(t.t ?? '') ? l : []))]; return [...new Set(all)].filter((m) => !direct.includes(m)); };
const count = (list, T, days, now) => {
  const c = Object.fromEntries(Object.keys(MUSCLES).map((m) => [m, { sets: 0, help: 0, helpers: {}, last: null, own: null }]));
  for (const w of list) for (const e of w.ex) { const t = about(T, e), n = t.m === 'cardio' ? +(lifted(e).length > 0) : lifted(e).length, at = +new Date(w.start_time), inside = now - at <= days * DAY; if (!n) continue;
    for (const m of mains(t)) { c[m].last = Math.max(c[m].last ?? 0, at); if (inside) c[m].sets += n; } if (t.c) for (const o of t.o ?? []) if (c[o]) c[o].own = Math.max(c[o].own ?? 0, at);
    if (inside) for (const o of helpers(t)) if (c[o]) { c[o].help += n; c[o].helpers[e.t] = (c[o].helpers[e.t] ?? 0) + n; } }
  return c;
};
export const ledger = (list, T, now = Date.now()) => count(list, T, 28, now);
const byExercise = (list) => { const m = new Map(); for (const w of [...list].reverse()) for (const e of w.ex) { const s = lifted(e); if (s.length) { if (!m.has(e.id)) m.set(e.id, { id: e.id, t: e.t, runs: [] }); m.get(e.id).runs.push({ at: +new Date(w.start_time), sets: s, all: e.s }); } } return [...m.values()]; };
const perjuries = (list, from = 0) => list.filter((w) => +new Date(w.start_time) > from).flatMap((w) => w.ex.flatMap((e) => { const s = lifted(e); for (let i = 0; i < s.length - 1; i++) if (s[i].e === 10 && s[i].kg && s[i].r && (assisted(e.t) ? s[i + 1].kg <= s[i].kg : s[i + 1].kg >= s[i].kg) && s[i + 1].r >= s[i].r) return [{ t: e.t, id: e.id, date: w.start_time, a: s[i], b: s[i + 1] }]; return []; }));
const BIG = /squat|bench press|deadlift|overhead press/i;

export const enough = (list) => list.length >= 6 && Date.now() - new Date(list.at(-1).start_time) > 27 * DAY;
export function docket(list, T, { excused = {}, now = Date.now() } = {}) {
  if (!list.length) return [];
  const L = ledger(list, T, now), ever = count(list, T, 1e5, now), cases = [], ex = byExercise(list), free = (k) => !(excused[k] && +new Date(excused[k]) > now), first = +new Date(list.at(-1).start_time);
  const top = Object.entries(L).filter(([m]) => m !== 'cardio').sort((a, b) => b[1].sets - a[1].sets)[0], total = Object.entries(L).reduce((a, [m, x]) => a + (m === 'cardio' ? 0 : x.sets), 0), file = (c) => { if (free(c.key)) cases.push(c); };
  for (const m of Object.keys(MUSCLES)) {
    const last = ever[m].last, d = last ? Math.floor((now - last) / DAY) : Math.floor((now - first) / DAY); if (d < 28 || now - (ever[m].own ?? 0) < 28 * DAY || total < 12 || (!last && QUIET.includes(m))) continue;
    const was = ONE.has(m) ? 'was' : 'were', h = L[m], heart = m === 'cardio';
    file({ id: `abandonment:${m}`, key: m, type: 'abandonment', who: m, title: `${MUSCLES[m]} v. You`, charge: 'Abandonment', brief: heart ? `No cardio in ${d} days` : last ? `No direct set in ${d} days` : `Not one direct set in ${since(d)} of training`, weight: last ? Math.min(95, 45 + d / 3) - (h.help >= 8 ? 25 : 0) : 50 - (h.help >= 8 ? 10 : 0),
      says: { calves: 'We carry you to the gym. We stand there while you train everybody else. Then we carry you home.', hamstrings: 'You cannot see us in the mirror, so you decided we do not exist.', abdominals: 'You asked for us in January. We have been waiting ever since.', glutes: 'You sat on us for eight hours today. That does not count as a session.', triceps: 'We are two thirds of your arm. The biceps got a birthday card.', biceps: 'We used to be close. There was a mirror. There were curls.', traps: 'We hold up your head, Your Honour. All day. For free.', chest: 'It is Monday somewhere. We checked.', shoulders: 'Every bag. Every coat. Every grudge. We carry it all.', forearms: 'We open every jar in that house.', lats: 'We could have been wings.', upper_back: 'I am behind you. I have always been behind you. You never turned around.', lower_back: 'I only get mentioned when something hurts.', quadriceps: 'We heard the words "leg day" once. Then the treadmill was occupied, and you went home.', adductors: 'We are the inner thigh. We hold your legs together. Right now, we are barely holding it together.', abductors: 'We keep your hips level with every step. You thought it was the shoes.', neck: 'I carry your head all day. It spends most of that time looking down at a phone.', cardio: 'I have worked every second since before you were born. You got out of breath tying a shoe.' }[m],
      exhibits: [last ? `Last ${heart ? 'cardio session' : 'direct set'}: ${new Date(last).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}. That is ${d} days ago.` : `Direct sets for ${name(m)} in the whole log: 0.`, `${MUSCLES[top[0]]} got ${pl(top[1].sets, 'set')} in the past four weeks. ${heart ? 'The heart' : MUSCLES[m]} got ${heart ? 'no cardio' : 0}.`],
      help: h.help, helper: Object.entries(h.helpers).sort((a, b) => b[1] - a[1])[0] ?? null, days: d, muscles: [m], was });
  }
  const back = BACK.reduce((a, m) => a + L[m].sets, 0);
  for (const [k, fav, favSets, poor, poorSets, says, train] of [['back', 'chest', L.chest.sets, 'upper_back', back, 'The chest is in every photo. I am in none. Nobody asks who holds the shoulders back.', BACK], ['hams', 'quadriceps', L.quadriceps.sets, 'hamstrings', L.hamstrings.sets, 'We share a leg. We do not share a schedule.', ['hamstrings']], ['tris', 'biceps', L.biceps.sets, 'triceps', L.triceps.sets, 'We push the door open. The biceps walk through it.', ['triceps']]])
    if (favSets >= 16 && favSets >= poorSets * 1.8 && poorSets > 0) file({ id: `favouritism:${k}`, key: `fav-${k}`, type: 'favouritism', who: poor, title: `${k === 'back' ? 'Back' : MUSCLES[poor]} v. You`, charge: 'Favouritism', brief: `${MUSCLES[fav]} ${favSets} sets, ${k === 'back' ? 'back' : name(poor)} ${poorSets}`, weight: 45 + Math.min(30, (favSets / poorSets) * 8), says, exhibits: [`Past four weeks: ${pl(favSets, 'set')} for ${name(fav)}, ${pl(poorSets, 'set')} for ${k === 'back' ? 'the whole back' : name(poor)}.`, `That is ${(favSets / poorSets).toFixed(1)} to 1.`], muscles: train, fav });
  const legs = LEGS.reduce((a, m) => a + L[m].sets, 0), leg = ex.flatMap((e) => (mains(about(T, e)).some((m) => LEGS.includes(m)) ? e.runs.map((r) => r.at) : [])), lastLeg = leg.length ? Math.max(...leg) : null;
  if (total >= 40 && legs / total < 0.2) file({ id: 'legday', key: 'legday', type: 'legday', who: 'quadriceps', title: 'Legs v. You', charge: 'Skipping leg day', brief: `${Math.round((legs / total) * 100)}% of your sets were for legs`, weight: 82, says: 'There are four of us down here, Your Honour. We share one session and a foam roller.', exhibits: [`Past four weeks: ${total} sets. For legs: ${legs}.`, lastLeg ? `Days since the last leg exercise: ${Math.floor((now - lastLeg) / DAY)}.` : 'Leg exercises in the whole log: 0.'], muscles: ['quadriceps', 'hamstrings', 'calves'] });
  const p = perjuries(list, now - 120 * DAY);
  if (p.length) { const x = p[0]; file({ id: 'perjury', key: 'perjury', type: 'perjury', who: 'squat', title: `The Truth v. You`, charge: 'Perjury', brief: `RPE 10, then ${x.b.r > x.a.r ? 'more' : 'the same'} reps`, weight: 60 + Math.min(20, p.length * 3), says: 'RPE 10 means nothing was left. Then something was left.', exhibits: [`${x.t}, ${new Date(x.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}: ${kg(x.a.kg)} for ${x.a.r}, logged as RPE 10.`, `The very next set: ${kg(x.b.kg)} for ${x.b.r}.`, ...(p.length > 1 ? [`This happened in ${p.length} exercises in the past four months.`] : [])], muscles: [] }); }
  const bare = ex.filter((e) => BIG.test(e.t)).map((e) => ({ e, runs: e.runs.filter((r) => now - r.at < 90 * DAY && r.sets.some((s) => s.kg)) })).filter(({ runs }) => runs.length >= 4 && runs.every((r) => !r.all.some((s) => s.t === 'w') && r.sets[0].kg >= Math.max(...r.sets.map((s) => s.kg ?? 0)) * 0.9)).sort((a, b) => b.runs.length - a.runs.length)[0];
  if (bare) file({ id: `warmup:${bare.e.id}`, key: 'warmup', type: 'warmup', who: 'barbell', title: `${bare.e.t.replace(/ \(.*/, '')} v. You`, charge: 'Withholding evidence', brief: `${bare.runs.length} sessions, no warm-up set logged`, weight: 48, says: 'You walked in, loaded the bar and lifted. No hello. Not even with the empty bar.', exhibits: [`${bare.e.t}: ${bare.runs.length} sessions in 90 days. Warm-up sets in the log: 0.`, `First set of the last session: ${kg(bare.runs.at(-1).sets[0].kg)}.`], muscles: [], exId: bare.e.id, exT: bare.e.t });
  const flat = ex.map((e) => { const best = (r) => (assisted(e.t) ? Math.min : Math.max)(...r.sets.map((s) => s.kg ?? 0)), w = best(e.runs.at(-1)); let i = e.runs.length; while (i > 0 && w && best(e.runs[i - 1]) === w) i--; const run = e.runs.slice(i), span = run.length ? (run.at(-1).at - run[0].at) / DAY : 0; return { e, w, run, span }; }).filter((f) => f.w && f.run.length >= 8 && f.span >= 70 && now - f.run.at(-1).at < 30 * DAY).sort((a, b) => b.span - a.span)[0];
  if (flat) file({ id: `monotony:${flat.e.id}`, key: `mono-${flat.e.id}`, type: 'monotony', who: 'dumbbell', title: `${flat.e.t.replace(/ \(.*/, '')} v. You`, charge: 'Copy and paste', brief: `${kg(flat.w)} for ${since(Math.round(flat.span))}`, weight: 50 + Math.min(20, flat.span / 12), says: `I have been ${kg(flat.w)} for so long that the other weights call me "the usual".`, exhibits: [`${flat.e.t}: ${assisted(flat.e.t) ? 'help' : 'top weight'} ${kg(flat.w)} in ${flat.run.length} sessions in a row.`, `First time: ${new Date(flat.run[0].at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.`], muscles: [], exId: flat.e.id, exT: flat.e.t, kg: flat.w, reps: Math.max(...flat.run.slice(-4).flatMap((r) => r.sets.map((s) => s.r ?? 0))) });
  const lost = ex.filter((e) => e.runs.length >= 5 && MUSCLES[T[e.id]?.m] && T[e.id].m !== 'cardio' && now - e.runs.at(-1).at > 60 * DAY && !cases.some((c) => c.type === 'abandonment' && c.who === T[e.id].m)).sort((a, b) => b.runs.length - a.runs.length)[0];
  if (lost) { const d = Math.floor((now - lost.runs.at(-1).at) / DAY); file({ id: `missing:${lost.id}`, key: `miss-${lost.id}`, type: 'missing', who: T[lost.id].m, title: `The case of ${lost.t.replace(/ \(.*/, '')}`, charge: 'Missing exercise', brief: `Last seen ${d} days ago`, weight: 42 + Math.min(15, d / 20), says: 'We had a routine. One day the page was turned, and nobody said goodbye.', exhibits: [`${lost.t}: done in ${lost.runs.length} sessions.`, `Last seen on ${new Date(lost.runs.at(-1).at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.`], muscles: [], exId: lost.id, exT: lost.t }); }
  const gone = Math.floor((now - new Date(list[0].start_time)) / DAY);
  if (gone >= 12) file({ id: 'desertion', key: 'desertion', type: 'desertion', who: 'kettlebell', title: 'The Gym v. You', charge: 'Desertion', brief: `Last workout ${gone} days ago`, weight: 70 + Math.min(20, gone / 5), says: 'Your towel is still here. So is your padlock. We were worried.', exhibits: [`Last workout in the log: ${gone} days ago.`], muscles: [], days: gone });
  const long = list.filter((w) => now - new Date(w.start_time) < 60 * DAY && new Date(w.end) - new Date(w.start_time) > 135 * 6e4 && new Date(w.end) - new Date(w.start_time) < 6 * 36e5)[0];
  if (long) { const min = Math.round((new Date(long.end) - new Date(long.start_time)) / 6e4), sets = long.ex.reduce((a, e) => a + lifted(e).length, 0); file({ id: `hostage:${long.id}`, key: 'hostage', type: 'hostage', who: 'bench', title: 'The Bench v. You', charge: 'Holding a bench hostage', brief: `${pl(sets, 'set')} in ${Math.floor(min / 60)} h ${min % 60} min`, weight: 46, says: 'A person asked how many sets you had left. You said two. That was at seven o’clock.', exhibits: [`“${long.title}”: ${Math.floor(min / 60)} h ${min % 60} min.`, `Working sets: ${sets}. One every ${Math.round(min / Math.max(1, sets))} minutes.`], muscles: [] }); }
  return cases.sort((a, b) => b.weight - a.weight).filter((c, i, all) => c.type !== 'abandonment' || all.slice(0, i).filter((x) => x.type === 'abandonment').length < 3).slice(0, 7).map((c) => { const v = roll(c.id, now), more = SAYS[c.type === 'abandonment' ? c.who : c.type === 'favouritism' ? c.id.split(':')[1] : c.type] ?? [], n = v % (more.length + 1); return { ...c, v, says: n ? more[n - 1] : c.says }; });
}

/* ---------- pleas ---------- */
// Which joke a case gets. It depends on the case and the week, and is saved with the verdict, so it never changes afterwards.
const roll = (id, now) => { let h = 2166136261; for (const c of `${id}${Math.floor(now / (7 * DAY))}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h ^ (h >>> 15)) >>> 0) % 5040 + 1; };
const lines = (plea, c) => (plea === 'guilty' ? GUILTY : plea === 'deny' ? DENY[c.type] : c.type === 'abandonment' ? [...BLAME.abandonment, ...(OWN[c.who] ?? []), ...(OWN[c.who] ?? [])] : BLAME[c.type]); // own excuses twice, so they come up more often
const line = (plea, c) => { const l = lines(plea, c); return l[(c.v ?? 0) % l.length]; }, say = (x, c) => (typeof x === 'function' ? x(c) : x);
export const PLEAS = { guilty: { t: (c) => line('guilty', c)[0], s: 'Shorter sentence' }, deny: { t: (c) => line('deny', c)[0], s: 'The court checks your log' }, blame: { t: (c) => line('blame', c)[0], s: 'Risky' } };
export function judge(c, plea) {
  const answer = say(line(plea, c)[1], c); if (plea === 'guilty') return { guilty: true, line: answer, harsh: 0 };
  if (plea === 'blame') return { guilty: true, harsh: 2, line: answer };
  // An honest defence: some muscles really are trained by other lifts.
  if (c.type === 'abandonment' && c.help >= 8 && c.helper) return { guilty: false, harsh: 0, line: `${c.helper[0]} takes the stand. ${MUSCLES[c.who]} helped in ${pl(c.help, 'set')} in the past four weeks. The court is embarrassed.` };
  if (['warmup', 'hostage'].includes(c.type)) return { guilty: false, harsh: 0, line: answer };
  return { guilty: true, harsh: 1, line: answer ?? (c.who === 'cardio' ? 'The court searched four weeks and found no cardio. Running late does not count as running.' : c.help ? `${MUSCLES[c.who]} helped in ${pl(c.help, 'set')} in four weeks. That is an errand, not a job.` : `The court searched every exercise in four weeks. ${MUSCLES[c.who]} ${c.was} in none of them.`) };
}

/* ---------- sentences ---------- */
const LIKE = { chest: /bench press|push up|fly/i, shoulders: /lateral raise|overhead press|shoulder press/i, triceps: /pushdown|extension/i, biceps: /curl/i, forearms: /wrist curl/i, lats: /pulldown|pull up/i, upper_back: /row/i, traps: /shrug/i, lower_back: /back extension/i, abdominals: /crunch|plank|leg raise/i, glutes: /hip thrust|glute bridge/i, quadriceps: /leg press|squat|lunge|leg extension/i, hamstrings: /leg curl|romanian/i, calves: /calf raise|calf press/i, adductors: /adduct|copenhagen/i, abductors: /abduct/i, neck: /neck/i, cardio: /treadmill|cycling|bike|running|walking|rowing/i };
export function options(m, list, T) {
  const used = {}; for (const w of list) for (const e of w.ex) used[e.id] = (used[e.id] ?? 0) + 1;
  const fit = Object.entries(T).filter(([, t]) => mains(t).includes(m) && !t.gone && (m === 'cardio' || ['weight_reps', 'reps_only', 'bodyweight_reps', 'bodyweight_weighted', 'bodyweight_assisted', 'weighted_bodyweight', 'assisted_bodyweight', 'bodyweight_assisted_reps', 'duration', 'weight_duration', 'short_distance_weight'].includes(t.k)));
  // First what a study supports, then what this person already does.
  return fit.sort(([a, x], [b, y]) => backed(m, y.t) - backed(m, x.t) || (used[b] ?? 0) - (used[a] ?? 0) || LIKE[m].test(y.t) - LIKE[m].test(x.t) || y.c - x.c || x.t.localeCompare(y.t)).map(([id, t]) => ({ id, t: t.t, k: t.k }));
}
// What one set of a sentence asks for, by type of exercise.
export const amount = (e) => (e.secs ? `${e.secs / 60} min` : `${e.sets} × ${/duration/.test(e.k ?? '') ? '30 s' : /distance/.test(e.k ?? '') ? '20 m' : e.reps}`);
export function sentence(c, v, list, T) {
  const n = 2 + v.harsh, ex = (id, sets, x = {}) => ({ id, t: T[id].t, k: T[id].k, sets, ...x });
  if (c.who === 'cardio' && c.type === 'abandonment') { const o = options('cardio', list, T)[0]; return { text: `${pl(n, 'cardio session')} of about 20 minutes, within two weeks.`, ex: o ? [ex(o.id, 1, { m: 'cardio', secs: 1200 })] : [], need: n, days: 14 }; }
  if (c.muscles.length) { const e = c.muscles.map((m) => ({ m, o: options(m, list, T)[0] })).filter((x) => x.o).map(({ m, o }) => ex(o.id, n, { m, reps: 10 })); return { text: `${pl(n, 'set')} ${c.muscles.length > 1 ? 'for each of them' : `for ${name(c.muscles[0])}`}, within two weeks.`, ex: e, need: n * Math.min(e.length || 1, c.muscles.length), days: 14 }; }
  if (c.type === 'missing' && T[c.exId]) return { text: `A reunion: ${pl(n, 'set')} of ${c.exT}, within two weeks.`, ex: [ex(c.exId, n, { reps: 10 })], need: n, days: 14 };
  if (c.type === 'monotony' && T[c.exId]) return { text: `One small change to ${c.exT}: ${assisted(c.exT) ? 'a little less help from the machine' : 'a little more weight'}${c.reps ? `, or more than ${c.reps} reps with ${kg(c.kg)}${assisted(c.exT) ? ' of help' : ''}` : ''}.`, ex: [ex(c.exId, 3, { reps: Math.min(30, c.reps + 1), kg: c.kg })], days: 21 };
  if (c.type === 'perjury') return { text: 'Three workouts without a false RPE 10.', ex: [], days: 21 };
  if (c.type === 'warmup' && T[c.exId]) return { text: `Log at least one warm-up set in your next session of ${c.exT}.`, ex: [], days: 21 };
  if (c.type === 'desertion') return { text: `Report to the gym ${v.harsh ? 'three' : 'two'} times in two weeks. Any workout counts.`, ex: [], need: v.harsh ? 3 : 2, days: 14 };
  return { text: 'Finish one workout in under 90 minutes. Offer the bench to somebody.', ex: [], days: 21 };
}
// Has the sentence been served? Read from workouts logged after the verdict.
export function served(v, list, T) {
  const after = list.filter((w) => +new Date(w.start_time) > +new Date(v.at)), c = v.c, of = (id) => after.flatMap((w) => w.ex.filter((e) => e.id === id)), out = (done, need, unit) => ({ done: Math.min(done, need), need, ok: done >= need, unit });
  if (c.muscles[0] === 'cardio') return out(after.filter((w) => w.ex.some((e) => T[e.id]?.m === 'cardio' && lifted(e).length)).length, v.s.need, 'sessions');
  if (c.muscles.length) { const each = v.s.need / c.muscles.length, got = c.muscles.map((m) => Math.min(each, after.reduce((a, w) => a + w.ex.filter((e) => mains(about(T, e)).includes(m)).reduce((b, e) => b + lifted(e).length, 0), 0))); return out(Math.floor(got.reduce((a, b) => a + b, 0)), v.s.need, 'sets'); }
  if (c.type === 'missing') return out(of(c.exId).reduce((a, e) => a + lifted(e).length, 0), v.s.need, 'sets');
  if (c.type === 'monotony') return out(of(c.exId).some((e) => lifted(e).some((s) => (assisted(c.exT) ? s.kg != null && s.kg < c.kg : s.kg > c.kg) || (s.kg === c.kg && s.r > c.reps))) ? 1 : 0, 1, 'change');
  if (c.type === 'perjury') { const bad = perjuries(after); const from = bad.length ? Math.max(...bad.map((x) => +new Date(x.date))) : 0; return out(after.filter((w) => +new Date(w.start_time) > from).length, 3, 'workouts'); }
  if (c.type === 'warmup') return out(of(c.exId).some((e) => e.s.some((s) => s.t === 'w')) ? 1 : 0, 1, 'warm-up');
  if (c.type === 'desertion') return out(after.length, v.s.need, 'workouts');
  return out(after.some((w) => new Date(w.end) - new Date(w.start_time) < 90 * 6e4) ? 1 : 0, 1, 'workout');
}
// Cases already judged stay off the list while the sentence runs, and for four weeks after.
export const open = (cases, verdicts, now = Date.now()) => cases.filter((c) => !verdicts.some((v) => v.c.id === c.id && now - new Date(v.at) < 42 * DAY));
export const mood = (m, L, ever) => (!L[m].sets && !L[m].help ? 'cry' : L[m].sets < 4 ? (L[m].help >= 12 ? 'meh' : 'angry') : L[m].sets >= 24 ? 'smug' : 'ok');
