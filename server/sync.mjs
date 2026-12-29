import { store } from './db.mjs';
import { clientFor } from './hevy.mjs';
const running = new Map();
export const isSyncing = (id) => running.has(id);
export async function templates(userId, need = [], force = false) {
  let known = store.user(userId).templates ?? null;
  if (known && !force && need.every((id) => known[id])) return known;
  known = {}; const client = clientFor(store.user(userId));
  for (let p = 1, n = 1; p <= n; p++) { const r = await client.templates(p); n = r.page_count ?? 1; for (const t of r.exercise_templates) known[t.id] = { t: t.title, m: t.primary_muscle_group ?? null, o: t.secondary_muscle_groups ?? [], k: t.type ?? null, c: !!t.is_custom }; }
  for (const id of need) known[id] ??= { t: '', m: null, o: [], k: null, c: true };
  store.patchUser(userId, { templates: known }); return known;
}
// Keeps only what the app counts: names, times and numbers. Descriptions, photos and private notes are dropped here, before anything is stored.
export const slim = (w, notes = false) => ({ id: w.id, title: w.title ?? '', start_time: w.start_time, end: w.end_time,
  ex: (w.exercises ?? []).map((e) => ({ id: e.exercise_template_id, t: e.title, ...(notes && { n: notes(e) }), s: (e.sets ?? []).map((s) => ({ t: s.type === 'warmup' ? 'w' : s.type === 'dropset' ? 'd' : s.type === 'failure' ? 'f' : 'n', kg: s.weight_kg ?? null, r: s.reps ?? null, s: s.duration_seconds ?? null, m: s.distance_meters ?? null, e: s.rpe ?? null, c: s.custom_metric ?? null })) })) });
let pickNotes = false; export const keepNotes = (f) => { pickNotes = f; };
export async function keep(userId, workouts) {
  if (!workouts.length || !store.user(userId)) return;
  await templates(userId, [...new Set(workouts.flatMap((w) => (w.exercises ?? []).map((e) => e.exercise_template_id)))]);
  if (store.user(userId)) for (const w of workouts) store.saveWorkout(userId, slim(w, pickNotes));
}
// The first read can be long. It remembers its page, so it can stop at `until` and go on in the next request.
export function sync(userId, until = Infinity) {
  if (running.has(userId)) return running.get(userId);
  const job = (async () => {
    const u = store.user(userId), client = clientFor(u), began = new Date().toISOString();
    if (!u.syncedAt) {
      const first = u.syncStart ?? began;
      for (let p = u.syncPage ?? 1, n = p; p <= n; p++) { if (p > (u.syncPage ?? 1) && Date.now() > until) return; const r = await client.workouts(p); n = r.page_count ?? 1; await keep(userId, r.workouts ?? []); store.patchUser(userId, { syncStart: first, syncPage: p + 1, syncError: null }); }
      store.patchUser(userId, { syncedAt: first, syncPage: null, syncStart: null, syncError: null }); return;
    } else {
      const seen = new Set(), updated = [];
      for (let p = 1, n = 1; p <= n; p++) {
        const r = await client.events(u.syncedAt, p); n = r.page_count ?? 1;
        for (const e of r.events ?? []) { const id = e.workout?.id ?? e.id; if (seen.has(id)) continue; seen.add(id); if (e.type === 'deleted') store.deleteWorkout(userId, id); else updated.push(e.workout); }
      }
      await keep(userId, updated);
    }
    store.patchUser(userId, { syncedAt: began, syncError: null });
  })().catch((e) => { if (store.user(userId)) store.patchUser(userId, { syncError: e.status === 429 ? 'Hevy is busy. We will try again in a few minutes.' : 'We could not reach Hevy just now.' }); throw e; }).finally(() => running.delete(userId));
  running.set(userId, job); return job;
}
