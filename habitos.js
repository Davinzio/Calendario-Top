/* Hábitos y objetivos — se guardan solo en este móvil (no en GitHub) */
(() => {
const K = 'habitos_v1';
const COLS = ['#8fa9b3', '#f25c6b', '#7c9cf5', '#f5b041', '#58d68d', '#c39bd3', '#48c9b0'];
let S;
try { S = JSON.parse(localStorage.getItem(K)); } catch (e) {}
if (!S) S = {
  habits: [
    { id: 'h1', name: 'Creatina', color: '#8fa9b3', per: 7 },
    { id: 'h2', name: 'PH', color: '#f25c6b', per: 7 }
  ],
  goals: [{ id: 'g1', name: 'Leer libros', target: 10, habit: '', items: [] }],
  log: {}
};
const save = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) { alert('No se ha podido guardar'); } };

const p = n => String(n).padStart(2, '0');
const ds = d => d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
const pd = s => { const [a, b, c] = s.split('-'); return new Date(+a, b - 1, +c); };
const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const monday = d => add(d, -((d.getDay() + 6) % 7));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const DS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const DN = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const ML = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

const done = (id, s) => (S.log[s] || []).includes(id);
const toggle = (id, s) => {
  const a = S.log[s] || [], i = a.indexOf(id);
  i < 0 ? a.push(id) : a.splice(i, 1);
  if (a.length) S.log[s] = a; else delete S.log[s];
  save(); render();
};
const daysOf = id => Object.keys(S.log).filter(s => S.log[s].includes(id)).sort();

let tab = 'cal', sel = today(), view = 'M', ref = today();

/* ---------- estilos ---------- */
const st = document.createElement('style');
st.textContent = `
#hb-bar{position:fixed;left:0;right:0;bottom:0;display:flex;background:#1b1b1b;border-top:1px solid #333;z-index:10001;padding-bottom:env(safe-area-inset-bottom)}
#hb-bar button{flex:1;padding:13px;background:none;border:0;color:#888;font:600 15px system-ui,sans-serif}
#hb-bar button.on{color:#fff}
#hb-strip{position:fixed;left:0;right:0;bottom:calc(49px + env(safe-area-inset-bottom));background:#1b1b1b;border-top:1px solid #333;z-index:10000;padding:8px 10px;font:14px system-ui,sans-serif;color:#eee}
#hb-stats{position:fixed;left:0;right:0;top:0;bottom:calc(49px + env(safe-area-inset-bottom));overflow:auto;background:#121212;color:#eee;z-index:9999;padding:12px;font:14px system-ui,sans-serif;display:none}
.hb-row{display:flex;align-items:center;gap:8px}
.hb-nav{background:#2a2a2a;border:0;color:#eee;border-radius:9px;min-width:38px;height:34px;font-size:18px}
.hb-nav:disabled{opacity:.3}
.hb-pills{display:flex;gap:6px;flex-wrap:wrap;margin-top:7px;justify-content:center}
.hb-pill{border:2px solid var(--c);background:transparent;color:#eee;border-radius:999px;padding:7px 14px;font:600 14px system-ui,sans-serif}
.hb-pill.on{background:var(--c);color:#111}
.hb-seg{display:flex;gap:6px;margin-bottom:8px}
.hb-seg button{flex:1;background:#2a2a2a;border:0;color:#bbb;border-radius:10px;padding:10px;font:600 14px system-ui,sans-serif}
.hb-seg button.on{background:#ddd;color:#111}
.hb-h{font-size:16px;margin:18px 0 8px}
.hb-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.hb-card{background:#1e1e1e;border-radius:12px;padding:10px}
.hb-card h3{margin:0;font-size:15px;display:flex;justify-content:space-between;align-items:center;gap:6px}
.hb-sub{color:#aaa;font-size:12px;margin:3px 0 8px}
.hb-g{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
.hb-y{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,1fr);gap:2px}
.hb-l{text-align:center;color:#777;font-size:11px}
.hb-c{aspect-ratio:1;border-radius:6px;background:#2e2e2e}
.hb-y .hb-c{border-radius:2px}
.hb-c.f{opacity:.3}
.hb-c.x{visibility:hidden}
.hb-c.t{outline:2px solid #fff;outline-offset:-2px}
.hb-ic{background:none;border:0;color:#888;font-size:15px;padding:2px 4px}
.hb-btn{background:#2a2a2a;border:0;color:#eee;border-radius:10px;padding:10px 13px;font:600 14px system-ui,sans-serif}
.hb-barra{height:10px;background:#2e2e2e;border-radius:5px;overflow:hidden;margin:4px 0 6px}
.hb-barra i{display:block;height:100%;background:#7c9cf5}
body{padding-bottom:160px!important}
`;
document.head.appendChild(st);

