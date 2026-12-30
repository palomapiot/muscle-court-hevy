// The routine editor: exercises, sets and rest, as in Hevy. Nothing reaches Hevy until the person confirms.
import { html, useState, useEffect, useRef, api, I, ICON, Top, Dialog, Select, NumIn, plural } from './ui.js';
import { MUSCLES } from './court.js';
import * as R from './routine.js';
const X = 'M6 6l12 12M18 6 6 18', UP = 'M6 15l6-6 6 6', DOWN = 'M6 9l6 6 6-6', PLUS = 'M12 5v14M5 12h14', FIND = 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4 4';
const rest = (s) => (!s ? 'No rest timer' : s < 60 ? `${s} s rest` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''} rest`);
export const muscle = (m) => (m === 'cardio' ? 'Cardio' : MUSCLES[m] ?? (m ? m.charAt(0).toUpperCase() + m.slice(1).replace(/_/g, ' ') : 'Other'));

function Picker({ st, have, onAdd, onClose }) {
  const [q, setQ] = useState(''), [m, setM] = useState(''), [on, setOn] = useState([]);
  const [all] = useState(() => { const used = {}; for (const w of st.workouts) for (const e of w.ex) used[e.id] = (used[e.id] ?? 0) + 1; return Object.entries(st.templates).filter(([, t]) => t.t && !t.gone).map(([id, t]) => ({ id, ...t, n: used[id] ?? 0 })).sort((a, b) => b.n - a.n || a.t.localeCompare(b.t)); });
  const words = q.toLowerCase().split(/\s+/).filter(Boolean), list = all.filter((t) => (!m || (t.m ?? '') === m) && words.every((w) => t.t.toLowerCase().includes(w))), groups = [...new Set(all.map((t) => t.m).filter(Boolean))].sort((a, b) => muscle(a).localeCompare(muscle(b))), room = R.MAX_EX - have.length;
  return html`<${Dialog} title="Add exercises" onClose=${onClose}><div class="search">${I(FIND)}<input type="search" aria-label="Search exercises" placeholder="Search exercises" value=${q} onInput=${(e) => setQ(e.target.value)}/></div>
    <${Select} label="Muscle" value=${m} onChange=${setM} options=${[['', 'All muscles'], ...groups.map((g) => [g, muscle(g)])]}/>
    <div class="picks">${list.map((t) => { const there = have.includes(t.id), sel = on.includes(t.id); return html`<button key=${t.id} class="pickrow" aria-pressed=${sel} disabled=${there || (!sel && on.length >= room)} onClick=${() => setOn(sel ? on.filter((x) => x !== t.id) : [...on, t.id])}><span class="grow"><b>${t.t}</b><span class="soft small">${muscle(t.m)}${t.c ? ', custom' : ''}${there ? ', already in the routine' : t.n ? `, in ${plural(t.n, 'workout')}` : ''}</span></span><span class="mark">${sel && I(ICON.check)}</span></button>`; })}${!list.length && html`<p class="soft center">No exercise with that name. You can create your own in Hevy, then press “Update now” in Profile.</p>`}</div>
    <button class="btn main" disabled=${!on.length} onClick=${() => onAdd(on)}>${on.length ? `Add ${plural(on.length, 'exercise')}` : 'Choose exercises'}</button><button class="btn" onClick=${onClose}>Cancel</button><//>`;
}

