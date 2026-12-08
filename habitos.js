/* Hábitos y objetivos — se guardan solo en este aparato (no en GitHub) */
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

let sel = today(), view = 'M', ref = today();

/* ---------- estilos ---------- */
const st = document.createElement('style');
st.textContent = `
.hb-row{display:flex;align-items:center;gap:8px}
.hb-nav{background:var(--card);border:1px solid var(--bd);color:var(--fg);border-radius:12px;min-width:40px;height:38px;font-size:18px}
.hb-nav:disabled{opacity:.3}
.hb-pills{display:flex;gap:6px;flex-wrap:wrap;margin-top:9px;justify-content:center}
.hb-pill{border:2px solid var(--c);background:transparent;color:var(--fg);border-radius:999px;padding:7px 14px;font:600 14px Inter,system-ui,sans-serif}
.hb-pill.on{background:var(--c);color:#111}
.hb-seg{display:flex;gap:4px;background:var(--in);border-radius:12px;padding:3px;margin-bottom:10px}
.hb-seg button{flex:1;background:none;border:0;color:var(--mu);border-radius:9px;padding:9px;font:600 14px Inter,system-ui,sans-serif}
.hb-seg button.on{background:var(--card);color:var(--fg);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.hb-h{font-size:12px;font-weight:600;color:var(--mu);text-transform:uppercase;letter-spacing:.06em;margin:20px 0 8px}
.hb-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}
.hb-card{background:var(--card);border:1px solid var(--bd);border-radius:18px;padding:12px;box-shadow:var(--sh)}
.hb-card h3{margin:0;font-size:15px;display:flex;justify-content:space-between;align-items:center;gap:6px}
.hb-sub{color:var(--mu);font-size:12px;margin:3px 0 8px}
.hb-g{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
.hb-y{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,1fr);gap:2px}
.hb-l{text-align:center;color:var(--mu);font-size:11px}
.hb-c{aspect-ratio:1;border-radius:6px;background:var(--in)}
.hb-y .hb-c{border-radius:2px}
.hb-c.f{opacity:.35}
.hb-c.x{visibility:hidden}
.hb-c.t{outline:2px solid var(--fg);outline-offset:-2px}
.hb-ic{background:none;border:0;color:var(--mu);font-size:15px;padding:2px 4px}
.hb-btn{background:var(--card);border:1px solid var(--bd);color:var(--fg);border-radius:10px;padding:9px 13px;font:600 14px Inter,system-ui,sans-serif}
.hb-barra{height:10px;background:var(--in);border-radius:5px;overflow:hidden;margin:4px 0 6px}
.hb-barra i{display:block;height:100%;background:var(--ac)}
`;
document.head.appendChild(st);

const el = { stats: document.getElementById('v-hab'), strip: document.getElementById('hab-strip'), file: document.createElement('input') };
el.file.type = 'file'; el.file.accept = 'application/json,.json'; el.file.style.display = 'none'; document.body.appendChild(el.file);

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
  const hh = document.getElementById('hoy-hab'), t = ds(T);
  if (hh) hh.innerHTML = S.habits.length
    ? `<div class="hb-pills" style="margin-top:0;justify-content:flex-start">${S.habits.map(h => `<button class="hb-pill${done(h.id, t) ? ' on' : ''}" style="--c:${h.color}" data-t="${h.id}|${t}">${done(h.id, t) ? '✓ ' : ''}${esc(h.name)}</button>`).join('')}</div>`
    : '<div class="hb-sub" style="margin:0">Aún no tienes hábitos. Créalos en la pestaña Hábitos.</div>';
}

function render() {
  if (sel > today()) sel = today();
  el.strip.style.display = S.habits.length ? '' : 'none';
  strip(); stats();
}
window.habRender = render;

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
[el.stats, el.strip].forEach(x => x.addEventListener('click', act));
document.addEventListener('click', e => { if (e.target.closest('#hoy-hab')) act(e); });

/* Resumen de un mes para el cierre de mes de la pantalla Hoy */
window.habInfo = ym => {
  const [y, m] = ym.split('-').map(Number), a = new Date(y, m - 1, 1), b = new Date(y, m, 0), Y = String(y);
  return {
    hab: S.habits.map(h => ({ n: h.name, pct: pct(h, a, b) })),
    obj: S.goals.map(g => {
      const h = S.habits.find(x => x.id === g.habit);
      const c = h ? daysOf(h.id).filter(s => s.startsWith(Y)).length : g.items.filter(it => it.d.startsWith(Y)).length;
      return { n: g.name, c, t: g.target };
    })
  };
};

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

/* Al tocar un día del calendario, la barra de hábitos salta a ese día */
document.addEventListener('click', e => {
  const b = e.target.closest('#cuad [data-k]');
  if (b) { const d = pd(b.dataset.k); if (d <= today()) { sel = d; strip(); } }
}, true);

document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
render();
})();
