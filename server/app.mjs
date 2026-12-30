import './port.mjs'; // default-port
import { fileURLToPath } from 'node:url'; import { randomUUID } from 'node:crypto';
import { createApp, fail, saveRoutine } from './core.mjs'; import { store } from './db.mjs'; import { seed } from './mock.mjs';
import { docket, judge, sentence, open, PLEAS, options } from '../public/court.js';
import { clean, problem, addSentence, TITLE, MAX_EX } from '../public/routine.js';
const get = (u, id) => (u.verdicts ?? []).find((v) => v.id === id) ?? (() => { throw fail(404, 'That verdict no longer exists.'); })();
export const app = createApp({ name: 'Muscle Court', seed, extra: (u) => ({ verdicts: u.verdicts ?? [], excused: u.excused ?? {}, draft: clean(u.draft, u.templates ?? {}) }), routes: {
  // The case is built again here from the stored log, so a verdict can only hold real numbers.
  'POST /api/plea': (u, b) => {
    const list = store.workouts(u.id), T = u.templates ?? {}, c = open(docket(list, T, { excused: u.excused }), u.verdicts ?? []).find((x) => x.id === b.id); if (!c) throw fail(409, 'That case is closed. Look at the docket again.');
    if (!Object.hasOwn(PLEAS, b.plea)) throw fail(400, 'Choose a plea.'); const v = judge(c, b.plea);
    store.patchUser(u.id, { verdicts: [{ id: randomUUID(), at: new Date().toISOString(), plea: b.plea, c, ...v, s: v.guilty ? sentence(c, v, list, T) : null }, ...(u.verdicts ?? [])].slice(0, 100) }); },
  // We store that a case is excused, never the reason.
  'POST /api/excuse': (u, b) => { const c = docket(store.workouts(u.id), u.templates ?? {}, { excused: u.excused }).find((x) => x.id === b.id); if (!c) throw fail(409, 'That case is closed.'); store.patchUser(u.id, { excused: { ...u.excused, [c.key]: new Date(Date.now() + 56 * 864e5).toISOString() } }); },
  'DELETE /api/excuse': (u, b) => { const e = { ...u.excused }; delete e[String(b.key)]; store.patchUser(u.id, { excused: e }); },
  // The routine being prepared. It stays here until the person confirms it.
  'POST /api/draft': (u, b) => { store.patchUser(u.id, { draft: clean(b, u.templates ?? {}) }); },
  'POST /api/draft/add': (u, b) => {
    const v = get(u, b.id); if (!v.s?.ex.length) throw fail(400, 'This sentence has no exercises.'); const list = store.workouts(u.id), T = u.templates ?? {}, d = clean(u.draft, T);
    const ex = v.s.ex.map((e, i) => { const want = b.ids?.[i]; if (!want || want === e.id) return e; const o = e.m && options(e.m, list, T).find((x) => x.id === want); if (!o) throw fail(400, 'Choose an exercise from the list.'); return { ...e, id: o.id, t: o.t, k: o.k }; });
    if (!ex.every((e) => Object.hasOwn(T, e.id))) throw fail(400, 'That exercise is no longer in your Hevy library.'); if (new Set([...d.ex, ...ex].map((e) => e.id)).size > MAX_EX) throw fail(400, `A routine can have up to ${MAX_EX} exercises here. Create this one first.`);
    store.patchUser(u.id, { draft: addSentence(d, ex, T), verdicts: u.verdicts.map((x) => (x.id === v.id ? { ...x, s: { ...x.s, ex } } : x)) }); },
  'POST /api/routine': async (u, b) => {
    const T = u.templates ?? {}, d = clean(b, T), bad = problem(d, T), title = d.title.trim() || TITLE; if (bad) throw fail(400, bad);
    await saveRoutine(u, { title, notes: 'Made with Muscle Court.', exercises: d.ex.map((e) => ({ id: e.id, rest: e.rest, sets: e.sets })) });
    const now = store.user(u.id), ids = new Set(d.ex.map((e) => e.id)); store.patchUser(u.id, { draft: null, verdicts: (now.verdicts ?? []).map((x) => (x.s?.ex.length && !x.sent && x.s.ex.every((e) => ids.has(e.id)) ? { ...x, sent: new Date().toISOString(), routine: title } : x)) }); },
  'DELETE /api/verdict': (u, b) => { get(u, b.id); store.patchUser(u.id, { verdicts: u.verdicts.filter((v) => v.id !== b.id) }); },
} });
export const server = app.server;
if (process.argv[1] === fileURLToPath(import.meta.url)) app.listen();