const mk = (id, tag = 'div') => { const x = document.createElement(tag); x.id = id; document.body.appendChild(x); return x; };
const el = { stats: mk('hb-stats'), strip: mk('hb-strip'), bar: mk('hb-bar'), file: mk('hb-file', 'input') };
el.file.type = 'file'; el.file.accept = 'application/json,.json'; el.file.style.display = 'none';

/* ---------- cálculos ---------- */
function streaks(h) {
  const T = today();
  if (h.per >= 7) {
    let cur = 0, d = T;
    if (!done(h.id, ds(d))) d = add(d, -1);
    while (done(h.id, ds(d))) { cur++; d = add(d, -1); }
    let best = 0, run = 0, prev = null;
    for (const s of daysOf(h.id)) {
      const x = pd(s);
      run = prev && Math.round((x - prev) / 864e5) === 1 ? run + 1 : 1;
      best = Math.max(best, run); prev = x;
    }
    return [cur, best, 'días'];
  }
  const ok = m => { let n = 0; for (let i = 0; i < 7; i++) if (done(h.id, ds(add(m, i)))) n++; return n >= h.per; };
  let m = monday(T), cur = 0;
  if (!ok(m)) m = add(m, -7);
  while (ok(m)) { cur++; m = add(m, -7); }
  const all = daysOf(h.id); let best = 0, run = 0;
  if (all.length) for (let w = monday(pd(all[0])); w <= T; w = add(w, 7)) { run = ok(w) ? run + 1 : 0; best = Math.max(best, run); }
  return [cur, best, 'sem.'];
}

function range() {
  const y = ref.getFullYear(), m = ref.getMonth();
  if (view === 'S') { const a = monday(ref); return [a, add(a, 6)]; }
  if (view === 'M') return [new Date(y, m, 1), new Date(y, m + 1, 0)];
  return [new Date(y, 0, 1), new Date(y, 11, 31)];
}
function title(a, b) {
  if (view === 'S') return `${a.getDate()} ${MS[a.getMonth()]} – ${b.getDate()} ${MS[b.getMonth()]}`;
  if (view === 'M') return `${ML[a.getMonth()]} ${a.getFullYear()}`;
  return String(a.getFullYear());
}
function pct(h, a, b) {
  const T = today(), e = b < T ? b : T;
  if (e < a) return null;
  let n = 0, days = 0;
  for (let d = new Date(a); d <= e; d = add(d, 1)) { days++; if (done(h.id, ds(d))) n++; }
  const exp = h.per >= 7 ? days : Math.ceil(h.per * days / 7);
  return Math.min(100, Math.round(100 * n / exp));
}

/* ---------- pintado ---------- */
function grid(h, a, b) {
  const T = today(), t = ds(T), end = view === 'S' ? b : add(monday(b), 6);
  let cells = '';
  for (let d = monday(a); d <= end; d = add(d, 1)) {
    const s = ds(d), out = d < a || d > b, fut = d > T;
    cells += `<div class="hb-c${out ? ' x' : ''}${fut ? ' f' : ''}${s === t ? ' t' : ''}"${!out && !fut ? ` data-t="${h.id}|${s}"` : ''}${done(h.id, s) ? ` style="background:${h.color}"` : ''}></div>`;
  }
  if (view === 'A') return `<div class="hb-y">${cells}</div>`;
  return `<div class="hb-g">${DS.map(x => `<div class="hb-l">${x}</div>`).join('')}${cells}</div>`;
}

