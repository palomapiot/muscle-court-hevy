import { html, useState, useMemo, useEffect, useRef, api, I, ICON, Top, Gone, Dialog, Refs, Select, day, plural, shareImage, wrapText, mount } from './ui.js';
import * as C from './court.js';
import { svg, picture } from './art.js';
import { science, REFS } from './science.js';
const Art = ({ who, mood, size = 64, label }) => html`<span class="art" role=${label ? 'img' : undefined} aria-label=${label} style="width:${size}px;height:${size}px" dangerouslySetInnerHTML=${{ __html: svg(who, mood, size) }}></span>`;
const useCourt = (st) => useMemo(() => { const all = C.docket(st.workouts, st.templates, { excused: st.excused }); return { cases: C.open(all, st.verdicts), L: C.ledger(st.workouts, st.templates) }; }, [st.workouts, st.templates, st.verdicts, st.excused]);
const face = (c) => (['perjury', 'legday'].includes(c.type) ? 'angry' : c.type === 'missing' || c.type === 'desertion' ? 'cry' : c.type === 'abandonment' && c.days > 60 ? 'cry' : 'angry');
const status = (v, st) => { if (!v.guilty) return ['Not guilty', 'ok']; const s = C.served(v, st.workouts, st.templates); return s.ok ? ['Served', 'ok'] : (Date.now() - new Date(v.at)) / 864e5 > v.s.days ? ['On the run', 'todo'] : [s.need > 1 ? `${s.done} of ${s.need} ${s.unit}` : 'Pending', '']; };

function Docket({ app }) {
  const { st } = app, { cases } = useCourt(st), running = st.verdicts.filter((v) => v.guilty && !C.served(v, st.workouts, st.templates).ok);
  if (!C.enough(st.workouts)) return html`<div class="wrap"><h1>Muscle Court</h1><div class="card center"><${Art} who="judge" size=${120}/><h2>The court has no case yet</h2><p class="soft">It needs at least six workouts over four weeks. Keep logging in Hevy. Your muscles are taking notes.</p></div></div>`;
  return html`<div class="wrap"><div class="row between"><h1>${cases.length ? `${plural(cases.length, 'case')} against you` : 'All quiet'}</h1></div>
    ${!cases.length && html`<div class="card center"><${Art} who="judge" size=${120}/><h2>The court is at lunch</h2><p class="soft">No muscle has a complaint right now. Enjoy it. They talk to each other.</p></div>`}
    ${cases.map((c, i) => html`<button class=${`card case ${i ? '' : 'first'}`} key=${c.id} onClick=${() => app.open({ kind: 'case', id: c.id })}><${Art} who=${c.who} mood=${face(c)} size=${i ? 64 : 104}/><span class="grow"><span class="soft small">${c.charge}</span><b>${c.title}</b><span class="num">${c.brief}</span></span>${i ? I(ICON.next) : html`<span class="btn main">Enter the courtroom</span>`}</button>`)}
    ${running.length > 0 && html`<h2>Sentences to serve</h2>${running.map((v) => html`<${Verdictrow} v=${v} app=${app}/>`)}`}</div>`;
}
const Verdictrow = ({ v, app }) => { const [t, k] = status(v, app.st); return html`<button class="card case" key=${v.id} onClick=${() => app.open({ kind: 'verdict', id: v.id })}><${Art} who=${v.c.who} mood=${v.guilty ? 'meh' : 'ok'} size=${52}/><span class="grow"><b>${v.c.title}</b><span class="soft small">${v.guilty ? v.s.text : 'You walked free.'}</span><span class="soft small">${day(v.at)}</span></span><span class=${`pill ${k}`}>${t}</span></button>`; };

