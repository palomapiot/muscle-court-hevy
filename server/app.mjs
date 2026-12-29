import './port.mjs'; // default-port
import { fileURLToPath } from 'node:url'; import { randomUUID } from 'node:crypto';
import { createApp, fail, saveRoutine } from './core.mjs'; import { store } from './db.mjs'; import { seed } from './mock.mjs';
import { docket, judge, sentence, open, PLEAS, options } from '../public/court.js';
const get = (u, id) => (u.verdicts ?? []).find((v) => v.id === id) ?? (() => { throw fail(404, 'That verdict no longer exists.'); })();
export const app = createApp({ name: 'Muscle Court', seed, extra: (u) => ({ verdicts: u.verdicts ?? [], excused: u.excused ?? {} }), routes: {
  // The case is built again here from the stored log, so a verdict can only hold real numbers.
  'POST /api/plea': (u, b) => {
    const list = store.workouts(u.id), T = u.templates ?? {}, c = open(docket(list, T, { excused: u.excused }), u.verdicts ?? []).find((x) => x.id === b.id); if (!c) throw fail(409, 'That case is closed. Look at the docket again.');
    if (!Object.hasOwn(PLEAS, b.plea)) throw fail(400, 'Choose a plea.'); const v = judge(c, b.plea);
    store.patchUser(u.id, { verdicts: [{ id: randomUUID(), at: new Date().toISOString(), plea: b.plea, c, ...v, s: v.guilty ? sentence(c, v, list, T) : null }, ...(u.verdicts ?? [])].slice(0, 100) }); },
  // We store that a case is excused, never the reason.
  'POST /api/excuse': (u, b) => { const c = docket(store.workouts(u.id), u.templates ?? {}, { excused: u.excused }).find((x) => x.id === b.id); if (!c) throw fail(409, 'That case is closed.'); store.patchUser(u.id, { excused: { ...u.excused, [c.key]: new Date(Date.now() + 56 * 864e5).toISOString() } }); },
  'DELETE /api/excuse': (u, b) => { const e = { ...u.excused }; delete e[String(b.key)]; store.patchUser(u.id, { excused: e }); },
  'POST /api/sentence': async (u, b) => {
    const v = get(u, b.id); if (!v.s?.ex.length) throw fail(400, 'This sentence has no exercises.'); const list = store.workouts(u.id), T = u.templates ?? {};
    const ex = v.s.ex.map((e, i) => { const want = b.ids?.[i]; if (!want || want === e.id) return e; const o = e.m && options(e.m, list, T).find((x) => x.id === want); if (!o) throw fail(400, 'Choose an exercise from the list.'); return { ...e, id: o.id, t: o.t, k: o.k }; });
    await saveRoutine(u, { title: `Sentence: ${v.c.charge}`, notes: `${v.c.title}. ${v.s.text}`, exercises: ex.map((e) => ({ id: e.id, rest: 90, sets: Array.from({ length: e.sets }, () => (e.secs ? { s: e.secs } : e.k === 'duration' ? { s: 30 } : { r: e.reps, kg: e.kg ?? null })) })) });
    const now = store.user(u.id); store.patchUser(u.id, { verdicts: now.verdicts.map((x) => (x.id === v.id ? { ...x, s: { ...x.s, ex }, sent: new Date().toISOString() } : x)) }); },
  'DELETE /api/verdict': (u, b) => { get(u, b.id); store.patchUser(u.id, { verdicts: u.verdicts.filter((v) => v.id !== b.id) }); },
} });
export const server = app.server;
if (process.argv[1] === fileURLToPath(import.meta.url)) app.listen();