function goals() {
  const y = ref.getFullYear(), Y = String(y), T = today();
  return S.goals.map(g => {
    const h = S.habits.find(x => x.id === g.habit);
    const its = h ? [] : g.items.map((it, k) => [it, k]).filter(([it]) => it.d.startsWith(Y));
    const n = h ? daysOf(h.id).filter(s => s.startsWith(Y)).length : its.length;
    let ritmo = '';
    if (y === T.getFullYear()) {
      const doy = Math.round((T - new Date(y, 0, 1)) / 864e5) + 1;
      const tot = Math.round((new Date(y + 1, 0, 1) - new Date(y, 0, 1)) / 864e5);
      const dif = Math.round(n - g.target * doy / tot);
      if (n >= g.target) ritmo = '🎉 ¡Objetivo cumplido!';
      else ritmo = (dif === 0 ? 'Vas al día' : dif > 0 ? `Vas ${dif} por delante` : `Vas ${-dif} por detrás`) +
        ` · te quedan ${g.target - n} en ${tot - doy} días`;
    }
    return `<div class="hb-card"><h3><span>${esc(g.name)}</span><span><button class="hb-ic" data-a="eg|${g.id}">✎</button><button class="hb-ic" data-a="dg|${g.id}">🗑</button></span></h3>
      <div class="hb-sub">${n} / ${g.target}${h ? ' · se suma con ' + esc(h.name) : ''}</div>
      <div class="hb-barra"><i style="width:${Math.min(100, 100 * n / g.target)}%"></i></div>
      <div class="hb-sub">${ritmo}</div>
      ${h ? '' : `<button class="hb-btn" data-a="add|${g.id}">+1</button>`}
      ${its.map(([it, k]) => `<div class="hb-row" style="margin-top:6px"><span style="flex:1">✓ ${esc(it.t || 'Sin título')} <small style="color:#888">${+it.d.slice(8)} ${MS[+it.d.slice(5, 7) - 1]}</small></span><button class="hb-ic" data-a="di|${g.id}|${k}">✕</button></div>`).join('')}
    </div>`;
  }).join('') || '<div class="hb-sub">Sin objetivos</div>';
}

function stats() {
  const [a, b] = range();
  el.stats.innerHTML = `
    <div class="hb-seg">${[['S', 'Semana'], ['M', 'Mes'], ['A', 'Año']].map(([k, n]) => `<button class="${view === k ? 'on' : ''}" data-a="v|${k}">${n}</button>`).join('')}</div>
    <div class="hb-row"><b style="flex:1;font-size:16px">${title(a, b)}</b><button class="hb-nav" data-a="rp">‹</button><button class="hb-btn" data-a="rh">Hoy</button><button class="hb-nav" data-a="rn">›</button></div>
    <h2 class="hb-h">Hábitos</h2>
    <div class="hb-cards"${view === 'A' ? ' style="grid-template-columns:1fr"' : ''}>${S.habits.map(h => {
      const pc = pct(h, a, b), [c, m, u] = streaks(h);
      return `<div class="hb-card"><h3><span style="color:${h.color}">${esc(h.name)}</span><span><button class="hb-ic" data-a="eh|${h.id}">✎</button><button class="hb-ic" data-a="dh|${h.id}">🗑</button></span></h3>
        <div class="hb-sub">${pc == null ? '—' : pc + '%'} · 🔥 ${c} ${u} · mejor ${m}${h.per < 7 ? ' · ' + h.per + '/sem' : ''}</div>${grid(h, a, b)}</div>`;
    }).join('') || '<div class="hb-sub">Sin hábitos</div>'}</div>
    <h2 class="hb-h">Objetivos ${ref.getFullYear()}</h2>
    <div class="hb-cards" style="grid-template-columns:1fr">${goals()}</div>
    <div class="hb-row" style="flex-wrap:wrap;margin:18px 0 8px"><button class="hb-btn" data-a="nh">+ Hábito</button><button class="hb-btn" data-a="ng">+ Objetivo</button><button class="hb-btn" data-a="exp">💾 Copia de seguridad</button><button class="hb-btn" data-a="imp">Restaurar copia</button></div>`;
}

function strip() {
  const s = ds(sel), T = today(), isT = s === ds(T);
  el.strip.innerHTML = `<div class="hb-row"><button class="hb-nav" data-a="prev">‹</button>
    <b style="flex:1;text-align:center">${isT ? 'Hoy · ' : ''}${DN[sel.getDay()]} ${sel.getDate()} ${MS[sel.getMonth()]}</b>
    <button class="hb-nav" data-a="next"${sel >= T ? ' disabled' : ''}>›</button></div>
    <div class="hb-pills">${S.habits.map(h => `<button class="hb-pill${done(h.id, s) ? ' on' : ''}" style="--c:${h.color}" data-t="${h.id}|${s}">${done(h.id, s) ? '✓ ' : ''}${esc(h.name)}</button>`).join('')}</div>`;
}

function render() {
  if (sel > today()) sel = today();
  el.bar.innerHTML = `<button class="${tab === 'cal' ? 'on' : ''}" data-a="cal">📅 Turnos</button><button class="${tab === 'hab' ? 'on' : ''}" data-a="hab">📊 Hábitos</button>`;
  el.strip.style.display = tab === 'cal' && S.habits.length ? '' : 'none';
  el.stats.style.display = tab === 'hab' ? 'block' : 'none';
  if (tab === 'cal') strip(); else stats();
}