function Case({ app, id }) {
  const { st } = app, { cases } = useCourt(st), [c] = useState(() => cases.find((x) => x.id === id)), [step, setStep] = useState(0), [busy, setBusy] = useState(false), [ask, setAsk] = useState(false), [v, setV] = useState(null), end = useRef();
  useEffect(() => { if (step || v) end.current?.scrollIntoView({ block: 'end', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }, [step, v]);
  if (!c) return html`<${Top} title="Court" onBack=${app.close}/><div class="wrap page"><div class="card"><h2>This case is closed</h2><button class="btn" onClick=${app.close}>Back to the docket</button></div></div>`;
  const plead = async (plea) => { setBusy(true); let s; if (await app.run(async () => (s = await api('/api/plea', 'POST', { id: c.id, plea })))) setV(s.verdicts[0]); setBusy(false); };
  return html`<${Top} title=${c.title} onBack=${app.close}/><div class="wrap page court">
    <div class="line"><${Art} who="judge" size=${64}/><div class="say judge"><b>Judge Kettlebell</b><p>Order. The charge is ${c.charge.charAt(0).toLowerCase() + c.charge.slice(1)}.</p></div></div>
    <div class="line them"><div class="say"><b>${c.title.split(' v. ')[0]}</b><p>${c.says}</p></div><${Art} who=${c.who} mood=${face(c)} size=${84}/></div>
    ${step > 0 && c.exhibits.slice(0, step).map((x, i) => html`<div class="card exhibit pop" key=${i}><span class="soft small">Exhibit ${'ABC'[i]}, from your Hevy log</span><p>${x}</p></div>`)}
    ${v && html`<div class="line you pop"><div class="say"><b>You</b><p>${C.PLEAS[v.plea].t(c)}</p></div></div><div class="line pop"><${Art} who="judge" size=${64}/><div class="say judge"><b>Judge Kettlebell</b><p>${v.line}</p></div></div><${Stamp} v=${v}/><${Outcome} v=${st.verdicts.find((x) => x.id === v.id) ?? v} app=${app}/>`}
    ${!v && (step < c.exhibits.length ? html`<button class="btn main big-btn" onClick=${() => setStep(step + 1)}>${step ? 'Next exhibit' : 'Hear the evidence'}</button>` : html`<h2>How do you plead?</h2>${Object.entries(C.PLEAS).map(([k, p]) => html`<button class="card plea" disabled=${busy} onClick=${() => plead(k)}><b>${p.t(c)}</b><span class="soft small">${p.s}</span></button>`)}<button class="link" onClick=${() => setAsk(true)}>This one has a good reason</button>`)}
    <div ref=${end}></div></div>
  ${ask && html`<${Dialog} title="Excuse this case?" onClose=${() => setAsk(false)}><p>Injury, a plan, or simply your choice: the court does not ask, and we do not store a reason. This case stays away for eight weeks.</p><button class="btn main" onClick=${async () => { if (await app.run(() => api('/api/excuse', 'POST', { id: c.id }), 'Case dropped')) app.close(); }}>Drop the case</button><button class="btn" onClick=${() => setAsk(false)}>Go back</button><//>`}`;
}
// The expert witness: the studies behind a sentence.
function Expert({ v, names }) {
  const l = science(v.c, v.guilty, names); if (!l.length) return null; const refs = [...new Set(l.map((x) => x[1]).filter(Boolean))];
  return html`<details class="card expert"><summary><b>The expert witness</b><span class="soft small">Studies behind this</span></summary>${l.map(([t]) => html`<p>${t}</p>`)}<${Refs} list=${refs.map((r) => REFS[r])}/></details>`;
}
const Stamp = ({ v }) => html`<div class=${`stamp ${v.guilty ? 'bad' : 'good'}`} role="status">${v.guilty ? 'Guilty' : 'Not guilty'}</div>`;
function Outcome({ v, app }) {
  const { st } = app, [ids, setIds] = useState(() => v.s?.ex.map((e) => e.id) ?? []), [busy, setBusy] = useState(false), prog = v.guilty && C.served(v, st.workouts, st.templates);
  return html`${v.guilty && html`<div class="card"><h2>Your sentence</h2><p>${v.s.text}</p>${v.s.ex.map((e, i) => { const o = e.m ? C.options(e.m, st.workouts, st.templates) : []; return html`<div class="field"><label for=${`x${i}`}>${e.secs ? `${e.secs / 60} min` : `${e.sets} × ${e.k === 'duration' ? '30 s' : e.reps}`}${e.kg ? `, from ${e.kg} kg` : ''}</label>${o.length > 1 && !v.sent ? html`<${Select} id=${`x${i}`} value=${ids[i]} onChange=${(x) => setIds(ids.map((y, j) => (j === i ? x : y)))} options=${o.map((y) => [y.id, y.backed ? `${y.t} · studied` : y.t])}/>` : html`<b>${e.t}</b>`}</div>`; })}
      ${v.s.ex.length > 0 && (v.sent ? html`<p class="tip">The routine “Sentence: ${v.c.charge}” is in Hevy.</p>` : html`<button class="btn main" disabled=${busy} onClick=${async () => { setBusy(true); await app.run(() => api('/api/sentence', 'POST', { id: v.id, ids }), 'Routine added to Hevy'); setBusy(false); }}>Add the routine to Hevy</button>`)}
      ${prog.need > 1 && html`<div class="bar"><i style="width:${(prog.done / prog.need) * 100}%"></i></div>`}<p class="soft small">${prog.ok ? 'Served. You may go.' : `${prog.need > 1 ? `${prog.done} of ${prog.need} ${prog.unit} so far. ` : ''}The court reads your Hevy log and closes the case by itself.`}</p></div>`}
    <${Expert} v=${v} names=${v.s?.ex.map((e, i) => (e.m ? C.options(e.m, st.workouts, st.templates).find((o) => o.id === ids[i])?.t : null) ?? e.t) ?? []}/>
    <button class="btn" onClick=${async () => app.toast(await poster(v))}>${I(ICON.share)}Share the verdict</button>`;
}
function Verdict({ app, id }) {
  const v = app.st.verdicts.find((x) => x.id === id), [ask, setAsk] = useState(false); if (!v) return html`<${Gone} app=${app} title="Verdict"/>`;
  return html`<${Top} title=${v.c.title} onBack=${app.close}/><div class="wrap page"><div class="card center"><${Art} who=${v.c.who} mood=${v.guilty ? 'smug' : 'meh'} size=${120}/><span class="soft">${v.c.charge}, ${day(v.at, { day: 'numeric', month: 'long' })}</span><${Stamp} v=${v}/><p>${v.line}</p></div>
    <div class="card"><h2>The evidence</h2>${v.c.exhibits.map((x) => html`<p>${x}</p>`)}<p class="soft">You said: ${C.PLEAS[v.plea].t(v.c)}</p></div><${Outcome} v=${v} app=${app}/><button class="btn danger" onClick=${() => setAsk(true)}>Bribe the clerk</button></div>
    ${ask && html`<${Dialog} title="Make this verdict disappear?" onClose=${() => setAsk(false)}><p>It leaves your record. If the evidence is still there, the case can come back.</p><button class="btn danger" onClick=${async () => { if (await app.run(() => api('/api/verdict', 'DELETE', { id }), 'What verdict?')) app.close(); }}>Remove it</button><button class="btn" onClick=${() => setAsk(false)}>Keep it</button><//>`}`;
}
const MOOD = { cry: 'In tears', angry: 'Talking to a lawyer', meh: 'Living on scraps', ok: 'Content', smug: 'Unbearable' };
function Gallery({ app }) {
  const { L } = useCourt(app.st), rows = Object.keys(C.MUSCLES).map((m) => ({ m, ...L[m], mood: C.mood(m, L) })).sort((a, b) => b.sets - a.sets || b.help - a.help), ex = Object.entries(app.st.excused).filter(([, d]) => new Date(d) > Date.now());
  return html`<div class="wrap"><h1>The public gallery</h1><p class="soft">How everyone feels after your past four weeks.</p><div class="gal">${rows.map((r) => html`<div class="card center" key=${r.m}><${Art} who=${r.m} mood=${r.mood} size=${84}/><b>${C.MUSCLES[r.m]}</b><span class="soft small">${MOOD[r.mood]}</span><span class="small num">${plural(r.sets, r.m === 'cardio' ? 'session' : 'set')}${r.help ? `, ${r.help} as helper` : ''}</span></div>`)}</div>
    <p class="soft small">A set counts for the main muscle Hevy lists for the exercise. Helper sets come from its secondary muscles. Warm-ups do not count. The moods are ours, and they are a joke.</p>
    ${ex.length > 0 && html`<div class="card"><h2>Excused</h2>${ex.map(([k, d]) => html`<div class="row between"><span>${C.MUSCLES[k] ?? { legday: 'Leg day', perjury: 'Perjury', warmup: 'Warm-ups', desertion: 'Time away', hostage: 'Long sessions' }[k] ?? 'One case'} <span class="soft small">until ${day(d)}</span></span><button class="link" onClick=${() => app.run(() => api('/api/excuse', 'DELETE', { key: k }), 'Reopened')}>Reopen</button></div>`)}</div>`}</div>`;
}
function Record({ app }) {
  const { st } = app, g = st.verdicts.filter((v) => v.guilty), done = g.filter((v) => C.served(v, st.workouts, st.templates).ok).length;
  return html`<div class="wrap"><h1>Your record</h1>${st.verdicts.length ? html`<div class="card"><div class="stats"><div class="stat"><span>Guilty</span><b>${g.length}</b></div><div class="stat"><span>Served</span><b>${done}</b></div><div class="stat"><span>Walked free</span><b>${st.verdicts.length - g.length}</b></div></div></div>${st.verdicts.map((v) => html`<${Verdictrow} v=${v} app=${app}/>`)}` : html`<div class="card center"><${Art} who="judge" size=${110}/><h2>Clean, so far</h2><p class="soft">Verdicts appear here after your first case.</p></div>`}</div>`;
}
async function poster(v) {
  await document.fonts.load('700 60px Figtree'); const W = 1080, H = 1350, k = document.createElement('canvas'); k.width = W; k.height = H; const c = k.getContext('2d'), F = (w, s) => { c.font = `${w} ${s}px Figtree,system-ui,sans-serif`; };
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.fillStyle = '#161618'; c.beginPath(); c.roundRect(50, 50, W - 100, H - 100, 44); c.fill(); c.textAlign = 'left';
  c.fillStyle = '#9aa1a8'; F(600, 36); c.fillText('MUSCLE COURT', 110, 145); c.textAlign = 'right'; c.fillText(day(v.at, { day: 'numeric', month: 'short', year: 'numeric' }), W - 110, 145); c.textAlign = 'left'; c.fillStyle = '#fff'; F(700, 78); let y = wrapText(c, v.c.title, 110, 260, W - 220, 88); c.fillStyle = '#9aa1a8'; F(500, 44); c.fillText(v.c.charge, 110, y); y += 40;
  c.drawImage(await picture(v.c.who, v.guilty ? 'smug' : 'meh', 420), (W - 340) / 2, y, 340, 340); y += 425;
  c.save(); c.translate(W / 2, y); c.rotate(-0.06); c.textAlign = 'center'; F(800, 104); c.fillStyle = c.strokeStyle = v.guilty ? '#ff6b6b' : '#56bd23'; const t = v.guilty ? 'GUILTY' : 'NOT GUILTY', w = c.measureText(t).width; c.lineWidth = 9; c.beginPath(); c.roundRect(-w / 2 - 44, -92, w + 88, 128, 18); c.stroke(); c.fillText(t, 0, 8); c.restore(); y += 130;
  c.fillStyle = '#fff'; F(600, 42); y = wrapText(c, v.c.brief, 110, y, W - 220, 54) + 22; c.fillStyle = '#46abff'; F(500, 40); y = wrapText(c, `Me: “${C.PLEAS[v.plea].t(v.c)}”`, 110, y, W - 220, 52) + 8; c.fillStyle = '#fff'; y = wrapText(c, `Judge: “${v.line}”`, 110, y, W - 220, 52) + 22; if (v.guilty) { c.fillStyle = '#9aa1a8'; F(500, 38); wrapText(c, `Sentence: ${v.s.text}`, 110, y, W - 220, 50); }
  return shareImage(k, 'verdict', `${v.c.title}. ${v.guilty ? 'Guilty' : 'Not guilty'}.`);
}
const Landing = ({ buttons }) => html`<div class="wrap hero"><div class="logo"><img src="/icon.svg" alt=""/>Muscle Court</div><h1>Your muscles have seen your Hevy log. They are suing.</h1><div class="row" style="justify-content:center"><${Art} who="calves" mood="cry" size=${104}/><${Art} who="judge" size=${132}/><${Art} who="chest" mood="smug" size=${104}/></div><p>The court reads your real workouts, presents the evidence and hears your plea. The sentence is a small routine in Hevy, and training that muscle closes the case.</p>${buttons}</div>`;
const about = html`<div class="card"><h2>How the court works</h2><p class="soft">Fixed rules look for things like a muscle without a direct set in four weeks, one that gets far fewer sets than its neighbour, or an RPE 10 followed by more reps. No AI. It is a joke with real numbers, not training or medical advice.</p></div><details class="card expert"><summary><b>Studies</b><span class="soft small">${Object.keys(REFS).length} papers</span></summary><p>They guide which exercise the court suggests first, and what the expert witness says. The limits for a case, such as four weeks without a set, are our own.</p><${Refs} list=${Object.values(REFS)}/></details>`;
mount({ tabs: { home: ['Court', ICON.gavel, Docket], gallery: ['Gallery', 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-4 3-6 6-6s6 2 6 6M14 14c4-1 8 1 8 6', Gallery], record: ['Record', ICON.list, Record] }, views: { case: Case, verdict: Verdict }, Landing, about });