export function Builder({ app }) {
  const { st } = app, T = st.templates, [d, setD] = useState(() => R.clean(st.draft, T)), [pick, setPick] = useState(false), [ask, setAsk] = useState(false), [busy, setBusy] = useState(false), [wrong, setWrong] = useState(null), s = useRef({ d, timer: 0, dirty: false, queue: Promise.resolve() }).current;
  // Changes are saved one after another, so an older one can never replace a newer one.
  const flush = () => { clearTimeout(s.timer); if (!s.dirty) return s.queue; s.dirty = false; const now = s.d; return (s.queue = s.queue.then(() => api('/api/draft', 'POST', now)).catch(() => app.toast('Your last change was not saved. Check your connection.'))); };
  const change = (n) => { s.d = n; s.dirty = true; setD(n); setWrong(null); app.setSt({ draft: n }); clearTimeout(s.timer); s.timer = setTimeout(flush, 600); };
  useEffect(() => { const hide = () => document.visibilityState === 'hidden' && flush(); document.addEventListener('visibilitychange', hide); return () => { document.removeEventListener('visibilitychange', hide); flush(); }; }, []);
  const edit = (i, p) => change({ ...s.d, ex: s.d.ex.map((e, j) => (j === i ? { ...e, ...p } : e)) }), sets = (i, f) => edit(i, { sets: f(s.d.ex[i].sets) }), move = (i, by) => { const ex = [...s.d.ex]; [ex[i], ex[i + by]] = [ex[i + by], ex[i]]; change({ ...s.d, ex }); };
  const total = d.ex.reduce((a, e) => a + e.sets.length, 0), title = d.title.trim() || R.TITLE;
  const create = async () => { setBusy(true); await flush(); const good = await app.run(() => api('/api/routine', 'POST', s.d), `“${title}” is in Hevy`); setBusy(false); setAsk(false); if (good) app.close(); };
  return html`<${Top} title="Create routine" onBack=${app.close}/><div class="wrap page">
    <div class="card"><label class="soft small" for="rt">Routine name</label><input id="rt" class="text" maxlength="80" placeholder=${R.TITLE} value=${d.title} onInput=${(e) => change({ ...s.d, title: e.target.value })}/></div>
    ${!d.ex.length && html`<div class="card center"><h2>No exercises yet</h2><p class="soft">Add them here, or press “Add to new routine” at the end of a case.</p></div>`}
    ${d.ex.map((e, i) => { const t = T[e.id], F = R.fields(t.k), last = R.lastSets(e.id, st.workouts)?.filter((x) => x.t !== 'w').at(-1); let n = 0; return html`<div class="card" key=${e.id}><div class="row exh"><span class="grow"><b>${t.t}</b><span class="soft small">${muscle(t.m)}${last && R.describe(t.k, last) ? `. Last time: ${R.describe(t.k, last)}` : ''}</span></span>
        <button class="icon" aria-label=${`Move ${t.t} up`} disabled=${!i} onClick=${() => move(i, -1)}>${I(UP)}</button><button class="icon" aria-label=${`Move ${t.t} down`} disabled=${i === d.ex.length - 1} onClick=${() => move(i, 1)}>${I(DOWN)}</button><button class="icon" aria-label=${`Remove ${t.t}`} onClick=${() => change({ ...s.d, ex: s.d.ex.filter((_, j) => j !== i) })}>${I(X)}</button></div>
      <${Select} label=${`Rest after each set of ${t.t}`} value=${String(e.rest)} onChange=${(v) => edit(i, { rest: +v })} options=${R.RESTS.map((v) => [String(v), rest(v)])}/>
      <table class="seg sets"><thead><tr><th class="no">Set</th>${F.map((x) => html`<th>${x.name}</th>`)}<th class="no"><span class="sr">Remove</span></th></tr></thead><tbody>${e.sets.map((x, j) => { if (x.t !== 'w') n++; const at = `${t.t}, set ${j + 1}`; return html`<tr key=${j}><td><button class=${`setno ${x.t === 'w' ? 'w' : ''}`} aria-label=${`${at}: ${x.t === 'w' ? 'warm-up' : 'normal'}. Press to change`} onClick=${() => sets(i, (l) => l.map((y, k) => { if (k !== j) return y; const { t: was, ...o } = y; return was === 'w' ? o : { t: 'w', ...o }; }))}>${x.t === 'w' ? 'W' : n}</button></td>${F.map((f) => html`<td><${NumIn} label=${`${at}, ${f.name}`} placeholder="-" value=${R.show(f, x[f.f])} onValue=${(v) => sets(i, (l) => l.map((y, k) => (k === j ? { ...y, [f.f]: v === null ? null : v * f.by } : y)))}/></td>`)}<td><button class="icon" aria-label=${`Remove ${at}`} disabled=${e.sets.length === 1} onClick=${() => sets(i, (l) => l.filter((_, k) => k !== j))}>${I(X)}</button></td></tr>`; })}</tbody></table>
      <button class="btn" disabled=${e.sets.length >= R.MAX_SETS} onClick=${() => sets(i, (l) => [...l, { ...l.at(-1) }])}>${I(PLUS)}Add set</button></div>`; })}
    ${d.ex.length > 0 && html`<p class="soft small">Press a set number to make it a warm-up, shown as W.</p>`}
    <button class=${`btn big-btn ${d.ex.length ? '' : 'main'}`} disabled=${d.ex.length >= R.MAX_EX} onClick=${() => setPick(true)}>${I(PLUS)}Add exercise</button>
    ${wrong && html`<p class="warn" role="alert">${wrong}</p>`}
    ${d.ex.length > 0 && html`<button class="btn main big-btn" onClick=${() => { const p = R.problem(s.d, T); setWrong(p); if (!p) setAsk(true); }}>Create routine</button>`}</div>
    ${pick && html`<${Picker} st=${st} have=${d.ex.map((e) => e.id)} onClose=${() => setPick(false)} onAdd=${(ids) => { change({ ...s.d, ex: [...s.d.ex, ...ids.map((id) => R.starter(id, T, st.workouts))] }); setPick(false); }}/>`}
    ${ask && html`<${Dialog} title=${`Create “${title}” in Hevy?`} onClose=${() => setAsk(false)}><ul class="plain">${d.ex.map((e) => html`<li key=${e.id}>${e.sets.length} × ${T[e.id].t}</li>`)}</ul><p class="soft">${plural(d.ex.length, 'exercise')}, ${plural(total, 'set')}. It appears with your other routines, where you can still change it.</p><button class="btn main" disabled=${busy} onClick=${create}>${busy ? 'Creating…' : 'Create in Hevy'}</button><button class="btn" onClick=${() => setAsk(false)}>Keep editing</button><//>`}`;
}