/* ---------- acciones ---------- */
function act(e) {
  const x = e.target.closest('[data-a],[data-t]');
  if (!x) return;
  if (x.dataset.t) { const [i, s] = x.dataset.t.split('|'); toggle(i, s); return; }
  const [a, id, k] = x.dataset.a.split('|'), T = today();
  const H = () => S.habits.find(h => h.id === id), G = () => S.goals.find(g => g.id === id);
  switch (a) {
    case 'prev': sel = add(sel, -1); break;
    case 'next': if (sel < T) sel = add(sel, 1); break;
    case 'cal': case 'hab': tab = a; ref = T; window.scrollTo(0, 0); break;
    case 'v': view = id; break;
    case 'rp': case 'rn': {
      const n = a === 'rp' ? -1 : 1;
      ref = view === 'S' ? add(ref, 7 * n) : view === 'M' ? new Date(ref.getFullYear(), ref.getMonth() + n, 1) : new Date(ref.getFullYear() + n, 0, 1);
      break;
    }
    case 'rh': ref = T; break;
    case 'nh': {
      const n = (prompt('Nombre del hábito') || '').trim(); if (!n) return;
      const per = parseInt(prompt('¿Cuántas veces por semana? (7 = a diario)', '7')) || 7;
      S.habits.push({ id: 'h' + Date.now(), name: n, color: COLS[S.habits.length % COLS.length], per: Math.min(7, Math.max(1, per)) });
      break;
    }
    case 'eh': {
      const h = H(), n = prompt('Nombre', h.name); if (n === null) return;
      if (n.trim()) h.name = n.trim();
      const per = parseInt(prompt('¿Cuántas veces por semana? (7 = a diario)', h.per));
      if (per >= 1 && per <= 7) h.per = per;
      break;
    }
    case 'dh':
      if (!confirm('¿Borrar este hábito y todas sus marcas?')) return;
      S.habits = S.habits.filter(h => h.id !== id);
      for (const s in S.log) { S.log[s] = S.log[s].filter(i => i !== id); if (!S.log[s].length) delete S.log[s]; }
      S.goals.forEach(g => { if (g.habit === id) g.habit = ''; });
      break;
    case 'ng': {
      const n = (prompt('Objetivo (ej. Leer libros)') || '').trim(); if (!n) return;
      const t = parseInt(prompt('¿Cuántos al año?', '10')); if (!(t > 0)) return;
      const hn = (prompt('¿Se suma solo con un hábito? Escribe su nombre o déjalo vacío', '') || '').trim().toLowerCase();
      const h = S.habits.find(h => h.name.toLowerCase() === hn);
      S.goals.push({ id: 'g' + Date.now(), name: n, target: t, habit: h ? h.id : '', items: [] });
      break;
    }
    case 'eg': {
      const g = G(), n = prompt('Nombre', g.name); if (n === null) return;
      if (n.trim()) g.name = n.trim();
      const t = parseInt(prompt('Meta al año', g.target)); if (t > 0) g.target = t;
      break;
    }
    case 'dg': if (!confirm('¿Borrar este objetivo?')) return; S.goals = S.goals.filter(g => g.id !== id); break;
    case 'add': {
      const t = prompt('¿Qué has terminado? (título, opcional)', ''); if (t === null) return;
      G().items.push({ t: t.trim(), d: ds(T) });
      break;
    }
    case 'di': if (!confirm('¿Quitar este?')) return; G().items.splice(+k, 1); break;
    case 'exp': {
      const l = document.createElement('a');
      l.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' }));
      l.download = 'habitos-' + ds(T) + '.json';
      document.body.appendChild(l); l.click(); l.remove();
      return;
    }
    case 'imp': el.file.click(); return;
  }
  save(); render();
}
[el.stats, el.strip, el.bar].forEach(x => x.addEventListener('click', act));

el.file.onchange = () => {
  const f = el.file.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!Array.isArray(d.habits) || typeof d.log !== 'object') throw 0;
      if (confirm('Esto sustituye tus hábitos y objetivos actuales. ¿Seguir?')) { d.goals = d.goals || []; S = d; save(); render(); }
    } catch (e) { alert('Ese archivo no es una copia válida'); }
    el.file.value = '';
  };
  r.readAsText(f);
};

/* Al tocar un día del calendario, la barra de hábitos salta a ese día (si la casilla lleva la fecha) */
document.addEventListener('click', e => {
  if (tab !== 'cal' || e.target.closest('#hb-strip,#hb-bar,#hb-stats')) return;
  for (let n = e.target; n && n !== document.body; n = n.parentElement) {
    if (!n.attributes) continue;
    const v = [...n.attributes].map(a => a.value).join(' ').match(/\b\d{4}-\d{2}-\d{2}\b/);
    if (v) { const d = pd(v[0]); if (d <= today()) { sel = d; strip(); } return; }
  }
}, true);

document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
render();
})();
