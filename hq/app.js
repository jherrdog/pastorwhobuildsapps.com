/* PBA app for iPhone (was Show HQ).
   Same data as the Mac app (episodes, concepts, todos, notes, shorts, canvas). It lives on this phone and in a
   private GitHub repo of yours (hq.json). The Mac app syncs with the same file, so both stay in step.
   Nothing here talks to any server except api.github.com, with your own token. */
'use strict';
(() => {
try { const t = localStorage.getItem('hq.theme'); if (t && t !== 'auto') document.documentElement.dataset.theme = t; } catch (_) { }

/* ---------------- helpers ---------------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
/* ---------- Wemby Hall: the must-makes (shared by the PBA app on Mac and iPhone) ----------
   An idea is "in the Hall" when it carries `hall` {at, by, title, kind:"short"|"long", hook, when,
   shots[{id,t,how,done}], lines[{id,q,a}], make[], folder, status:"cooking"|"footage"|"made",
   links[ids], board{cards[{id,by,text,x,y}], links[{a,b}]}}. It lives on the item itself (shorts,
   concepts or episodes), so the three-way phone sync merges it like any other field.
   Only Jeremy hangs things here. Needs an adapter WMH = {S(), commit(quiet), toast(msg,undo), phone,
   go(id|null), cur(), epHref(id), shortHref, openFolder(path)|null, root}. */
var WM = (() => {
  const E = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const id8 = () => Math.random().toString(36).slice(2, 10);
  const ST = [['cooking', 'Cooking'], ['footage', 'Footage in'], ['made', 'Made']];
  const H = () => window.WMH;
  const pools = S => [['shorts', S.shorts || []], ['concepts', S.concepts || []], ['episodes', S.episodes || []]];
  function all() { const S = H().S(), out = []; pools(S).forEach(([k, a]) => a.forEach(x => { if (x && x.hall && typeof x.hall === 'object' && !x.hall.out) out.push({ k, x }); })); return out.sort((a, b) => (a.x.hall.at || 0) - (b.x.hall.at || 0)); }
  function find(id) { const S = H().S(); for (const [k, a] of pools(S)) { const x = a.find(y => y && y.id === id); if (x) return { k, x }; } return null; }
  const title = x => x.hall.title || x.title || String(x.text || '').split(/[.!?\n]/)[0].slice(0, 70) || 'Untitled';
  const kindOf = (k, x) => x.hall.kind || (k === 'shorts' ? 'short' : 'long');
  const kindL = kd => kd === 'short' ? 'Short form' : 'Long form';
  const fmt = t => t ? new Date(t).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) : '';
  const roman = n => { let s = '', v = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; for (const [a, r] of v) while (n >= a) { s += r; n -= a; } return s; };
  const shotsDone = h => (h.shots || []).filter(s => s.done).length;
  const linkName = id => { const f = find(id); if (!f) return null; const x = f.x; return f.k === 'episodes' ? (x.n === 0 ? 'Trailer' : 'Episode ' + x.n) + ': ' + (x.title || '') : f.k === 'shorts' ? (t => 'Promo video: “' + t.slice(0, 60) + (t.length > 60 ? '…' : '') + '”')(String(x.text || '').replace(/^["“”\s]+/, '')) : (x.title || 'Idea'); };
  const linkHref = id => { const f = find(id); if (!f) return '#'; return f.k === 'episodes' ? H().epHref(id) : f.k === 'shorts' ? H().shortHref : H().ideaHref; };
  const linked = (k, x) => [...new Set([x.ref, ...(x.hall.links || [])].filter(Boolean))].filter(i => i !== x.id && find(i));

  /* ---------- the gallery ---------- */
  function gallery() {
    const l = all(), S = H().S();
    const mine = pools(S).flatMap(([k, a]) => a.filter(x => x && (x.by === 'jeremy' || x.raw) && !(x.hall && !x.hall.out) && (x.title || x.text)).map(x => ({ k, x })));
    return `<div class="wm"><header class="wmhd"><p class="wmeye">Pastor Builds Apps presents</p><h1 class="wmh1">The <b>Wemby</b> Hall</h1>
      <p class="wmsub">“These are the must makes. … This is going to cook, but let’s keep making it better.”</p>
      <p class="wmcount">${l.length ? `${l.length} ${l.length === 1 ? 'piece' : 'pieces'} on the wall · ${l.filter(f => f.x.hall.status === 'made').length} made` : 'The wall is ready'}</p></header>
      <div class="wmwall">${l.map((f, i) => plate(f, i)).join('') || `<p class="wmempty">Nothing hangs here yet. Only you put ideas in the Hall.</p>`}</div>
      <section class="wmhang"><h2>Hang a must-make</h2><p>Only you put things here. Say it the way you’d say it.</p>
        <form data-wmform="new"><textarea rows="3" placeholder="The idea, in your words…" aria-label="The idea, in your words"></textarea>
        <div class="wmrow"><span class="wmseg" role="group" aria-label="Form"><button type="button" data-wmkind="short" aria-pressed="true">Short form</button><button type="button" data-wmkind="long" aria-pressed="false">Long form</button></span><button class="wmbtn">Hang it</button></div></form>
        ${mine.length ? `<form data-wmform="pick" class="wmpick"><select aria-label="One of your ideas"><option value="">Or hang one of your ideas…</option>${mine.map(({ k, x }) => `<option value="${E(x.id)}">${E(k === 'episodes' ? (x.n === 0 ? 'Trailer' : 'Ep ' + x.n) + ' · ' + (x.title || '') : k === 'shorts' ? 'Promo · ' + String(x.text || '').slice(0, 70) : 'Idea · ' + (x.title || String(x.text || '').slice(0, 70)))}</option>`).join('')}</select><button class="wmbtn line">Hang it</button></form>` : ''}
      </section></div>`;
  }
  function plate({ k, x }, i) {
    const h = x.hall, n = (h.shots || []).length, d = shotsDone(h), kd = kindOf(k, x);
    return `<a class="wmpiece" href="#" data-wmopen="${E(x.id)}"><span class="wmlight" aria-hidden="true"></span>
      <span class="wmframe"><span class="wmmat"><span class="wmkind">${kindL(kd)}</span><span class="wmt">${E(title(x))}</span>${h.hook ? `<span class="wmhook">${E(h.hook)}</span>` : ''}
      ${n ? `<span class="wmneed"><b>${d}/${n}</b> shots filmed</span>` : ''}</span></span>
      <span class="wmcard"><span class="wmno">No. ${roman(i + 1)}</span><span>${E(title(x))}</span><em>${E(kindL(kd))} · hung ${E(fmt(h.at))}</em><i class="wmst s-${E(h.status || 'cooking')}">${E((ST.find(s => s[0] === (h.status || 'cooking')) || ST[0])[1])}</i></span></a>`;
  }

  /* ---------- one piece: the room ---------- */
  function room(id) {
    const f = find(id); if (!f || !f.x.hall) return gallery();
    const { k, x } = f, h = x.hall, kd = kindOf(k, x), n = (h.shots || []).length, d = shotsDone(h), i = all().findIndex(g => g.x.id === id);
    const links = linked(k, x), st = h.status || 'cooking';
    const folder = h.folder ? `${H().root}/Wemby Hall/${h.folder}` : '';
    return `<div class="wm wmroom" data-wmroom="${E(id)}">
      <button class="wmback" data-wmback>‹ The Hall</button>
      <div class="wmhero"><span class="wmlight" aria-hidden="true"></span><div class="wmframe big"><div class="wmmat">
        <span class="wmkind">${kindL(kd)}${i >= 0 ? ' · No. ' + roman(i + 1) : ''}</span>
        <h1 class="wmt" contenteditable="true" spellcheck="false" data-wmed="title">${E(title(x))}</h1>
        <p class="wmhook" contenteditable="true" data-wmed="hook" data-ph="The idea in one line">${E(h.hook || '')}</p>
        ${x.text && k === 'shorts' ? `<p class="wmscript"><span>The line</span>“${E(x.text)}”</p>` : ''}
      </div></div>
      <div class="wmcard big"><span class="wmno">${E(kindL(kd))}</span><span class="wmseg" role="group" aria-label="Status">${ST.map(([s, l]) => `<button data-wmst="${s}" aria-pressed="${st === s}">${l}</button>`).join('')}</span><em>Hung ${E(fmt(h.at))}${h.when ? ' · ' + E(h.when) : ''}</em></div></div>

      ${x.said ? `<section class="wmsec"><h2>In your words</h2><blockquote class="wmsaid">“${E(x.said)}”${x.saidAt ? `<cite>${E(x.saidAt)}</cite>` : ''}</blockquote></section>` : ''}

      <section class="wmsec wmfilm"><div class="wmsh"><h2>The video I need from you</h2><span class="wmprog"><b>${d}</b> of ${n} filmed</span></div>
        <ol class="wmshots">${(h.shots || []).map((s, j) => `<li class="${s.done ? 'done' : ''}"><label><input type="checkbox" data-wmshot="${E(s.id)}" ${s.done ? 'checked' : ''}><span class="wmn">${j + 1}</span></label><div><b>${E(s.t)}</b>${s.how ? `<p>${E(s.how).replace(/\n/g, '<br>')}</p>` : ''}</div></li>`).join('') || `<li class="wmnone">No shots yet. Add the first one below.</li>`}</ol>
        <form data-wmform="shot" class="wmadd"><input placeholder="Add a shot you need to film" aria-label="New shot"><button class="wmbtn line">Add</button></form>
      </section>

      ${(h.lines || []).length ? `<section class="wmsec"><h2>Your lines</h2><p class="wmnote">Yours to say, your way. Type it here if you want it on the prompter.</p>
        ${(h.lines || []).map(l => `<div class="wmline"><p>${E(l.q)}</p><textarea rows="2" data-wmline="${E(l.id)}" placeholder="Your words…">${E(l.a || '')}</textarea></div>`).join('')}</section>` : ''}

      <section class="wmsec wmhand"><h2>Hand it over</h2>
        <p>${d === n && n ? 'Every shot is filmed. ' : ''}Put the takes in <b>Movies › Pastor Who Builds Apps › Wemby Hall › ${E(h.folder || title(x))}</b>, then tell me <b>“make ${E(title(x))}.”</b> I take it from there to one approval screen.</p>
        ${folder && H().openFolder ? `<button class="wmbtn" data-wmfolder="${E(folder)}">Open its folder</button>` : ''}
        ${(h.make || []).length ? `<h3>What I’ll make from it</h3><ul class="wmmake">${h.make.map(m => `<li>${E(m)}</li>`).join('')}</ul>` : ''}
      </section>

      <section class="wmsec wmwork"><div class="wmsh"><h2>Work it</h2><span class="wmnote">${H().phone ? 'Double-tap' : 'Double-click'} to add a card. Drag the dot to connect two. It keeps getting better.</span></div>
        <div class="wmb" data-wmb><div class="wmbl"><svg class="wmbs"></svg></div><div class="wmbz"><button data-wmz="1.2" aria-label="Zoom in">+</button><button data-wmz="0.83" aria-label="Zoom out">−</button><button data-wmz="fit">Fit</button><button data-wmz="add">Add a card</button></div></div>
      </section>

      ${links.length ? `<section class="wmsec"><h2>Hangs with</h2><div class="wmlinks">${links.map(l => `<a href="${E(linkHref(l))}" data-wmlink="${E(l)}">${E(linkName(l))}</a>`).join('')}</div></section>` : ''}
      <p class="wmfoot"><button class="wmtxt" data-wmout>Take it off the wall</button></p>
    </div>`;
  }

  /* ---------- the board ---------- */
  const BV = {};
  function board(x) { const h = x.hall; if (!h.board || typeof h.board !== 'object') h.board = { cards: [], links: [] }; if (!Array.isArray(h.board.cards)) h.board.cards = []; if (!Array.isArray(h.board.links)) h.board.links = []; return h.board; }
  function drawBoard(el, x) {
    const b = x.hall.board || { cards: [], links: [] }, v = BV[x.id] || (BV[x.id] = { x: 20, y: 20, z: H().phone ? .8 : 1, pend: true });
    const L = el.querySelector('.wmbl');
    L.querySelectorAll('.wmc').forEach(c => c.remove());
    (b.cards || []).forEach(c => {
      const d = document.createElement('div'); d.className = 'wmc ' + (c.by === 'claude' ? 'cl' : 'me'); d.dataset.c = c.id;
      d.style.left = (c.x || 0) + 'px'; d.style.top = (c.y || 0) + 'px';
      d.innerHTML = `<div class="wmcb"><span>${c.by === 'claude' ? 'Claude' : 'You'}</span><button class="wmcx" data-wmcx aria-label="Delete card">×</button></div><div class="wmct" contenteditable="true" spellcheck="true">${E(c.text)}</div><i class="wmdot" title="Drag to connect" aria-label="Connect"></i>`;
      L.appendChild(d);
    });
    L.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.z})`;
    lines(el, x);
  }
  function lines(el, x) {
    const s = el.querySelector('.wmbs'), b = x.hall.board || { links: [] };
    const box = id => { const c = el.querySelector(`.wmc[data-c="${CSS.escape(id)}"]`); return c ? [c.offsetLeft + c.offsetWidth / 2, c.offsetTop + c.offsetHeight / 2] : null; };
    s.innerHTML = (b.links || []).map(l => { const a = box(l.a), c = box(l.b); return a && c ? `<line x1="${a[0]}" y1="${a[1]}" x2="${c[0]}" y2="${c[1]}"/>` : ''; }).join('');
  }
  function fit(el, x) {
    const cs = [...el.querySelectorAll('.wmc')], vp = el.getBoundingClientRect(), v = BV[x.id]; if (!cs.length) { v.x = 20; v.y = 20; v.z = 1; return; }
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9; cs.forEach(k => { a = Math.min(a, k.offsetLeft); b = Math.min(b, k.offsetTop); c = Math.max(c, k.offsetLeft + k.offsetWidth); d = Math.max(d, k.offsetTop + k.offsetHeight); });
    v.z = Math.max(.35, Math.min(1.1, Math.min((vp.width - 40) / (c - a), (vp.height - 40) / (d - b)))); v.x = (vp.width - (c - a) * v.z) / 2 - a * v.z; v.y = (vp.height - (d - b) * v.z) / 2 - b * v.z;
  }
  function addCard(x, px, py, text) { const b = board(x), c = { id: 'wc' + id8(), by: 'jeremy', text: text || '', x: Math.round(px), y: Math.round(py), at: Date.now() }; b.cards.push(c); H().commit(true); return c; }
  function bindBoard(el, x) {
    const vp = el, v = () => BV[x.id];
    const pt = ev => { const r = vp.getBoundingClientRect(), z = v().z; return { x: (ev.clientX - r.left - v().x) / z, y: (ev.clientY - r.top - v().y) / z }; };
    let drag = null, lastTap = 0;
    const apply = () => { v().pend = false; vp.querySelector('.wmbl').style.transform = `translate(${v().x}px,${v().y}px) scale(${v().z})`; };
    vp.addEventListener('pointerdown', ev => {
      if (ev.target.closest('.wmbz,.wmcx')) return;
      const dot = ev.target.closest('.wmdot'), card = ev.target.closest('.wmc');
      if (dot) { const id = card.dataset.c, ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); vp.querySelector('.wmbs').appendChild(ln); const p = pt(ev); drag = { kind: 'link', id, ln, sx: card.offsetLeft + card.offsetWidth / 2, sy: card.offsetTop + card.offsetHeight / 2 }; ln.setAttribute('x1', drag.sx); ln.setAttribute('y1', drag.sy); ln.setAttribute('x2', p.x); ln.setAttribute('y2', p.y); vp.setPointerCapture(ev.pointerId); ev.preventDefault(); return; }
      if (card && !ev.target.closest('.wmct')) { const p = pt(ev); drag = { kind: 'card', card, id: card.dataset.c, dx: p.x - card.offsetLeft, dy: p.y - card.offsetTop, moved: false }; vp.setPointerCapture(ev.pointerId); ev.preventDefault(); return; }
      if (card) return;
      const now = Date.now();
      if (now - lastTap < 320) { lastTap = 0; const p = pt(ev); addCard(x, p.x - 90, p.y - 30); drawBoard(vp, x); const c = vp.querySelector('.wmc:last-of-type .wmct'); if (c) setTimeout(() => c.focus(), 0); return; }
      lastTap = now; drag = { kind: 'pan', sx: ev.clientX, sy: ev.clientY, ox: v().x, oy: v().y }; vp.setPointerCapture(ev.pointerId);
    });
    vp.addEventListener('pointermove', ev => {
      if (!drag) return;
      if (drag.kind === 'pan') { v().x = drag.ox + ev.clientX - drag.sx; v().y = drag.oy + ev.clientY - drag.sy; apply(); }
      else if (drag.kind === 'card') { const p = pt(ev); drag.moved = true; drag.card.style.left = Math.round(p.x - drag.dx) + 'px'; drag.card.style.top = Math.round(p.y - drag.dy) + 'px'; lines(vp, x); }
      else if (drag.kind === 'link') { const p = pt(ev); drag.ln.setAttribute('x2', p.x); drag.ln.setAttribute('y2', p.y); }
    });
    const up = ev => {
      if (!drag) return; const d = drag; drag = null;
      if (d.kind === 'card' && d.moved) { const c = board(x).cards.find(c => c.id === d.id); if (c) { c.x = d.card.offsetLeft; c.y = d.card.offsetTop; H().commit(true); } }
      if (d.kind === 'link') { d.ln.remove(); const t = document.elementFromPoint(ev.clientX, ev.clientY), to = t && t.closest && t.closest('.wmc'); if (to && to.dataset.c !== d.id) { const b = board(x); if (!b.links.some(l => (l.a === d.id && l.b === to.dataset.c) || (l.b === d.id && l.a === to.dataset.c))) { b.links.push({ a: d.id, b: to.dataset.c }); H().commit(true); } } lines(vp, x); }
    };
    vp.addEventListener('pointerup', up); vp.addEventListener('pointercancel', up);
    vp.addEventListener('wheel', ev => { ev.preventDefault(); const r = vp.getBoundingClientRect(); if (ev.ctrlKey || ev.metaKey) { const z0 = v().z, z = Math.max(.3, Math.min(2, z0 * Math.exp(-ev.deltaY / 300))), mx = ev.clientX - r.left, my = ev.clientY - r.top; v().x = mx - (mx - v().x) * z / z0; v().y = my - (my - v().y) * z / z0; v().z = z; } else { v().x -= ev.deltaX; v().y -= ev.deltaY; } apply(); }, { passive: false });
    vp.addEventListener('click', ev => {
      const z = ev.target.closest('[data-wmz]');
      if (z) { const a = z.dataset.wmz; if (a === 'fit') fit(vp, x); else if (a === 'add') { const r = vp.getBoundingClientRect(); addCard(x, (r.width / 2 - v().x) / v().z - 90, (r.height / 2 - v().y) / v().z - 30); drawBoard(vp, x); const c = vp.querySelector('.wmc:last-of-type .wmct'); if (c) c.focus(); return; } else { const r = vp.getBoundingClientRect(), z0 = v().z, zz = Math.max(.3, Math.min(2, z0 * +a)), mx = r.width / 2, my = r.height / 2; v().x = mx - (mx - v().x) * zz / z0; v().y = my - (my - v().y) * zz / z0; v().z = zz; } apply(); return; }
      const del = ev.target.closest('[data-wmcx]');
      if (del) { const id = del.closest('.wmc').dataset.c, b = board(x), i = b.cards.findIndex(c => c.id === id); if (i < 0) return; const [it] = b.cards.splice(i, 1), ls = b.links.filter(l => l.a === id || l.b === id); b.links = b.links.filter(l => l.a !== id && l.b !== id); H().commit(true); drawBoard(vp, x); H().toast('Card deleted', () => { const bb = board(x); bb.cards.splice(i, 0, it); bb.links.push(...ls); }); }
    });
    vp.addEventListener('dblclick', ev => { if (H().phone || ev.target.closest('.wmc,.wmbz')) return; ev.preventDefault(); });
    vp.addEventListener('focusout', ev => { const t = ev.target.closest && ev.target.closest('.wmct'); if (!t) return; const id = t.closest('.wmc').dataset.c, b = board(x), c = b.cards.find(c => c.id === id); const txt = t.innerText.trim(); if (!c) return; if (!txt) { b.cards = b.cards.filter(k => k.id !== id); b.links = b.links.filter(l => l.a !== id && l.b !== id); H().commit(true); drawBoard(vp, x); return; } if (c.text !== txt) { c.text = txt; if (c.by === 'claude') { c.by = 'jeremy'; t.closest('.wmc').className = 'wmc me'; } H().commit(true); } lines(vp, x); });
  }

  /* ---------- render + events ---------- */
  function render(el) {
    if (!el) return;
    const a = document.activeElement; if (a && el.contains(a) && (a.isContentEditable || a.matches('input,textarea,select'))) return;
    const cur = H().cur(), f = cur && find(cur);
    el.innerHTML = f && f.x.hall && !f.x.hall.out ? room(cur) : gallery();
    const bv = el.querySelector('[data-wmb]');
    if (bv && f) { board(f.x); drawBoard(bv, f.x); bindBoard(bv, f.x); if (BV[f.x.id].pend) requestAnimationFrame(() => { const live = el.querySelector('[data-wmb]'), v = BV[f.x.id]; if (!live || !live.isConnected || !v.pend || live.getBoundingClientRect().width < 50) return; fit(live, f.x); v.pend = false; drawBoard(live, f.x); }); }
    el.querySelectorAll('.wmroom textarea').forEach(t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; });
  }
  let newKind = 'short';
  function hang(x, k, extra) { x.hall = Object.assign({ at: Date.now(), by: 'jeremy', kind: k === 'shorts' ? 'short' : 'long', status: 'cooking', shots: [], lines: [], make: [], links: [], board: { cards: [], links: [] } }, extra || {}); }
  function bind(el) {
    if (el.dataset.wmbound) return; el.dataset.wmbound = '1';
    el.addEventListener('click', ev => {
      const t = ev.target;
      const op = t.closest('[data-wmopen]'); if (op) { ev.preventDefault(); H().go(op.dataset.wmopen); return; }
      if (t.closest('[data-wmback]')) { H().go(null); return; }
      const kb = t.closest('[data-wmkind]'); if (kb) { newKind = kb.dataset.wmkind; kb.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === kb)); return; }
      const cur = H().cur(), f = cur && find(cur);
      const sb = t.closest('[data-wmst]'); if (sb && f) { const was = f.x.hall.status || 'cooking'; f.x.hall.status = sb.dataset.wmst; H().commit(); H().toast(sb.textContent, () => { f.x.hall.status = was; }); return; }
      const fo = t.closest('[data-wmfolder]'); if (fo && H().openFolder) { H().openFolder(fo.dataset.wmfolder); return; }
      if (t.closest('[data-wmout]') && f) { const btn = t.closest('[data-wmout]'); if (!btn.classList.contains('armed')) { btn.classList.add('armed'); btn.textContent = 'Take it down? Tap again'; setTimeout(() => { if (btn.isConnected) { btn.classList.remove('armed'); btn.textContent = 'Take it off the wall'; } }, 3000); return; } f.x.hall.out = Date.now(); H().go(null); H().commit(); H().toast('Taken off the wall', () => { delete f.x.hall.out; }); return; }
    });
    el.addEventListener('change', ev => {
      const c = ev.target.closest('[data-wmshot]'); if (!c) return; const f = find(H().cur()); if (!f) return;
      const s = (f.x.hall.shots || []).find(s => s.id === c.dataset.wmshot); if (!s) return; s.done = c.checked;
      const h = f.x.hall, all = (h.shots || []).length && (h.shots || []).every(s => s.done);
      if (all && (h.status || 'cooking') === 'cooking') { h.status = 'footage'; H().commit(); H().toast('Every shot filmed. Hand it over and say “make ' + title(f.x) + '.”', null); return; }
      H().commit(); });
    el.addEventListener('focusout', ev => {
      const t = ev.target, f = find(H().cur()); if (!f) return;
      if (t.dataset && t.dataset.wmed) { const v = t.innerText.trim(), k = t.dataset.wmed; if ((f.x.hall[k] || '') !== v && !(k === 'title' && v === title(f.x))) { f.x.hall[k] = v; H().commit(true); } return; }
      if (t.dataset && t.dataset.wmline) { const l = (f.x.hall.lines || []).find(l => l.id === t.dataset.wmline); if (l && (l.a || '') !== t.value) { l.a = t.value; H().commit(true); } }
    });
    el.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.dataset && ev.target.dataset.wmed) { ev.preventDefault(); ev.target.blur(); } });
    el.addEventListener('input', ev => { if (ev.target.matches('.wmroom textarea')) { ev.target.style.height = 'auto'; ev.target.style.height = ev.target.scrollHeight + 'px'; } });
    el.addEventListener('submit', ev => {
      const fm = ev.target.closest('[data-wmform]'); if (!fm) return; ev.preventDefault();
      const S = H().S(), kind = fm.dataset.wmform;
      if (kind === 'new') { const ta = fm.querySelector('textarea'), v = ta.value.trim(); if (!v) { ta.focus(); return; }
        let x; if (newKind === 'short') { x = { id: 'sh-' + id8(), by: 'jeremy', text: v, said: v, at: Date.now(), status: 'idea' }; S.shorts.unshift(x); hang(x, 'shorts'); }
        else { x = { id: 'c-' + id8(), by: 'jeremy', raw: 1, text: v, said: v, title: v.split(/[.!?\n]/)[0].slice(0, 70), at: Date.now() }; S.concepts.unshift(x); hang(x, 'concepts', { kind: 'long' }); }
        ta.value = ''; H().commit(); H().toast('Hung in the Wemby Hall', () => { const a = newKind === 'short' ? S.shorts : S.concepts, i = a.indexOf(x); if (i >= 0) a.splice(i, 1); }); H().go(x.id); return; }
      if (kind === 'pick') { const id = fm.querySelector('select').value, f = id && find(id); if (!f) return; const had = f.x.hall; if (had) delete had.out; else hang(f.x, f.k); H().commit(); H().toast('Hung in the Wemby Hall', () => { if (had) had.out = Date.now(); else delete f.x.hall; }); H().go(id); return; }
      if (kind === 'shot') { const inp = fm.querySelector('input'), v = inp.value.trim(), f = find(H().cur()); if (!v || !f) return; (f.x.hall.shots = f.x.hall.shots || []).push({ id: 's' + id8(), t: v, done: false }); inp.value = ''; H().commit(); return; }
    });
  }
  function count() { return all().length; }
  function hangItem(id) { const f = find(id); if (!f) return false; if (f.x.hall) { delete f.x.hall.out; } else hang(f.x, f.k); H().commit(); return true; }
  return { all, find, render, bind, count, hangItem, title };
})();

const clone = v => JSON.parse(JSON.stringify(v));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fmtD = t => t ? new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';
const ago = t => { if (!t) return ''; const s = (Date.now() - t) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago'; return fmtD(t); };
const words = t => (String(t || '').trim().match(/\S+/g) || []).length;
const spoken = t => { const s = Math.round(words(t) / 2.5); return s < 60 ? `about ${s} sec` : `about ${Math.floor(s / 60)} min ${s % 60 ? (s % 60) + ' sec' : ''}`.trim(); };
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ICON = {
  right: '<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>',
  left: '<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  grip: '<svg viewBox="0 0 24 24"><path d="M5 9h14M5 15h14"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 5v14l12-7Z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>',
  film: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/></svg>',
  todo: '<svg viewBox="0 0 24 24"><path d="m4 7 2 2 4-4M4 16l2 2 4-4M13 7h7M13 16h7"/></svg>',
  canvas: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><path d="M11 7h4a2 2 0 0 1 2 2v4"/></svg>',
  folder: '<svg viewBox="0 0 24 24"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5Z"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>',
  camera: '<svg viewBox="0 0 24 24"><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.5-2h5.6l1.5 2h2.2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5Z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  money: '<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
  ideas: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/></svg>',
};

/* ---------------- the show's shape (same as the Mac app) ---------------- */
const STAGES = [['idea', 'Idea'], ['scripted', 'Concept ready'], ['recorded', 'Recorded'], ['edited', 'Edited'], ['published', 'Published']];
const BEATS = [
  { k: 'hook', t: 'Cold open', m: '1 min', p: 'The moment that hooks people in the first ten seconds. Claude cuts it from your best lines after you record.' },
  { k: 'intro', t: 'Hello and today’s question', m: '2 min', p: '[Who you are, in one line.] [Today’s question, in your words.]' },
  { k: 'build', t: 'Look at what AI can do', m: '13 min', p: 'The real thing you built or lived: the tool, the problem, what worked, what broke.', k2: 'onscreen', p2: 'What viewers see on screen.' },
  { k: 'turn', t: 'The turn', m: '1 line', p: '“That’s what it can do. Now… what’s it doing to us?”' },
  { k: 'faith', t: '…what it can do to us', m: '13 min', p: 'One honest question. A story, a line of Scripture, a worry.' },
  { k: 'steal', t: 'Steal this build', m: '2 min', p: 'The prompt or file viewers can copy from the show notes.' },
  { k: 'pitch', t: 'Pitch an App', m: '3 min', p: 'A listener’s app idea: whose pitch, your gut call (build it, tweak it or pass), and what AI built on camera.', hot: 1 },
  { k: 'close', t: 'Close', m: '1 min', p: 'Where to find the show, and a tease for next time.' }];
const SHST = [['idea', 'To film'], ['filmed', 'Filmed'], ['posted', 'Posted']];
const DETAILS = [['role', 'Its role in the run', 'The proof, the price tag, the fun one…'], ['why', 'How it fits', 'Why this episode, why here.'], ['short', 'Short or clip', 'The 30-second version for Shorts and Reels.'], ['prod', 'Production notes', 'Cameras, setup, where things live.'], ['notes', 'Notes', 'Anything else.']];

const norm = d => { d = d && typeof d === 'object' ? d : {}; const a = k => Array.isArray(d[k]) ? d[k] : []; const c = d.canvas && typeof d.canvas === 'object' ? d.canvas : {}; const b = k => Array.isArray(c[k]) ? c[k] : []; return { episodes: a('episodes'), concepts: a('concepts'), todos: a('todos'), notes: a('notes'), shorts: a('shorts'), canvas: { notes: b('notes'), links: b('links'), groups: b('groups') } }; };
const epLabel = e => e.n === 0 ? 'Trailer' : 'Episode ' + e.n;
const epNum = e => e.n === 0 ? 'T' : String(e.n);
const stageIx = e => Math.max(0, STAGES.findIndex(s => s[0] === e.stage));
const sortedEps = () => [...S.episodes].sort((a, b) => (a.n ?? 99) - (b.n ?? 99));
const isMine = x => x.by === 'jeremy' || (x.raw && x.by !== 'claude');
const filled = (e, k) => !!String(e[k] || '').trim();
const beatsDone = e => BEATS.filter(b => filled(e, b.k)).length;
const dots = e => `<span class="dots" aria-label="${beatsDone(e)} of ${BEATS.length} beats">${BEATS.map(b => `<i class="${filled(e, b.k) ? 'on' : ''}${b.hot ? ' hot' : ''}"></i>`).join('')}</span>`;
const ep = id => S.episodes.find(e => e.id === id);

/* ---------------- three-way merge (identical copy runs in the Mac app) ---------------- */
const Merge = (() => {
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const canon = v => JSON.stringify(v === undefined ? null : v, (k, x) => isObj(x) ? Object.keys(x).sort().reduce((o, y) => (o[y] = x[y], o), {}) : x);
  const eq = (a, b) => (a === undefined) === (b === undefined) && canon(a) === canon(b);
  const keyOf = x => isObj(x) ? (x.id != null ? 'i:' + x.id : (x.a != null && x.b != null ? 'l:' + x.a + '>' + x.b : null)) : null;
  const idArr = a => Array.isArray(a) && a.every(x => keyOf(x) != null);
  function merge(b, l, r) {
    if (eq(l, r)) return l;
    if (eq(b, l)) return r;
    if (eq(b, r)) return l;
    if (idArr(l) && idArr(r) && (b == null || idArr(b))) return mergeArr(b || [], l, r);
    if (isObj(l) && isObj(r)) {
      const bb = isObj(b) ? b : {}, out = {};
      for (const k of new Set([...Object.keys(r), ...Object.keys(l)])) { const v = merge(bb[k], l[k], r[k]); if (v !== undefined) out[k] = v; }
      return out;
    }
    return l;
  }
  function mergeArr(b, l, r) {
    const B = new Map(b.map(x => [keyOf(x), x])), L = new Map(l.map(x => [keyOf(x), x])), R = new Map(r.map(x => [keyOf(x), x]));
    const order = r.map(keyOf);
    l.forEach((x, i) => { const k = keyOf(x); if (!R.has(k)) { const at = i ? order.indexOf(keyOf(l[i - 1])) : -1; order.splice(at + 1, 0, k); } });
    const out = [], seen = new Set();
    for (const k of order) {
      if (seen.has(k)) continue; seen.add(k);
      const bi = B.get(k), li = L.get(k), ri = R.get(k); let v;
      if (li === undefined && ri === undefined) v = undefined;
      else if (bi !== undefined && li === undefined) v = eq(bi, ri) ? undefined : ri;
      else if (bi !== undefined && ri === undefined) v = eq(bi, li) ? undefined : li;
      else if (li === undefined) v = ri;
      else if (ri === undefined) v = li;
      else v = merge(bi, li, ri);
      if (v !== undefined) out.push(v);
    }
    return out;
  }
  return { merge, eq };
})();

/* ---------------- storage ---------------- */
const K = { doc: 'hq.doc', base: 'hq.base', sha: 'hq.sha', set: 'hq.settings', files: 'hq.files', jrn: 'hq.jrn', sup: 'hq.sup', last: 'hq.last' };
const lget = (k, d = null) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } };
const lset = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } };
// His words: when the phone is full, drop the copies sync can fetch again; if it's still full, say so
// on screen until a save works again.
const fullKeys = new Set();
const keep = (k, v) => {
  let ok = lset(k, v);
  if (!ok) { lset(K.jrn, null); lset(K.files, null); ok = lset(k, v); }
  ok ? fullKeys.delete(k) : fullKeys.add(k);
  let n = document.getElementById('fullnote');
  if (!fullKeys.size) { if (n) n.remove(); return; }
  if (n) return;
  n = document.createElement('div'); n.id = 'fullnote'; n.setAttribute('role', 'alert');
  n.textContent = 'This iPhone is out of room, so your newest changes are only kept while the app stays open. '
    + (SET ? 'Stay online so they reach your Mac, and free up space on the iPhone.' : 'Free up space on the iPhone before closing the app.');
  n.onclick = () => n.remove();
  document.body.appendChild(n);
};
let S = norm(lget(K.doc));
let BASE = lget(K.base);
let SHA = lget(K.sha);
let FILESDOC = lget(K.files);
let JDOC = lget(K.jrn);
const superseded = new Set(lget(K.sup, []));
const persist = () => keep(K.doc, S);

/* Settings live in localStorage and in a first-party cookie, so setting up in Safari carries over when you
   Add to Home Screen (iOS copies the site's cookies into the new app at that moment). */
const COOKIE = 'showhq';
const b64urlE = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64urlD = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
function loadSettings() {
  let s = lget(K.set);
  if (!s) { try { const m = document.cookie.split(/;\s*/).find(x => x.startsWith(COOKIE + '=')); if (m) s = JSON.parse(b64urlD(m.slice(COOKIE.length + 1))); } catch (_) { } }
  return s && s.owner && s.repo && s.token ? { owner: s.owner, repo: s.repo, token: s.token } : null;
}
function saveSettings(s) {
  lset(K.set, s);
  const path = location.pathname.replace(/[^/]*$/, '');
  if (s) document.cookie = `${COOKIE}=${b64urlE(JSON.stringify(s))}; Max-Age=31536000; Path=${path}; SameSite=Strict${location.protocol === 'https:' ? '; Secure' : ''}`;
  else document.cookie = `${COOKIE}=; Max-Age=0; Path=${path}`;
}
let SET = loadSettings();

/* ---------------- GitHub ---------------- */
const b64e = s => { const b = new TextEncoder().encode(s); let x = ''; for (let i = 0; i < b.length; i += 0x8000) x += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(x); };
const b64d = s => new TextDecoder().decode(Uint8Array.from(atob(String(s).replace(/\s/g, '')), c => c.charCodeAt(0)));
class GitHub {
  constructor(s) { this.s = s; this.base = `https://api.github.com/repos/${encodeURIComponent(s.owner)}/${encodeURIComponent(s.repo)}`; }
  async req(method, path, body, allow = []) {
    for (let attempt = 0; ; attempt++) {
      try { return await this.once(method, path, body, allow); }
      catch (e) {
        const busy = e.offline || e.status >= 500 || e.status === 429;
        if (!busy || attempt >= 2 || (e.offline && !navigator.onLine)) throw e;
        await sleep(1200 * (attempt + 1) ** 2);
      }
    }
  }
  async once(method, path, body, allow) {
    let res;
    try {
      res = await fetch(this.base + path, { method, cache: 'no-store', headers: { Authorization: `Bearer ${this.s.token}`, Accept: 'application/vnd.github+json', ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
    } catch (_) { const err = new Error('You appear to be offline.'); err.offline = true; throw err; }
    if (!res.ok) {
      if (allow.includes(res.status)) return null;
      let msg = ''; try { msg = (await res.json()).message || ''; } catch (_) { }
      const err = new Error(msg || `GitHub error ${res.status}`); err.status = res.status; throw err;
    }
    return res.status === 204 ? null : res.json();
  }
  repo() { return this.req('GET', ''); }
  async get(path) { const r = await this.req('GET', `/contents/${path}`, null, [404]); return r && r.content != null ? { sha: r.sha, text: b64d(r.content) } : null; }
  put(path, text, sha, message) { return this.req('PUT', `/contents/${path}`, { message, content: b64e(text), ...(sha ? { sha } : {}) }); }
}
let gh = SET ? new GitHub(SET) : null;

/* ---------------- sync ---------------- */
const DOC = 'hq.json', FILES = 'files.json', JOURNEY = 'journey.json';
let syncing = false, again = false, syncT = null, lastOk = lget(K.last, 0), syncErr = null, filesAt = 0;
function setSync(state, err) {
  syncErr = err || null;
  const b = $('#sync'); if (!b) return;
  b.dataset.s = state;
  $('#synctx').textContent = !SET ? 'This phone' : state === 'busy' ? 'Syncing' : state === 'pending' ? 'Saving' : state === 'ok' ? 'Synced' : state === 'off' ? 'Offline' : state === 'err' ? 'Sync problem' : 'Synced';
}
function scheduleSync(ms = 1200) { if (!SET) return; clearTimeout(syncT); syncT = setTimeout(sync, ms); if (!syncing) setSync('pending'); }
async function sync() {
  if (!SET || !gh) return;
  if (syncing) { again = true; return; }
  syncing = true; clearTimeout(syncT); setSync('busy');
  try {
    for (let tries = 0; ; tries++) {
      const got = await gh.get(DOC);
      let remote = null, sha = null;
      if (got) {
        if (superseded.has(got.sha) && BASE) { remote = BASE; sha = SHA; } // GitHub sometimes serves the copy we just replaced for a few seconds
        else { remote = norm(JSON.parse(got.text)); sha = got.sha; }
      }
      const merged = norm(remote ? Merge.merge(BASE, S, remote) : S);
      if (!Merge.eq(merged, S)) { S = clone(merged); persist(); softRender(); }
      if (!remote || !Merge.eq(merged, remote)) {
        try {
          const r = await gh.put(DOC, JSON.stringify(merged, null, 1) + '\n', sha, 'Show HQ: update from iPhone');
          if (sha) { superseded.add(sha); lset(K.sup, [...superseded].slice(-40)); }
          SHA = r.content.sha;
        } catch (e) { if ((e.status === 409 || e.status === 422) && tries < 3) { await sleep(600); continue; } throw e; }
      } else SHA = sha;
      BASE = clone(merged); lset(K.base, BASE); lset(K.sha, SHA); break;
    }
    await bizSync();
    lastOk = Date.now(); lset(K.last, lastOk); setSync('ok');
    if (Date.now() - filesAt > 5 * 60e3) { filesAt = Date.now(); gh.get(FILES).then(f => { if (f) { FILESDOC = JSON.parse(f.text); lset(K.files, FILESDOC); if (route()[0] === 'files') softRender(); } }).catch(() => { });
      gh.get(JOURNEY).then(f => { if (f) { JDOC = JSON.parse(f.text); lset(K.jrn, JDOC); if (['ep', 'claude', 'canvas'].includes(route()[0])) softRender(); } }).catch(() => { }); }
  } catch (e) {
    setSync(e.offline ? 'off' : 'err', e);
    if (e.status === 401) toast('GitHub didn’t accept the access token. Open Settings to reconnect.');
  }
  syncing = false;
  if (again) { again = false; sync(); }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); else if (syncT) sync(); });
setInterval(() => { if (document.visibilityState === 'visible' && !syncing) sync(); }, 30000);
addEventListener('online', () => sync());

function commit(quiet) { persist(); scheduleSync(); if (!quiet) render(); }

/* ---------------- toast ---------------- */
let undoFn = null, toastT = null;
function toast(msg, fn) {
  undoFn = fn || null; $('#toastmsg').textContent = msg; $('#undo').hidden = !fn; $('#toast').hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { $('#toast').hidden = true; undoFn = null; }, 5000);
}
$('#undo').onclick = () => { if (undoFn) { undoFn(); undoFn = null; commit(); } $('#toast').hidden = true; };
function arm(btn, fn, txt = 'Delete?') {
  if (btn.classList.contains('armed')) { fn(); return; }
  const old = btn.innerHTML; btn.classList.add('armed'); btn.textContent = txt;
  setTimeout(() => { if (btn.isConnected) { btn.classList.remove('armed'); btn.innerHTML = old; } }, 3000);
}
function removeFrom(arr, id, label) { const i = arr.findIndex(x => x.id === id); if (i < 0) return; const [it] = arr.splice(i, 1); commit(); toast(label + ' deleted', () => arr.splice(i, 0, it)); }

/* ---------------- routing ---------------- */
const route = () => (location.hash || '#/today').replace(/^#\/?/, '').split('/').map(decodeURIComponent);
const TABOF = { wemby: 'more', today: 'today', ideas: 'ideas', claude: 'ideas', episodes: 'episodes', ep: 'episodes', more: 'more', promo: 'more', todos: 'more', canvas: 'canvas', files: 'more', settings: 'more', money: 'more' };
let pendingRender = false;
function typing() { const a = document.activeElement; return a && a.matches('input,textarea,select') && (a.closest('#view') || a.closest('#sheet')); }
function softRender() { if (typing() || !$('#sheet').hidden) { pendingRender = true; return; } render(); }
document.addEventListener('focusin', e => { if (e.target.matches('textarea,input:not([type=checkbox]):not([type=range])')) document.body.classList.add('typing'); });
document.addEventListener('focusout', () => setTimeout(() => { if (!typing()) { document.body.classList.remove('typing'); if (pendingRender && $('#sheet').hidden) { pendingRender = false; render(); } } }, 60));

function render() {
  const r = route(), v = $('#view');
  if (r[0].startsWith('connect=')) { handleConnect(r[0].slice(8)); return; }
  if (!SET && !lget('hq.local') && r[0] !== 'settings') { setTop('', null); v.innerHTML = vSetup(); afterSetup(); $('#tabs').hidden = true; return; }
  $('#tabs').hidden = false;
  const tab = TABOF[r[0]] || 'today';
  $$('#tabs a').forEach(a => a.setAttribute('aria-current', a.dataset.tab === tab ? 'page' : 'false'));
  const views = { wemby: vWemby, today: vToday, ideas: vIdeas, claude: vClaude, episodes: vEpisodes, ep: vStory, more: vMore, promo: vPromo, todos: vTodos, canvas: vCanvas, files: vFiles, settings: vSettings, money: vMoney };
  const fn = views[r[0]] || vToday;
  v.innerHTML = fn(r);
  (AFTER[r[0]] || (() => { }))(r);
}
const AFTER = {};
function setTop(title, back) {
  $('#ttl').textContent = title || '';
  const b = $('#back'); b.hidden = !back;
  if (back) { $('#backlbl').textContent = back[0]; b.onclick = () => { location.hash = back[1]; }; }
}
let lastRoute = '';
addEventListener('hashchange', () => { const h = location.hash; render(); if (h.split('/').slice(0, 2).join('/') !== lastRoute) { scrollTo(0, 0); } lastRoute = h.split('/').slice(0, 2).join('/'); });
addEventListener('scroll', () => $('#top').classList.toggle('lined', scrollY > 30), { passive: true });

/* ---------------- views: today ---------------- */
const recorded = e => stageIx(e) >= 2;
const blanks = t => (String(t || '').match(/\[[^\]]+\]/g) || []).length;
function nextShoot() { const todo = sortedEps().filter(e => !recorded(e)); return todo.find(e => e.n !== 0) || todo[0] || null; }
function vToday() {
  setTop('Today', null);
  const h = new Date().getHours(), hi = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const eps = sortedEps(), next = nextShoot(), after = next ? eps.filter(e => !recorded(e))[eps.filter(e => !recorded(e)).indexOf(next) + 1] : null;
  const todos = S.todos.filter(t => !t.done);
  const raw = S.concepts.filter(c => c.raw);
  const emptyShow = !S.episodes.length && !S.concepts.length;
  const wait = [];
  if (next && blanks(next.yours)) wait.push(`<li><a class="card tap wrow" href="#/ep/${esc(next.id)}"><small>${esc(epLabel(next))} · before you film</small><b>Fill ${blanks(next.yours)} blank${blanks(next.yours) === 1 ? '' : 's'} in Your part</b></a></li>`);
  if (raw.length) wait.push(`<li><a class="card tap wrow" href="#/ideas"><small>Ideas</small><b>${raw.length} idea${raw.length === 1 ? '' : 's'} you dropped, ready to grow</b></a></li>`);
  const ready = [...S.episodes.filter(e => e.stage === 'edited').map(e => `<li><a class="card tap wrow" href="#/ep/${esc(e.id)}"><small>${esc(epLabel(e))} · edited</small><b>${esc(e.title || 'Untitled')}</b><em>Ready to publish</em></a></li>`),
    ...S.shorts.filter(x => x.status === 'filmed').map(x => `<li><a class="card tap wrow" href="#/promo"><small>Promo video · filmed</small><b>${esc(String(x.text || '').slice(0, 90))}</b><em>Ready to post</em></a></li>`)];
  return `${!isStandalone() ? a2hs() : ''}${!SET ? `<section class="card" style="border:2px solid var(--red,#FF4F00)"><span class="lbl">Not connected</span><p style="margin:0 0 10px">This phone isn’t getting your show yet. On your Mac: PBA app, <b>Phone sync</b>, <b>Copy link for iPhone</b>. Then tap below.</p><button class="btn red wide" data-act="pastelink">Paste link from my Mac</button></section>` : ''}
  <div class="hero"><div>
  <h1 class="hello">${esc(hi)},<br><span>Jeremy</span></h1>
  <p class="date">${esc(new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }))}</p></div></div>
  <button class="catch" data-act="capture"><b>${ICON.plus}</b>Catch an idea…</button>
  <button class="catch rc" data-act="bzsnap"><b>${ICON.camera}</b>Snap a receipt…</button>
  ${emptyShow ? `<div class="card" style="margin-top:14px"><b>Your show is on its way.</b><p class="muted small" style="margin:6px 0 0">${SET ? 'Open the PBA app on your Mac once. It sends your episodes, ideas and storyboards here, and keeps both in step from then on.' : 'This phone isn’t syncing yet. Connect it in Settings to bring your show over from the Mac.'}</p></div>` : ''}
  ${weekCard(next)}
  ${wmToday()}
  ${next ? `<section class="next"><p class="nl"><span>Next shoot · ${esc(epLabel(next))}</span><span>${esc(next.role || STAGES[stageIx(next)][1])}</span></p>
    <h2>${esc(next.title || 'Untitled')}</h2>
    <p class="meter"><span><b>${beatsDone(next)}</b> of ${BEATS.length} beats</span><span><b>${jSteps(next.id).length}</b> journey steps</span><span><b>${blanks(next.yours)}</b> blanks</span></p>
    <div class="row"><a class="btn red" style="flex:1;text-decoration:none" href="#/ep/${esc(next.id)}">Open episode</a></div>
    ${after ? `<p class="then">Then: <a href="#/ep/${esc(after.id)}">${esc(epLabel(after))}, ${esc(after.title || 'Untitled')}</a></p>` : ''}</section>` : ''}
  <div class="h2"><h2>Waiting on you</h2><a href="#/todos">All to-dos</a></div>
  <ul class="list">${wait.join('')}${todos.slice(0, 4).map(todoLi).join('')}</ul>${!wait.length && !todos.length ? `<div class="empty">Nothing waiting. Go make something.</div>` : ''}
  ${ready.length ? `<div class="h2"><h2>Ready to post</h2></div><ul class="list">${ready.join('')}</ul>` : ''}
  ${eps.length ? `<div class="h2"><h2>The season</h2><a href="#/episodes">All episodes</a></div>
  <div class="season">${eps.map(e => `<button data-go="#/ep/${esc(e.id)}"><b>${esc(epNum(e))}</b><span class="t">${esc(e.title || 'Untitled')}</span><span class="sg s${stageIx(e)}" style="align-self:flex-start">${esc(STAGES[stageIx(e)][1])}</span>${dots(e)}</button>`).join('')}</div>` : ''}`;
}
const a2hs = () => `<div class="a2hs">${ICON.share}<span><b>Make it an app.</b> Tap Share, then <b>Add to Home Screen</b>. It opens full screen, already connected.</span></div>`;
const todoLi = t => `<li class="card todo${t.done ? ' done' : ''}" data-tid="${esc(t.id)}"><button class="chk" data-act="tick" aria-label="${t.done ? 'Mark not done' : 'Mark done'}">${ICON.check}</button><textarea class="tx" rows="1" data-todo="${esc(t.id)}" aria-label="To-do">${esc(t.text)}</textarea><button class="ib" data-act="deltodo" aria-label="Delete">${ICON.x}</button></li>`;

/* ---------------- views: ideas ---------------- */
const rawCard = c => `<li class="card idea" data-cid="${esc(c.id)}"><div class="meta"><span class="pill me">Your idea</span><span class="when">${esc(fmtD(c.at))}</span></div>
  <p class="tx tap" data-act="editraw">${esc(c.text)}</p>
  <div class="act"><button class="ib" data-act="delconcept" aria-label="Delete">${ICON.trash}</button><button class="btn line" data-act="editraw">Edit</button><button class="btn red" data-act="promote">Add to the run</button></div></li>`;
function vIdeas() {
  setTop('Ideas', null);
  const raw = S.concepts.filter(c => c.raw).sort((a, b) => (b.at || 0) - (a.at || 0));
  const mineConcepts = S.concepts.filter(c => !c.raw && isMine(c));
  const inRun = sortedEps().filter(isMine);
  const later = S.concepts.filter(c => !c.raw && c.by === 'claude');
  return `<h1 class="ptitle">Id<span class="r">eas</span></h1><p class="psub">Yours first, in your own words. Claude’s are further down, kept apart.</p>
  <button class="catch" data-act="capture"><b>${ICON.plus}</b>Catch an idea…</button>
  <div class="h2"><h2>Yours</h2><span class="muted small">${raw.length + mineConcepts.length}</span></div>
  ${raw.length + mineConcepts.length ? `<ul class="list">${raw.map(rawCard).join('')}${mineConcepts.map(conceptCard).join('')}</ul>` : `<div class="empty">Nothing waiting. Tap the orange + any time something happens.</div>`}
  <div class="h2"><h2>In the run</h2><a href="#/episodes">Episodes</a></div>
  ${inRun.length ? `<ul class="list">${inRun.map(e => `<li><a class="card idea tap" style="text-decoration:none" href="#/ep/${esc(e.id)}"><div class="meta"><span class="where">${esc(epLabel(e))}${e.role ? ' · ' + esc(e.role) : ''}</span><span class="when">${dots(e)}</span></div><h3>${esc(e.title || 'Untitled')}</h3>${e.said ? `<p class="said">“${esc(e.said)}”<small>You, ${esc(e.saidAt || '')}</small></p>` : ''}</a></li>`).join('')}</ul>` : `<div class="empty">None yet.</div>`}
  ${(() => { const fresh = later.filter(c => c.ci).sort((a, b) => (b.at || 0) - (a.at || 0)); return later.length ? `<section class="cllane"><div class="h2" style="margin-top:0"><h2>Claude’s</h2><a href="#/claude">See all</a></div><p class="muted small" style="margin:-4px 0 10px">Pitches from your real work. Never counted as yours until you move one over.</p>
    <ul class="list">${fresh.map(c => `<li class="card ci" data-cid="${esc(c.id)}"><div class="meta"><span class="pill cl">Claude’s pitch</span></div><h3>${esc(c.title || 'Untitled')}</h3>${c.blurb ? `<p class="muted small" style="margin:0">${esc(c.blurb)}</p>` : ''}<div class="act"><a class="btn line" style="text-decoration:none" href="#/claude">Open</a><button class="btn" data-act="cimove">Move to My ideas</button></div></li>`).join('')}</ul>
    ${later.length > fresh.length ? `<a class="card tap cilink" href="#/claude"><span><b>Older Claude ideas</b><small>${later.length - fresh.length} more</small></span>${ICON.right}</a>` : ''}</section>` : ''; })()}`;
}
const conceptCard = c => `<li class="card idea" data-cid="${esc(c.id)}"><div class="meta">${isMine(c) ? '<span class="pill me">Your idea</span>' : '<span class="pill cl">Claude’s idea</span>'}${c.from === 'claude' ? '<span class="when">From Claude ideas</span>' : ''}</div><h3>${esc(c.title || 'Untitled')}</h3>${c.blurb || c.hook ? `<p class="muted small" style="margin:0">${esc(c.blurb || c.hook)}</p>` : ''}<div class="act"><button class="btn red" data-act="promote">Add to the run</button></div></li>`;

/* ---------------- views: claude ideas ---------------- */
let ciOpen = null;
const ciCard = c => {
  const flow = Array.isArray(c.flow) ? c.flow : [], open = ciOpen === c.id, hasJ = jSteps(c.id).length > 0;
  const lab = t => { t = String(t || ''); return t === t.toUpperCase() ? t.charAt(0) + t.slice(1).toLowerCase() : t; };
  return `<li class="card ci" data-cid="${esc(c.id)}"><div class="meta"><span class="pill cl">Claude’s idea</span>${flow.length ? `<span class="when">${flow.length} beats</span>` : ''}</div>
  <h3 class="tap" data-act="ciedit" data-k="title">${esc(c.title || 'Untitled')}</h3>
  ${c.blurb ? `<p class="tap" style="margin:0" data-act="ciedit" data-k="blurb">${esc(c.blurb)}</p>` : ''}
  ${c.hook ? `<p class="cihalf"><span class="lbl">Look at what AI can do</span>${esc(c.hook)}</p>` : ''}
  ${c.question ? `<p class="cihalf"><span class="lbl">…what it can do to us</span>${esc(c.question)}</p>` : ''}
  ${open ? `${c.build ? `<p class="muted small" style="margin:0"><b>Where it comes from:</b> ${esc(c.build)}</p>` : ''}${c.yours ? `<p class="muted small" style="margin:0"><b>Your part:</b> ${esc(c.yours)}</p>` : ''}
    ${jSteps(c.id).length ? jHTML(c.id, c.hook, c.question) : flow.length ? `<span class="lbl">Filming flow</span><ol class="ciflow">${flow.map(f => `<li><b>${esc(lab(f[0]))}</b><span>${esc(f[1] || '')}</span></li>`).join('')}</ol>` : ''}` : ''}
  <div class="act">${c.build || flow.length || hasJ ? `<button class="btn line" data-act="ciopen">${open ? 'Less' : 'Journey'}</button>` : ''}<button class="btn line" data-act="ciedit">Edit</button><button class="ib" data-act="cidel" aria-label="Delete">${ICON.trash}</button><button class="btn red" data-act="cimove">Move to My ideas</button></div></li>`;
};
function vClaude() {
  setTop('Claude ideas', ['My ideas', '#/ideas']);
  const all = S.concepts.filter(c => c.by === 'claude' && !c.raw), fresh = all.filter(c => c.ci).sort((a, b) => (b.at || 0) - (a.at || 0)), old = all.filter(c => !c.ci);
  return `<h1 class="ptitle">Claude <span class="r">ideas</span></h1><p class="psub">Episodes Claude pitched from things you really built. They stay out of My ideas until you move one over.</p>
  ${fresh.length ? `<ul class="list">${fresh.map(ciCard).join('')}</ul>` : `<div class="empty">No new pitches right now.</div>`}
  ${old.length ? `<details class="later"><summary><span>Older Claude ideas</span><span class="muted small">${old.length}</span></summary><ul class="list">${old.map(ciCard).join('')}</ul></details>` : ''}`;
}
const CIK = [['title', 'Title'], ['blurb', 'The idea'], ['hook', 'Look at what AI can do'], ['question', '…what it can do to us'], ['yours', 'Your part']];
function editCI(id, k) {
  const c = S.concepts.find(x => x.id === id); if (!c) return;
  const j = Math.max(0, CIK.findIndex(x => x[0] === k)), [key, title] = CIK[j];
  openEditor({ small: 'Claude idea · ' + (c.title || ''), title, value: c[key] || '', focus: true,
    onInput: v => { const x = S.concepts.find(y => y.id === id); if (x) { x[key] = v; commit(true); } },
    prev: j > 0 ? () => editCI(id, CIK[j - 1][0]) : null, next: j < CIK.length - 1 ? () => editCI(id, CIK[j + 1][0]) : null });
}
function moveCI(id) {
  const c = S.concepts.find(x => x.id === id); if (!c) return;
  const prev = { by: c.by, from: c.from, movedAt: c.movedAt };
  c.by = 'jeremy'; c.from = 'claude'; c.movedAt = Date.now(); commit();
  toast('Moved to My ideas. It’s yours now.', () => { const x = S.concepts.find(y => y.id === id); if (x) { x.by = prev.by; if (prev.from == null) delete x.from; else x.from = prev.from; if (prev.movedAt == null) delete x.movedAt; else x.movedAt = prev.movedAt; commit(); } });
}

function newEpisode(fields = {}) { const n = Math.max(0, ...S.episodes.map(e => +e.n || 0)) + 1; const e = { id: uid(), n, title: '', stage: 'idea', ...fields }; S.episodes.push(e); return e; }
function promote(id) {
  const ci = S.concepts.findIndex(x => x.id === id); if (ci < 0) return;
  const [c] = S.concepts.splice(ci, 1);
  const { id: _i, raw, text, at, question, source, ...rest } = c;
  const e = newEpisode(raw ? { title: (text || '').split('\n')[0].slice(0, 70), build: text || '', by: c.by || 'jeremy', said: text || '', saidAt: fmtD(at) } : { ...rest, ...(c.pack ? { id: c.pack } : {}), faith: question || '', prod: source ? 'From: ' + source : '' });
  if (isMine(e)) e.slot = e.n;
  commit(); toast(epLabel(e) + ' added to the run', () => { S.episodes = S.episodes.filter(y => y.id !== e.id); S.concepts.splice(ci, 0, c); history.back(); });
  location.hash = '#/ep/' + e.id;
}

/* ---------------- views: episodes ---------------- */
function vEpisodes() {
  setTop('Episodes', null);
  const eps = sortedEps();
  return `<h1 class="ptitle">The <span class="r">run</span></h1><p class="psub">In show order. Hold the handle and drag to reorder. Tap one for its storyboard.</p>
  ${eps.length ? `<ol class="run" id="run">${eps.map(e => `<li class="rrow${e.n === 0 ? ' pin' : ''}" data-rid="${esc(e.id)}"><span class="num">${esc(epNum(e))}</span>
    <a class="main" style="text-decoration:none" href="#/ep/${esc(e.id)}"><span class="rl">${esc(epLabel(e))}${e.role ? ' · ' + esc(e.role) : ''}</span><span class="rt">${esc(e.title || 'Untitled')}</span><span class="rm"><span class="sg s${stageIx(e)}">${esc(STAGES[stageIx(e)][1])}</span>${dots(e)}</span></a>
    <span class="grip" aria-label="Drag to reorder">${e.n === 0 ? '' : ICON.grip}</span></li>`).join('')}</ol>` : `<div class="empty">No episodes yet.</div>`}
  <button class="btn line wide" style="margin-top:14px" data-act="newep">${ICON.plus} New episode</button>`;
}
AFTER.episodes = () => {
  const list = $('#run'); if (!list) return;
  let drag = null;
  const start = (target, y) => {
    const g = target.closest && target.closest('.grip'); if (!g) return false; const row = g.closest('.rrow'); if (!row || row.classList.contains('pin')) return false;
    drag = { row, y0: y, off: 0 }; row.classList.add('lift'); navigator.vibrate?.(8); return true;
  };
  const move = y => {
    const { row } = drag; let dy = y - drag.y0 + drag.off;
    const prev = row.previousElementSibling, next = row.nextElementSibling;
    if (next && dy > next.offsetHeight / 2 + 4) { next.after(row); drag.off -= next.offsetHeight + 8; }
    else if (prev && !prev.classList.contains('pin') && dy < -(prev.offsetHeight / 2 + 4)) { prev.before(row); drag.off += prev.offsetHeight + 8; }
    dy = y - drag.y0 + drag.off;
    row.style.transform = `translateY(${dy}px) scale(1.02)`;
    if (y < 110) scrollBy(0, -8); else if (y > innerHeight - 120) scrollBy(0, 8);
  };
  const end = () => {
    if (!drag) return; const { row } = drag; drag = null; row.classList.remove('lift'); row.style.transform = '';
    const eps = $$('.rrow', list).map(r => ep(r.dataset.rid)).filter(e => e && e.n !== 0);
    const prev = eps.map(e => [e, e.n, e.slot]);
    eps.forEach((e, i) => { e.n = i + 1; if (e.slot != null || isMine(e)) e.slot = i + 1; });
    if (prev.some(([e, n]) => e.n !== n)) { commit(); toast('New order saved', () => prev.forEach(([e, n, s]) => { e.n = n; if (s == null) delete e.slot; else e.slot = s; })); }
  };
  list.addEventListener('touchstart', ev => { if (start(ev.target, ev.touches[0].clientY)) ev.preventDefault(); }, { passive: false });
  list.addEventListener('touchmove', ev => { if (!drag) return; ev.preventDefault(); move(ev.touches[0].clientY); }, { passive: false });
  list.addEventListener('touchend', end); list.addEventListener('touchcancel', end);
  list.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse') return; if (start(ev.target, ev.clientY)) { ev.preventDefault(); list.setPointerCapture(ev.pointerId); } });
  list.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' && drag) move(ev.clientY); });
  list.addEventListener('pointerup', ev => { if (ev.pointerType === 'mouse') end(); });
};

/* ---------------- views: storyboard ---------------- */
function vStory(r) {
  const e = ep(r[1]);
  if (!e) { setTop('Episode', ['Episodes', '#/episodes']); return `<div class="empty" style="margin-top:20px">That episode isn’t here. It may have been removed on the Mac.</div>`; }
  setTop(e.title || epLabel(e), ['Episodes', '#/episodes']);
  const eps = sortedEps(), i = eps.indexOf(e), prev = eps[i - 1], nx = eps[i + 1], ix = stageIx(e);
  const notes = S.canvas.notes.filter(n => n.ref === e.id);
  return `<p class="sbl">${esc(epLabel(e))}${e.role ? ' · ' + esc(e.role) : ''} ${isMine(e) ? '<span class="pill me">Your idea</span>' : e.by === 'claude' ? '<span class="pill cl">Claude’s idea</span>' : ''}</p>
  <textarea class="sbtitle" rows="1" data-field="title" data-eid="${esc(e.id)}" placeholder="Working title" aria-label="Title">${esc(e.title || '')}</textarea>
  <div class="pills" role="group" aria-label="Stage">${STAGES.map(([k, l], j) => `<button data-act="stage" data-stage="${k}" class="${j === 4 ? 'pub' : ''}" aria-pressed="${j === ix}">${l}</button>`).join('')}</div>
  ${e.said ? `<blockquote class="sbq">“${esc(e.said)}”<small>You, ${esc(e.saidAt || '')}</small></blockquote>` : ''}
  <button class="card tap yours" style="margin-top:14px" data-act="editfield" data-k="yours"><span class="lbl">Your part</span><span class="${filled(e, 'yours') ? '' : 'muted'}" style="white-space:pre-wrap;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden">${esc(e.yours || 'The stories and honest answers only you have. Fill these in before you record.')}</span></button>
  ${jHTML(e.id, e.hook, e.faith)}
  <div class="h2"><h2>The storyboard</h2><span class="muted small">${beatsDone(e)} of ${BEATS.length} beats</span></div>
  <ol class="frames">${BEATS.map((b, j) => `<li><button class="fr${b.hot ? ' hot' : ''}${filled(e, b.k) ? ' on' : ''}" data-act="beat" data-j="${j}"><span class="n">${j + 1}</span><span class="ft"><b>${esc(b.t)}</b><em>${esc(b.m)}</em></span>
    <p class="fp${filled(e, b.k) ? '' : ' ph'}">${esc(filled(e, b.k) ? e[b.k] : (b.k === 'close' && nx ? `Where to find the show. Tease next time: ${nx.title || epLabel(nx)}.` : b.p))}</p>${b.k2 && filled(e, b.k2) ? `<p class="os"><b>On screen:</b> ${esc(e[b.k2])}</p>` : ''}</button></li>`).join('')}</ol>
  <div class="h2"><h2>From your canvas</h2><a href="#/canvas">Canvas</a></div>
  ${notes.length ? `<div class="list">${notes.map(n => `<div class="cvn${n.by === 'claude' ? ' cl' : ''}"><small>${n.by === 'claude' ? 'Claude’s read' : 'You'}</small>${esc(n.text)}</div>`).join('')}</div>` : `<p class="muted small" style="margin:0 0 10px">No thoughts linked to this episode yet.</p>`}
  <button class="btn line wide" style="margin-top:10px" data-act="thought">${ICON.plus} Add to this episode</button>
  <div class="h2"><h2>Upload kit</h2></div>
  <ul class="menu">${KIT.map(([k, l, p]) => `<li><button data-act="kit" data-k="${k}"><span class="tx">${esc(l)}<small>${esc(e.kit && filled(e.kit, k) ? String(e.kit[k]).slice(0, 90) : p)}</small></span><svg class="chev" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></li>`).join('')}</ul>
  ${e.kit && e.kit.draft ? `<p class="muted small" style="margin:6px 2px 0">Claude drafted parts of this on the Mac. Change anything.</p>` : ''}
  <a class="btn line wide" style="margin-top:10px" href="https://studio.youtube.com/" target="_blank" rel="noopener">Open YouTube Studio</a><p class="muted small" style="margin:6px 2px 0">Copy each part from the kit above. Nothing goes public until you press Publish there. The thumbnail is made on the Mac, under Publish.</p>
  <div class="h2"><h2>Promo videos</h2><a href="#/promo">All</a></div>
  ${(() => { const sh = S.shorts.filter(x => x.ref === e.id); return sh.length ? `<ul class="list">${sh.map(x => `<li class="card sh" data-shid="${esc(x.id)}"><p class="tap" style="margin:0;white-space:pre-wrap" data-act="editshort">${esc(x.text)}</p><span class="seg" role="group" aria-label="Status" style="margin-top:8px">${SHST.map(([k, lab], i) => `<button data-act="shst" data-st="${k}" class="${i === 2 ? 'pub' : ''}" aria-pressed="${(x.status || 'idea') === k}">${lab}</button>`).join('')}</span></li>`).join('')}</ul>` : `<p class="muted small" style="margin:0 0 10px">No promo scripts for this one yet.</p>`; })()}
  <button class="btn line wide" style="margin-top:10px" data-act="capture" data-kind="promo">${ICON.plus} Promo script for this episode</button>
  <div class="h2"><h2>All details</h2></div>
  <ul class="menu">${DETAILS.map(([k, l, p]) => `<li><button data-act="editfield" data-k="${k}"><span class="tx">${esc(l)}<small>${esc(filled(e, k) ? String(e[k]).slice(0, 90) : p)}</small></span><svg class="chev" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></li>`).join('')}</ul>
  <div class="sbnav">${prev ? `<a class="btn line" style="text-decoration:none" href="#/ep/${esc(prev.id)}">${ICON.left} ${esc(epLabel(prev))}</a>` : '<span></span>'}${nx ? `<a class="btn line" style="text-decoration:none" href="#/ep/${esc(nx.id)}">${esc(epLabel(nx))} ${ICON.right}</a>` : ''}</div>`;
}
AFTER.ep = () => { const t = $('.sbtitle'); if (t) grow(t); jLoad(); };
AFTER.claude = () => jLoad();

/* ---------------- journey packs (filming flow + screens) ----------------
   The Mac writes journey.json (every episode's and Claude idea's pack) and the screens under journey/ in your
   private data repo. Screens load from there with your token and stay cached on the phone by their GitHub sha. */
const jlab = t => { t = String(t || ''); return t === t.toUpperCase() ? t.charAt(0) + t.slice(1).toLowerCase() : t; };
const jSteps = id => { const p = JDOC && JDOC.packs && JDOC.packs[id]; return p && Array.isArray(p.steps) ? p.steps : []; };
const jPic = p => /^\/_blob\//.test(String(p || '')) && JDOC && JDOC.pics && JDOC.pics[p] ? JDOC.pics[p] : '';
const jImg = p => /^journey\//.test(String(p || '')) || jPic(p) ? `<img data-jimg="${esc(p)}" alt="" class="jimg">` : '';
function jStep(s) {
  const w = s.status === 'waiting', sc = (Array.isArray(s.screens) ? s.screens : []).filter(p => /^journey\//.test(p) || jPic(p)), q = Array.isArray(s.question) ? s.question : s.question ? [s.question] : [];
  return `<li class="jst${w ? ' wait' : ''}"><div class="jh"><span class="jn">${esc(s.n || '')}</span><b>${esc(jlab(s.label || s.title))}</b>${s.date ? `<em>${esc(s.date)}</em>` : ''}${w ? '<em>Not yet</em>' : ''}</div>
  ${s.talk ? `<p class="jtalk">${esc(s.talk)}</p>` : ''}${q.length ? `<blockquote class="jq">${q.map(x => '“' + esc(x) + '”').join('<br>')}<small>What you asked</small></blockquote>` : ''}
  ${s.decision ? `<p class="jdec"><span>Action point</span>${esc(s.decision)}</p>` : ''}${sc.length ? `<div class="jsc">${sc.map(jImg).join('')}</div>` : ''}</li>`;
}
function jHTML(id, hook, faith) {
  const st = jSteps(id); if (!st.length) return '';
  const hi = st.filter(s => s.highlight), flow = hi.length ? hi : st, rest = hi.length ? st.filter(s => !s.highlight) : [];
  return `<section class="jrn"><div class="h2"><h2>Filming flow</h2></div><p class="muted small" style="margin:-4px 0 10px">Talk through these in order. The screens drop into the edit when you mention each one.</p>
  <ol class="jflow">${hook ? `<li class="jbook"><span class="jn">Open</span><div><b>Cold open</b><p>${esc(hook)}</p></div></li>` : ''}${flow.map((s, i) => `<li><span class="jn">${i + 1}</span><div><b>${esc(jlab(s.label || s.title))}</b><p>${esc(s.talk || s.decision || '')}</p></div></li>`).join('')}${faith ? `<li class="jbook"><span class="jn">End</span><div><b>The question</b><p>${esc(faith)}</p></div></li>` : ''}</ol>
  <div class="h2"><h2>The journey, with screens</h2></div>
  <ol class="jsteps">${flow.map(jStep).join('')}</ol>
  ${rest.length ? `<details class="jmore"><summary>More screens if you mention them (${rest.length})</summary><ol class="jsteps">${rest.map(jStep).join('')}</ol></details>` : ''}</section>`;
}
const JURL = {};
async function jBlob(path) {
  const sha = JDOC && JDOC.imgs && JDOC.imgs[path], key = new Request(location.origin + '/__jimg/' + (sha || encodeURIComponent(path)));
  let cache = null; try { cache = await caches.open('hq-jimg'); const hit = await cache.match(key); if (hit) return hit.blob(); } catch (_) { }
  if (!gh) return null;
  const res = await fetch(gh.base + '/contents/' + (jPic(path) || path).split('/').map(encodeURIComponent).join('/'), { headers: { Authorization: `Bearer ${gh.s.token}`, Accept: 'application/vnd.github.raw' } });
  if (!res.ok) return null;
  const b = await res.blob();
  try { if (cache && sha) await cache.put(key, new Response(b, { headers: { 'Content-Type': b.type || 'image/jpeg' } })); } catch (_) { }
  return b;
}
function jLoad() {
  $$('img[data-jimg]:not([src])').forEach(async im => {
    const p = im.dataset.jimg;
    try { if (!JURL[p]) { const b = await jBlob(p); if (!b) { im.remove(); return; } JURL[p] = URL.createObjectURL(b); } im.src = JURL[p]; } catch (_) { }
  });
}
document.addEventListener('click', ev => {
  const im = ev.target.closest && ev.target.closest('img[data-jimg]'); if (!im || !im.src) return;
  const d = document.createElement('div'); d.className = 'jzoom'; d.innerHTML = `<img src="${im.src}" alt="">`; d.onclick = () => d.remove(); document.body.appendChild(d);
});
function grow(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }

/* ---------------- full-screen editor ---------------- */
let edState = null;
function openEditor(spec) {
  const sh = $('#sheet');
  const same = !sh.hidden;
  sh.className = 'sheet' + (same ? ' fade' : '') + (spec.hot ? ' hotbeat' : '');
  sh.innerHTML = `<div class="eh"><div class="et"><small>${esc(spec.small || '')}</small><b>${esc(spec.title)}</b></div>${spec.extra || ''}<button class="done" data-ed="done">Done</button></div>
  <div class="eb">${spec.help ? `<p class="help">${esc(spec.help)}</p>` : ''}<textarea class="big" id="edmain" placeholder="${esc(spec.placeholder || '')}" aria-label="${esc(spec.title)}">${esc(spec.value || '')}</textarea>
  ${spec.sub ? `<div class="sub"><span class="lbl">${esc(spec.sub.label)}</span><textarea id="edsub" rows="3" placeholder="${esc(spec.sub.placeholder || '')}">${esc(spec.sub.value || '')}</textarea></div>` : ''}</div>
  <div class="ef">${spec.prev ? `<button class="btn line" data-ed="prev">${ICON.left}</button>` : ''}<span class="wc" id="edwc"></span>${spec.next ? `<button class="btn line" data-ed="next">${ICON.right}</button>` : ''}</div>`;
  sh.hidden = false; document.body.style.overflow = 'hidden';
  edState = spec;
  const main = $('#edmain'), wc = () => { const w = words(main.value); $('#edwc').textContent = w ? `${w} word${w === 1 ? '' : 's'} · ${spoken(main.value)}` : (spec.count || ''); };
  wc();
  main.addEventListener('input', () => { spec.onInput(main.value); wc(); });
  if (spec.sub) $('#edsub').addEventListener('input', ev => spec.sub.onInput(ev.target.value));
  if (spec.focus !== false) { main.focus(); try { main.setSelectionRange(main.value.length, main.value.length); } catch (_) { } }
}
function closeEditor() {
  const sh = $('#sheet'); if (sh.hidden) return;
  if (edState && edState.onDone) edState.onDone();
  edState = null; sh.hidden = true; sh.innerHTML = ''; document.body.style.overflow = ''; document.body.classList.remove('typing');
  pendingRender = false; render();
}
$('#sheet').addEventListener('click', ev => {
  const b = ev.target.closest('[data-ed]'); if (!b || !edState) return;
  const a = b.dataset.ed;
  if (a === 'done') closeEditor();
  else if (a === 'prev' && edState.prev) edState.prev();
  else if (a === 'next' && edState.next) edState.next();
  else if (edState.on && edState.on[a]) edState.on[a](b);
});
addEventListener('popstate', () => { if (!$('#sheet').hidden) closeEditor(); });

function setField(id, k, v) { const e = ep(id); if (!e) return; if (v.trim()) e[k] = v; else delete e[k]; commit(true); }
function editBeat(id, j) {
  const e = ep(id); if (!e) return; const b = BEATS[j];
  const eps = sortedEps(), nx = eps[eps.indexOf(e) + 1];
  openEditor({
    small: `${epLabel(e)} · Beat ${j + 1} of ${BEATS.length} · ${b.m}`, title: b.t, hot: b.hot, value: e[b.k] || '',
    placeholder: b.k === 'close' && nx ? `Where to find the show. Tease next time: ${nx.title || epLabel(nx)}.` : b.p,
    onInput: v => setField(id, b.k, v),
    sub: b.k2 ? { label: 'On screen', value: e[b.k2] || '', placeholder: b.p2, onInput: v => setField(id, b.k2, v) } : null,
    prev: j > 0 ? () => editBeat(id, j - 1) : null, next: j < BEATS.length - 1 ? () => editBeat(id, j + 1) : null,
  });
}
const KIT = [['title', 'YouTube title', 'The title viewers see'], ['desc', 'Description', 'What it’s about, in your voice'], ['chapters', 'Chapters', '0:00 Cold open'], ['tags', 'Tags', 'AI, faith, building apps']];
function editKit(id, k) {
  const e = ep(id); if (!e) return; const j = Math.max(0, KIT.findIndex(x => x[0] === k)), [key, title, ph] = KIT[j];
  openEditor({ small: epLabel(e) + ' · Upload kit', title, value: (e.kit && e.kit[key]) || '', placeholder: ph,
    extra: `<button class="ib" data-ed="copy" aria-label="Copy">${ICON.copy}</button>`,
    on: { copy: () => { const v = e.kit && e.kit[key]; if (v) navigator.clipboard?.writeText(v).then(() => toast('Copied'), () => toast('Couldn’t copy')); } },
    onInput: v => { const x = ep(id); if (!x) return; x.kit = x.kit || {}; x.kit[key] = v; commit(true); },
    prev: j > 0 ? () => editKit(id, KIT[j - 1][0]) : null, next: j < KIT.length - 1 ? () => editKit(id, KIT[j + 1][0]) : null });
}
function editEpField(id, k) {
  const e = ep(id); if (!e) return;
  const d = DETAILS.find(x => x[0] === k);
  const title = k === 'yours' ? 'Your part' : d ? d[1] : k;
  openEditor({ small: epLabel(e) + ' · ' + (e.title || ''), title, value: e[k] || '', placeholder: k === 'yours' ? '[Your story, in your words.]' : d ? d[2] : '', help: k === 'yours' ? 'The stories and honest answers only you have. Fill these in before you record.' : '', onInput: v => setField(id, k, v) });
}
function editRaw(id) {
  const c = S.concepts.find(x => x.id === id); if (!c) return;
  openEditor({ small: 'Your idea · ' + fmtD(c.at), title: 'My idea', value: c.text || '', onInput: v => { const x = S.concepts.find(y => y.id === id); if (x) { x.text = v; commit(true); } } });
}
function editShort(id) {
  const x = S.shorts.find(y => y.id === id); if (!x) return;
  openEditor({ small: 'Promo video script', title: x.by === 'claude' ? 'Claude’s draft' : 'Your script', value: x.text || '', onInput: v => { const y = S.shorts.find(z => z.id === id); if (y) { y.text = v; commit(true); } } });
}

/* ---------------- capture ---------------- */
const KINDS = [['idea', 'Episode idea', 'Goes on My ideas, in your exact words.'], ['promo', 'Promo script', 'A short marketing video script. Goes on Promo videos.'], ['thought', 'Thought', 'Goes on your canvas. Link it to an episode below.'], ['todo', 'To-do', 'Goes on your to-do list.']];
let capKind = 'idea', capRef = '';
function openCapture(kind, ref) {
  if (kind) capKind = kind; capRef = ref || '';
  const k = KINDS.find(x => x[0] === capKind);
  const opts = sortedEps().map(e => `<option value="${esc(e.id)}" ${capRef === e.id ? 'selected' : ''}>${esc(epLabel(e) + ': ' + (e.title || 'Untitled'))}</option>`).join('');
  let text = '';
  openEditor({
    small: 'Catch it before it’s gone', title: 'New ' + k[1].toLowerCase(), value: '', placeholder: capKind === 'promo' ? '“Are you a normal person but intrigued by AI?”…' : capKind === 'todo' ? 'The next thing to do' : 'Say it how you’d say it. Tap the mic on the keyboard to talk.',
    extra: `${hasSR() ? `<button class="ib talkb" data-ed="talk" aria-label="Talk">${MIC}</button>` : ''}<button class="btn red" data-ed="save" style="min-height:38px">Save</button>`,
    help: '', onInput: v => { text = v; },
    count: k[2],
    on: { save: () => saveCapture(text), talk: () => listen(t => { const m = $('#edmain'); if (!m) return; m.value = (m.value ? m.value.replace(/\s*$/, ' ') : '') + t; m.dispatchEvent(new Event('input')); }) },
  });
  const eb = $('#sheet .eb');
  eb.insertAdjacentHTML('afterbegin', `<div class="capk" role="group" aria-label="What is it">${KINDS.map(([v, l]) => `<button data-ed="kind" data-kind="${v}" aria-pressed="${v === capKind}">${l}</button>`).join('')}</div>
    ${capKind === 'thought' ? `<select id="capref" aria-label="Link to an episode"><option value="">Not linked to an episode</option>${opts}</select>` : ''}`);
  $('#sheet .done').textContent = 'Cancel';
  edState.on.kind = b => { const t = $('#edmain').value; openCapture(b.dataset.kind, $('#capref')?.value || capRef); $('#edmain').value = t; text = t; $('#edmain').dispatchEvent(new Event('input')); };
  $('#capref')?.addEventListener('change', ev => { capRef = ev.target.value; });
}
function saveCapture(text) {
  const v = String(text || '').trim(); if (!v) { $('#edmain')?.focus(); return; }
  const now = Date.now(); let msg = '', go = null;
  if (capKind === 'idea') { S.concepts.unshift({ id: uid(), raw: true, by: 'jeremy', text: v, at: now }); msg = 'Saved to My ideas'; }
  else if (capKind === 'promo') { S.shorts.unshift({ id: 'sh-' + uid(), by: 'jeremy', text: v, at: now, status: 'idea', ...(capRef && ep(capRef) ? { ref: capRef } : {}) }); msg = capRef && ep(capRef) ? 'Promo script saved for ' + epLabel(ep(capRef)) : 'Saved to Promo videos'; }
  else if (capKind === 'todo') { S.todos.unshift({ id: 't-' + uid(), text: v, done: false }); msg = 'Added to your to-dos'; }
  else { const ref = $('#capref')?.value || capRef; S.canvas.notes.push({ id: 'n-' + uid(), by: 'jeremy', text: v, at: now, ...newNoteXY(), ...(ref ? { ref } : {}) }); msg = ref ? 'Saved to your canvas, linked to ' + epLabel(ep(ref) || { n: 1 }) : 'Saved to your canvas'; }
  edState = null; closeEditor(); commit(); toast(msg);
  if (go) location.hash = go;
}
function newNoteXY() {
  const ns = S.canvas.notes; if (!ns.length) return { x: 60, y: 60 };
  const maxY = Math.max(...ns.map(n => +n.y || 0)); const row = ns.filter(n => (+n.y || 0) === maxY + 0).length;
  return { x: 40, y: maxY + 180 + row * 0 };
}

/* ---------------- views: promo ---------------- */
function vPromo() {
  setTop('Promo videos', ['More', '#/more']);
  const l = [...S.shorts].sort((a, b) => (b.at || 0) - (a.at || 0));
  return `<h1 class="ptitle">Promo <span class="r">videos</span></h1><p class="psub">Short marketing video scripts. Write them here, film them with the prompter.</p>
  <button class="catch" data-act="capture" data-kind="promo"><b>${ICON.plus}</b>Write a new script…</button>
  <ul class="list" style="margin-top:14px">${l.map(x => `<li class="card sh" data-shid="${esc(x.id)}"><div class="shh"><span>${isMine(x) ? 'Your words' : 'Claude’s draft'} · ${esc(fmtD(x.at))}</span><span class="seg" role="group" aria-label="Status">${SHST.map(([k, lab], i) => `<button data-act="shst" data-st="${k}" class="${i === 2 ? 'pub' : ''}" aria-pressed="${(x.status || 'idea') === k}">${lab}</button>`).join('')}</span></div>
    <p class="tx tap" data-act="editshort">${esc(x.text)}</p>${x.note ? `<p class="note"><b>Claude’s note</b>${esc(x.note)}</p>` : ''}
    <div class="act"><span class="muted small">${words(x.text)} words · ${spoken(x.text)}</span><span class="sp"></span><button class="ib" data-act="delshort" aria-label="Delete">${ICON.trash}</button><button class="ib" data-act="copyshort" aria-label="Copy">${ICON.copy}</button><button class="btn ink" data-act="prompter">${ICON.film} Prompter</button></div></li>`).join('') || `<li class="empty">No scripts yet.</li>`}</ul>`;
}

/* teleprompter */
function prompter(text) {
  const el = document.createElement('div'); el.className = 'tp';
  let speed = lget('hq.tpspeed', 60), size = lget('hq.tpsize', 40), y = 0, run = false, last = 0, raf = 0, lock = null;
  el.innerHTML = `<div class="tptop"><span>Tap the words to start or pause</span><button data-tp="close">Done</button></div><div class="tpbody"><div class="tpt"></div><div class="tpline"></div></div>
  <div class="tpbar"><button class="btn" data-tp="back" aria-label="Back to the start">↺</button><button class="btn" data-tp="smaller" aria-label="Smaller text">A−</button><button class="btn" data-tp="bigger" aria-label="Bigger text">A+</button><input type="range" min="15" max="160" value="${speed}" aria-label="Speed"><button class="btn red" data-tp="play">${ICON.play}</button></div>`;
  document.body.appendChild(el);
  const t = $('.tpt', el), pb = $('[data-tp=play]', el);
  t.textContent = text; t.style.fontSize = size + 'px';
  const frame = ts => { if (!run) return; if (last) y += speed * (ts - last) / 1000; last = ts; const max = t.offsetHeight - innerHeight * .45; if (y >= max) { y = max; setRun(false); } t.style.transform = `translateY(${-y}px)`; raf = requestAnimationFrame(frame); };
  const setRun = v => { run = v; last = 0; pb.innerHTML = v ? ICON.pause : ICON.play; if (v) { raf = requestAnimationFrame(frame); navigator.wakeLock?.request('screen').then(l => { lock = l; }).catch(() => { }); } else { cancelAnimationFrame(raf); lock?.release?.().catch(() => { }); lock = null; } };
  el.addEventListener('click', ev => {
    const b = ev.target.closest('[data-tp]');
    if (!b) { if (ev.target.closest('.tpbody')) setRun(!run); return; }
    const a = b.dataset.tp;
    if (a === 'close') { setRun(false); el.remove(); }
    if (a === 'play') setRun(!run);
    if (a === 'back') { y = 0; t.style.transform = ''; }
    if (a === 'bigger' || a === 'smaller') { size = Math.max(24, Math.min(72, size + (a === 'bigger' ? 4 : -4))); t.style.fontSize = size + 'px'; lset('hq.tpsize', size); }
  });
  $('input', el).addEventListener('input', ev => { speed = +ev.target.value; lset('hq.tpspeed', speed); });
}

/* ---------------- views: to-dos ---------------- */
function vTodos() {
  setTop('To-dos', ['More', '#/more']);
  const l = [...S.todos].sort((a, b) => a.done - b.done);
  return `<h1 class="ptitle">To-<span class="r">dos</span></h1><p class="psub">The same list as on your Mac.</p>
  <ul class="list">${l.map(todoLi).join('') || `<li class="empty">Nothing on the list.</li>`}</ul>
  <form class="addrow" id="addtodo"><input placeholder="Add the next thing" aria-label="New to-do" enterkeyhint="done"><button class="btn red">Add</button></form>`;
}
AFTER.todos = () => { $$('.todo .tx').forEach(grow); $('#addtodo').addEventListener('submit', ev => { ev.preventDefault(); const i = $('input', ev.target), v = i.value.trim(); if (!v) return; S.todos.push({ id: 't-' + uid(), text: v, done: false }); i.value = ''; commit(); $('#addtodo input')?.focus(); }); };
AFTER.today = () => $$('.todo .tx').forEach(grow);

/* ---------------- views: canvas (board you create on, same data as the Mac) ---------------- */
let CVM = lget('hq.cvmode', 'board');
const CVV = Object.assign({ x: 16, y: 16, z: 0.8 }, lget('hq.cvview', {}) || {});
const cvIn = (n, g) => { const cx = (+n.x || 0) + 120, cy = (+n.y || 0) + 40; return cx >= g.x && cx <= g.x + g.w && cy >= g.y && cy <= g.y + g.h; };
function vCanvas() {
  setTop('Canvas', null);
  const c = S.canvas;
  const toggle = `<div class="cvtop"><span class="seg" role="group" aria-label="View"><button data-act="cvmode" data-m="board" aria-pressed="${CVM === 'board'}">Board</button><button data-act="cvmode" data-m="list" aria-pressed="${CVM === 'list'}">List</button></span>${CVM === 'board' ? `<button class="btn line" data-act="cvfit">Fit</button><button class="btn line" data-act="talk" aria-label="Talk">${MIC} Talk</button><button class="btn red" data-act="cvnew">${ICON.plus} Card</button>` : ''}</div>`;
  if (CVM === 'list') {
    const used = new Set();
    const blocks = c.groups.map(g => { const ns = c.notes.filter(n => !used.has(n.id) && cvIn(n, g)); ns.forEach(n => used.add(n.id)); return [g.name, ns]; });
    const rest = c.notes.filter(n => !used.has(n.id)); if (rest.length) blocks.push(['Not grouped yet', rest]);
    const note = n => { const e = n.ref && ep(n.ref); return `<button class="cvn${n.by === 'claude' ? ' cl' : ''}" data-act="editnote" data-nid="${esc(n.id)}"><small>${n.by === 'claude' ? 'Claude’s read' : 'You'}${n.at ? ' · ' + esc(fmtD(n.at)) : ''}</small>${esc(n.text)}${Array.isArray(n.img) && n.img.length ? (jPic(n.img[0]) ? `<img data-jimg="${esc(n.img[0])}" alt="" class="cvim">` : '<span class="ref">Picture (open it on your Mac)</span>') : ''}${e ? `<span class="ref">→ ${esc(epLabel(e))}: ${esc(e.title || '')}</span>` : ''}</button>`; };
    return `<h1 class="ptitle">Can<span class="r">vas</span></h1>${toggle}
    <button class="catch" data-act="capture" data-kind="thought"><b>${ICON.plus}</b>Add a thought…</button>
    ${blocks.length ? blocks.map(([t, ns]) => `<div class="cvg"><h3>${esc(t)}</h3>${ns.map(note).join('') || '<p class="muted small">Empty group</p>'}</div>`).join('') : `<div class="empty" style="margin-top:14px">Your canvas is empty.</div>`}`;
  }
  const frames = c.groups.map(g => `<div class="bxf" data-bf="${esc(g.id)}" style="left:${+g.x || 0}px;top:${+g.y || 0}px;width:${+g.w || 400}px;height:${+g.h || 300}px"><b>${esc(g.name || '')}</b></div>`).join('');
  const cards = c.notes.map(n => { const e = n.ref && ep(n.ref); const pic = Array.isArray(n.img) && n.img.length;
    return `<div class="bxc ${n.by === 'claude' ? 'cl' : 'me'}" data-bx="${esc(n.id)}" style="left:${+n.x || 0}px;top:${+n.y || 0}px;width:${+n.w || 240}px">${pic ? (jPic(n.img[0]) ? `<img data-jimg="${esc(n.img[0])}" alt="" class="bxim" draggable="false">` : '<span class="bxpic">Picture · on your Mac</span>') : ''}<p>${esc(n.text || '')}</p><div class="bxm"><span>${n.by === 'claude' ? 'Claude’s read' : 'You'}${n.at ? ' · ' + esc(fmtD(n.at)) : ''}</span>${e ? `<span class="bxchip">→ ${esc(epLabel(e))}</span>` : ''}</div><span class="bxdot" aria-hidden="true"></span></div>`; }).join('');
  return `${toggle}<div class="bx" id="bx"><div class="bxl" id="bxl"><svg class="bxsvg" id="bxsvg"></svg>${frames}${cards}</div>
  ${c.notes.length ? '' : `<div class="bxempty"><b>Your canvas</b><p>Double-tap anywhere to write. Drag the dot on a card to connect it to another.</p></div>`}<div class="bxtmp" id="bxtmp"></div></div>
  <p class="bxhint">Double-tap to add · drag a card · drag its dot to connect · pinch to zoom · tap to edit</p>`;
}
function bxT() { const l = $('#bxl'), b = $('#bx'); if (l) l.style.transform = `translate(${CVV.x}px,${CVV.y}px) scale(${CVV.z})`; if (b) { b.style.backgroundPosition = `${CVV.x}px ${CVV.y}px`; b.style.backgroundSize = `${22 * CVV.z}px ${22 * CVV.z}px`; } }
function bxLines() {
  const svg = $('#bxsvg'); if (!svg) return;
  const ctr = id => { const el = $(`.bxc[data-bx="${CSS.escape(id)}"]`); return el ? [el.offsetLeft + el.offsetWidth / 2, el.offsetTop + el.offsetHeight / 2] : null; };
  svg.innerHTML = S.canvas.links.map((l, i) => { const a = ctr(l.a), b = ctr(l.b); if (!a || !b) return ''; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - Math.min(60, Math.abs(a[0] - b[0]) / 6); return `<path data-bli="${i}" d="M${a[0]},${a[1]} Q${mx},${my} ${b[0]},${b[1]}"/>`; }).join('');
}
function bxFit() {
  const els = $$('#bxl .bxc, #bxl .bxf'), b = $('#bx'); if (!b) return;
  if (!els.length) { CVV.x = 16; CVV.y = 16; CVV.z = .8; bxT(); return; }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; els.forEach(el => { x0 = Math.min(x0, el.offsetLeft); y0 = Math.min(y0, el.offsetTop); x1 = Math.max(x1, el.offsetLeft + el.offsetWidth); y1 = Math.max(y1, el.offsetTop + el.offsetHeight); });
  const W = b.clientWidth, H = b.clientHeight, z = Math.min(1.1, Math.max(.2, Math.min((W - 24) / (x1 - x0), (H - 24) / (y1 - y0))));
  CVV.z = z; CVV.x = (W - (x1 - x0) * z) / 2 - x0 * z; CVV.y = (H - (y1 - y0) * z) / 2 - y0 * z; bxT(); lset('hq.cvview', CVV);
}
function bxNewAt(x, y) {
  const n = { id: 'n-' + uid(), by: 'jeremy', text: '', at: Date.now(), x: Math.round(x), y: Math.round(y) };
  S.canvas.notes.push(n); commit(true); editNote(n.id, true);
}
AFTER.canvas = () => {
  const b = $('#bx'); if (!b) return;
  const top = b.getBoundingClientRect().top; b.style.height = Math.max(320, innerHeight - top - 64 - 40 - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-b')) || 0)) + 'px';
  bxT(); requestAnimationFrame(bxLines); jLoad();
  if (!lget('hq.cvview')) setTimeout(bxFit, 30);
  const pts = new Map(); let d = null, pinch = null, lastTap = null, moved = false;
  const pt = (cx, cy) => { const r = b.getBoundingClientRect(); return { x: (cx - r.left - CVV.x) / CVV.z, y: (cy - r.top - CVV.y) / CVV.z }; };
  b.addEventListener('pointerdown', ev => {
    pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pts.size === 2) { const [p, q] = [...pts.values()]; d = null; pinch = { dist: Math.hypot(p.x - q.x, p.y - q.y), z: CVV.z, x: CVV.x, y: CVV.y, mx: (p.x + q.x) / 2, my: (p.y + q.y) / 2 }; return; }
    const card = ev.target.closest('.bxc'), dot = ev.target.closest('.bxdot'), line = ev.target.closest('#bxsvg path');
    if (line) return;
    const s = { sx: ev.clientX, sy: ev.clientY, moved: false, id: ev.pointerId };
    if (dot && card) d = { ...s, type: 'link', from: card.dataset.bx };
    else if (card) { const n = S.canvas.notes.find(x => x.id === card.dataset.bx); if (n) d = { ...s, type: 'card', n, el: card, ox: +n.x || 0, oy: +n.y || 0 }; }
    else d = { ...s, type: 'pan', x: CVV.x, y: CVV.y };
    ev.preventDefault();
  });
  b.addEventListener('pointermove', ev => {
    if (pts.has(ev.pointerId)) pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pinch) { if (pts.size < 2) return; const [p, q] = [...pts.values()], dist = Math.hypot(p.x - q.x, p.y - q.y), r = b.getBoundingClientRect(); const z = Math.min(2, Math.max(.2, pinch.z * dist / pinch.dist)); const mx = pinch.mx - r.left, my = pinch.my - r.top;
      CVV.x = mx - (mx - pinch.x) * z / pinch.z + ((p.x + q.x) / 2 - pinch.mx); CVV.y = my - (my - pinch.y) * z / pinch.z + ((p.y + q.y) / 2 - pinch.my); CVV.z = z; bxT(); return; }
    if (!d || d.id !== ev.pointerId) return; const dx = ev.clientX - d.sx, dy = ev.clientY - d.sy;
    if (!d.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
    if (!d.moved) { d.moved = true; try { b.setPointerCapture(ev.pointerId); } catch (_) { } if (d.type === 'card') { d.el.classList.add('lift'); navigator.vibrate?.(6); } }
    if (d.type === 'pan') { CVV.x = d.x + dx; CVV.y = d.y + dy; bxT(); }
    else if (d.type === 'card') { d.n.x = Math.round(d.ox + dx / CVV.z); d.n.y = Math.round(d.oy + dy / CVV.z); d.el.style.left = d.n.x + 'px'; d.el.style.top = d.n.y + 'px'; bxLines(); }
    else if (d.type === 'link') { const from = $(`.bxc[data-bx="${CSS.escape(d.from)}"]`), r = b.getBoundingClientRect(); if (!from) return; const ax = (from.offsetLeft + from.offsetWidth / 2) * CVV.z + CVV.x, ay = (from.offsetTop + from.offsetHeight / 2) * CVV.z + CVV.y;
      $('#bxtmp').innerHTML = `<svg><line x1="${ax}" y1="${ay}" x2="${ev.clientX - r.left}" y2="${ev.clientY - r.top}"/></svg>`; }
  });
  const up = ev => {
    pts.delete(ev.pointerId);
    if (pinch) { if (pts.size < 2) { pinch = null; lset('hq.cvview', CVV); } return; }
    if (!d || d.id !== ev.pointerId) return; const x = d; d = null; moved = x.moved;
    if (x.type === 'pan') { if (x.moved) lset('hq.cvview', CVV); return; }
    if (x.type === 'card') { x.el.classList.remove('lift'); if (x.moved) { commit(true); const n = x.n, ox = x.ox, oy = x.oy; toast('Moved', () => { n.x = ox; n.y = oy; }); } return; }
    if (x.type === 'link') { $('#bxtmp').innerHTML = ''; const el = document.elementFromPoint(ev.clientX, ev.clientY), to = el && el.closest && el.closest('.bxc');
      if (to && to.dataset.bx !== x.from) { const a = x.from, bb = to.dataset.bx; if (!S.canvas.links.some(l => (l.a === a && l.b === bb) || (l.a === bb && l.b === a))) { S.canvas.links.push({ a, b: bb }); commit(true); bxLines(); toast('Connected', () => { S.canvas.links = S.canvas.links.filter(l => !(l.a === a && l.b === bb)); }); } } }
  };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  b.addEventListener('wheel', ev => { ev.preventDefault(); if (ev.ctrlKey) { const r = b.getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top, z = Math.min(2, Math.max(.2, CVV.z * Math.exp(-ev.deltaY * .01))); CVV.x = mx - (mx - CVV.x) * z / CVV.z; CVV.y = my - (my - CVV.y) * z / CVV.z; CVV.z = z; } else { CVV.x -= ev.deltaX; CVV.y -= ev.deltaY; } bxT(); lset('hq.cvview', CVV); }, { passive: false });
  b.addEventListener('click', ev => {
    if (moved) { moved = false; return; }
    if (ev.target.closest('.bxdot')) return;
    const card = ev.target.closest('.bxc'); if (card) { lastTap = null; editNote(card.dataset.bx); return; }
    if (!ev.target.closest('#bxsvg path')) { const now = Date.now(); if (lastTap && now - lastTap.t < 400 && Math.hypot(lastTap.x - ev.clientX, lastTap.y - ev.clientY) < 30) { lastTap = null; const q = pt(ev.clientX, ev.clientY); bxNewAt(q.x - 120, q.y - 30); } else lastTap = { t: now, x: ev.clientX, y: ev.clientY }; return; }
    const p = ev.target.closest('#bxsvg path'); if (!p) return; const i = +p.dataset.bli, [it] = S.canvas.links.splice(i, 1); commit(true); bxLines(); toast('Connection removed', () => { S.canvas.links.splice(i, 0, it); }); });
};

function editNote(id, fresh) {
  const n = S.canvas.notes.find(x => x.id === id); if (!n) return;
  const opts = sortedEps().map(e => `<option value="${esc(e.id)}" ${n.ref === e.id ? 'selected' : ''}>${esc(epLabel(e) + ': ' + (e.title || 'Untitled'))}</option>`).join('');
  openEditor({ small: n.by === 'claude' ? 'Claude’s read' : 'Your thought', title: 'Canvas note', value: n.text || '', onInput: v => { const x = S.canvas.notes.find(y => y.id === id); if (x) { x.text = v; commit(true); } },
    extra: `<button class="ib" data-ed="del" aria-label="Delete note">${ICON.trash}</button>`,
    on: { del: b => arm(b, () => { const i = S.canvas.notes.findIndex(y => y.id === id); if (i >= 0) { const [it] = S.canvas.notes.splice(i, 1); const links = S.canvas.links.filter(l => l.a === id || l.b === id); S.canvas.links = S.canvas.links.filter(l => l.a !== id && l.b !== id); edState = null; closeEditor(); commit(); toast('Note deleted', () => { S.canvas.notes.splice(i, 0, it); S.canvas.links.push(...links); }); } }) } });
  $('#sheet .eb').insertAdjacentHTML('beforeend', `<div class="sub"><span class="lbl">Linked episode</span><select id="noteref"><option value="">Not linked</option>${opts}</select></div>`);
  if (n.by !== 'claude') { $('#sheet .eb').insertAdjacentHTML('beforeend', `<button class="btn line wide" style="margin-top:12px" data-ed="mkep">${ICON.plus} Make it an episode</button>`);
    edState.on.mkep = () => { const x = S.canvas.notes.find(y => y.id === id); const v = String(x && x.text || '').trim(); if (!v) { toast('Write something first'); return; } const e = newEpisode({ title: v.split('\n')[0].slice(0, 70), build: v, by: 'jeremy', said: v, saidAt: fmtD(x.at) }); e.slot = e.n; const prev = x.ref; x.ref = e.id; edState = null; closeEditor(); commit(); toast(epLabel(e) + ' is in the run', () => { S.episodes = S.episodes.filter(y => y.id !== e.id); if (prev) x.ref = prev; else delete x.ref; }); }; }
  if (fresh) edState.onDone = () => { const x = S.canvas.notes.find(y => y.id === id); if (x && !String(x.text || '').trim()) { S.canvas.notes = S.canvas.notes.filter(y => y.id !== id); commit(true); } };
  $('#noteref').addEventListener('change', ev => { const x = S.canvas.notes.find(y => y.id === id); if (!x) return; if (ev.target.value) x.ref = ev.target.value; else delete x.ref; commit(true); });
}

/* ---------------- views: files ---------------- */
function vFiles() {
  setTop('Files', ['More', '#/more']);
  const f = FILESDOC;
  if (!f || !Array.isArray(f.files)) return `<h1 class="ptitle">Fi<span class="r">les</span></h1><div class="empty" style="margin-top:14px">Your file list comes from your Mac. Open the PBA app there once with phone sync on, and everything in “Pastor Who Builds Apps” shows up here.</div>`;
  const groups = new Map();
  for (const x of f.files) { const top = x.path.includes('/') ? x.path.split('/')[0] : 'Loose files'; if (!groups.has(top)) groups.set(top, []); groups.get(top).push(x); }
  const size = b => b > 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b > 1e6 ? Math.round(b / 1e6) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
  const ext = p => (p.match(/\.([a-z0-9]+)$/i) || [, ''])[1].slice(0, 4);
  const g = [...groups.entries()].sort((a, b) => Math.max(...b[1].map(x => x.mtime || 0)) - Math.max(...a[1].map(x => x.mtime || 0)));
  return `<h1 class="ptitle">Fi<span class="r">les</span></h1><p class="psub">Everything in “Pastor Who Builds Apps” on your Mac, as of ${esc(ago(f.updated))}. Open them on the Mac.</p>
  ${g.map(([name, xs]) => `<div class="fgrp"><h3>${esc(name)}</h3><ul class="list" style="gap:0"><li class="card" style="padding:0">${xs.sort((a, b) => (b.mtime || 0) - (a.mtime || 0)).map(x => `<div class="file"><span class="fi${/mp4|mov|m4v/i.test(ext(x.path)) ? ' v' : ''}">${esc(ext(x.path) || 'file')}</span><span class="fn"><b>${esc(x.path.split('/').pop())}</b><small>${esc(x.path.split('/').slice(1, -1).join(' / ') || name)} · ${esc(size(x.size || 0))} · ${esc(fmtD(x.mtime))}</small></span></div>`).join('')}</li></ul></div>`).join('')}`;
}

/* ---------------- views: more + settings ---------------- */
function vMore() {
  setTop('More', null);
  const row = (href, ic, red, t, sub, cnt) => `<li><a href="${href}"><span class="ic${red ? ' r' : ''}">${ic}</span><span class="tx">${t}<small>${sub}</small></span>${cnt != null ? `<span class="cnt">${cnt}</span>` : ''}<svg class="chev" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></a></li>`;
  return `<h1 class="ptitle">Mo<span class="r">re</span></h1>
  <div class="h2"><h2>Make the show</h2></div>
  <ul class="menu">${typeof WM !== 'undefined' && window.WMH ? row('#/wemby', WMICON, 1, 'Wemby Hall', 'The must-makes', WM.count() || null) : ''}${row('#/claude', ICON.ideas, 0, 'Claude ideas', 'Episodes Claude pitched, kept apart from yours', S.concepts.filter(c => c.by === 'claude' && c.ci).length)}${row('#/promo', ICON.film, 1, 'Promo videos', 'Short scripts and the prompter', S.shorts.length)}${row('#/canvas', ICON.canvas, 0, 'Canvas', 'Loose thoughts, grouped', S.canvas.notes.length)}${row('#/files', ICON.folder, 0, 'Files', 'What’s on your Mac', FILESDOC?.files?.length ?? null)}</ul>
  <div class="h2"><h2>Business</h2></div>
  <ul class="menu">${row('#/money', ICON.money, 1, 'Receipts &amp; expenses', 'Snap receipts, see what you spent', BZ.items.filter(x => x.confirm).length || null)}</ul>
  <div class="h2"><h2>Today</h2></div>
  <ul class="menu">${row('#/todos', ICON.todo, 0, 'To-dos', 'The same list as on your Mac', S.todos.filter(t => !t.done).length)}</ul>
  <div class="h2"><h2>This phone</h2></div>
  <ul class="menu">${row('#/settings', ICON.gear, 0, 'Settings and sync', SET ? `Synced with ${esc(SET.owner)}/${esc(SET.repo)}` : 'Not syncing yet', null)}</ul>`;
}
function vSettings() {
  setTop('Settings', ['More', '#/more']);
  const theme = lget('hq.theme') || 'auto';
  return `<h1 class="ptitle">Sett<span class="r">ings</span></h1>
  ${SET ? `<div class="card"><span class="lbl">Sync</span><p style="margin:0 0 4px">Saving to <b>${esc(SET.owner)}/${esc(SET.repo)}</b> on GitHub.</p><p class="muted small" style="margin:0 0 12px">${lastOk ? 'Last synced ' + esc(ago(lastOk)) + '.' : 'Not synced yet.'}${syncErr ? ' Last problem: ' + esc(syncErr.message) : ''}</p><button class="btn red wide" data-act="syncnow">Sync now</button></div>
  <div class="card" style="margin-top:12px"><span class="lbl">Your Mac</span><p style="margin:0 0 12px">The PBA app on your Mac syncs with the same file. To switch it on there, copy this link, then on the Mac open the PBA app and choose <b>Phone sync</b> at the bottom of the sidebar and paste it.</p><button class="btn ink wide" data-act="copylink">${ICON.copy} Copy link for my Mac</button><p class="muted small" style="margin:10px 0 0">The link holds your access token, so keep it to yourself.</p></div>`
    : `<div class="card"><span class="lbl">Sync</span><p style="margin:0 0 12px">This phone isn’t syncing. Your ideas stay on this phone until you connect.</p><button class="btn red wide" data-act="setup">Connect to GitHub</button></div>`}
  <div class="card" style="margin-top:12px"><span class="lbl">Look</span><div class="pills" style="margin:6px 0 0;padding:0">${[['auto', 'Match my phone'], ['light', 'Light'], ['dark', 'Dark']].map(([k, l]) => `<button data-act="theme" data-theme="${k}" aria-pressed="${theme === k}">${l}</button>`).join('')}</div></div>
  ${SET ? `<button class="btn line wide" style="margin-top:22px" data-act="disconnect">Disconnect this phone</button>` : ''}
  <p class="muted small" style="margin-top:22px;text-align:center">PBA app · Pastor Builds Apps</p>`;
}

/* ---------------- setup ---------------- */
const REPO_LINK = 'https://github.com/new?name=show-hq-data&visibility=private&description=' + encodeURIComponent('Show HQ data: my episodes, ideas and storyboards');
const TOKEN_LINK = 'https://github.com/settings/personal-access-tokens/new?name=' + encodeURIComponent('Show HQ') + '&description=' + encodeURIComponent('Lets Show HQ on my iPhone and Mac read and save my show') + '&expires_in=none&contents=write';
function vSetup() {
  return `<div class="setup">${!isStandalone() ? a2hs() : ''}<img class="logo" src="icons/icon-512.png" alt=""><h1 class="ptitle">Show <span class="r">HQ</span></h1>
  <p class="psub" style="font-size:16px">Your show, on your phone. It saves to a private GitHub repo of yours and stays in step with the PBA app on your Mac. Same as Cardeck. About two minutes, once.</p>
  <div class="card" style="margin-top:6px"><span class="lbl">Easiest: set it up from your Mac</span><p style="margin:0 0 10px;font-size:15px">No GitHub sign-in on this phone. On your Mac, open the <b>PBA app</b> and click <b>Phone sync</b> at the bottom left. Follow the three steps there, then click <b>Copy link for iPhone</b>.</p>
    <button class="btn red wide" data-act="pastelink" style="margin-bottom:10px">Paste link from my Mac</button>
    <form class="form" id="linkf"><label><span>Paste that link here</span><input name="link" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://pastorbuildsapps.com/hq/#/connect=\u2026"></label><p class="msg" id="linkmsg" hidden></p><button class="btn red wide">Connect</button></form>
    <p class="muted small" style="margin:10px 0 0">The paste works through your Apple ID clipboard. You can also AirDrop or text the link to yourself and open it.</p></div>
  <details style="margin-top:14px"><summary class="muted small" style="padding:6px 0">Or do it all on this phone</summary>
  <ol class="steps">
    <li><b>Make the private repo</b>Name and privacy are filled in. Just tap <b>Create repository</b> at the bottom.<br><a class="btn line" href="${REPO_LINK}" target="_blank" rel="noopener">Open GitHub</a></li>
    <li><b>Make an access token</b>Under <b>Repository access</b> choose <b>Only select repositories</b> and pick <code>show-hq-data</code>. Everything else is filled in. Tap <b>Generate token</b> and copy it.<br><a class="btn line" href="${TOKEN_LINK}" target="_blank" rel="noopener">Open the token form</a></li>
    <li><b>Paste it here</b><form class="form" id="setupf" style="margin-top:10px"><label><span>Access token</span><input name="token" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…" required></label>
      <details><summary class="muted small">Different account or repo?</summary><div class="form" style="margin-top:8px"><label><span>GitHub account</span><input name="owner" value="${esc(SET?.owner || 'jherrdog')}" autocapitalize="off"></label><label><span>Repo</span><input name="repo" value="${esc(SET?.repo || 'show-hq-data')}" autocapitalize="off"></label></div></details>
      <p class="msg" id="setupmsg" hidden></p><button class="btn red wide">Connect</button></form></li>
  </ol></details>
  <p class="muted small">Have a link from your Mac or another phone? Just open it and you’re connected.</p>
  <button class="btn line wide" data-act="localonly">Use it on this phone only for now</button></div>`;
}
function afterSetup() {
  const lf = $('#linkf');
  if (lf) lf.addEventListener('submit', async ev => {
    ev.preventDefault(); const m = $('#linkmsg'), v = String(new FormData(lf).get('link') || '').trim();
    const say = (t, ok) => { m.textContent = t; m.className = 'msg' + (ok ? ' ok' : ''); m.hidden = false; };
    let s = null; try { const j = JSON.parse(b64urlD(v.split('connect=')[1].trim())); if (j.owner && j.repo && j.token) s = { owner: j.owner, repo: j.repo, token: j.token }; } catch (_) { }
    if (!s) return say('That isn\u2019t the link from your Mac. In the PBA app on the Mac, click Phone sync, then Copy link for iPhone.');
    say('Connecting\u2026', true); await connect(s, say);
  });
  const f = $('#setupf'); if (!f) return;
  f.addEventListener('submit', async ev => {
    ev.preventDefault(); const d = new FormData(f), m = $('#setupmsg');
    const s = { owner: String(d.get('owner') || 'jherrdog').trim().replace(/^@/, ''), repo: String(d.get('repo') || 'show-hq-data').trim(), token: String(d.get('token')).trim() };
    const tv = String(d.get('token') || '');
    if (tv.includes('connect=')) { try { const j = JSON.parse(b64urlD(tv.split('connect=')[1].trim())); if (j.owner && j.repo && j.token) Object.assign(s, { owner: j.owner, repo: j.repo, token: j.token }); } catch (_) { } }
    const btn = $('button.red', f); btn.disabled = true; btn.textContent = 'Checking…'; m.hidden = true;
    const say = (t, ok) => { m.textContent = t; m.className = 'msg' + (ok ? ' ok' : ''); m.hidden = false; btn.disabled = false; btn.textContent = 'Connect'; };
    await connect(s, say);
  });
}
async function connect(s, say) {
  try {
    const g = new GitHub(s); const r = await g.repo();
    if (r.permissions && r.permissions.push === false) return say('That token can read the repo but not save to it. Give it “Contents: Read and write”.');
    SET = s; saveSettings(s); gh = g; lset('hq.local', null);
    say && say('Connected. Bringing your show over…', true);
    location.hash = '#/today'; render(); await sync(); render();
    toast(S.episodes.length ? 'Connected. Your show is here.' : 'Connected. Open Show HQ on your Mac to send your show over.');
  } catch (e) {
    if (!say) { toast('Couldn’t connect: ' + e.message); return; }
    if (e.status === 401) return say('GitHub didn’t accept that token. Copy it again and paste the whole thing.');
    if (e.status === 404 || e.status === 403) return say(`Can’t see ${s.owner}/${s.repo}. Check the repo exists and that the token was given access to it.`);
    say(e.message || 'Something went wrong. Try again.');
  }
}
function handleConnect(code) {
  history.replaceState(null, '', location.pathname + '#/today');
  try { const s = JSON.parse(b64urlD(code)); if (s.owner && s.repo && s.token) { connect({ owner: s.owner, repo: s.repo, token: s.token }); return; } } catch (_) { }
  toast('That link didn’t work. Copy it again.'); render();
}
const macLink = () => `${location.origin}${location.pathname}#/connect=${b64urlE(JSON.stringify({ owner: SET.owner, repo: SET.repo, token: SET.token }))}`;

/* ---------------- business: receipts & expenses ----------------
   Its own file in your repo (biz.json), apart from the show. Receipt photos go to receipts/<id>.jpg in the same
   private repo; until they upload they wait on this phone. The Mac app merges biz.json both ways (same Merge). */
const BZCATS = [['gear', 'Equipment & gear'], ['software', 'Software & AI'], ['web', 'Domain & website'], ['studio', 'Studio build'], ['props', 'Props & set'], ['office', 'Office supplies'], ['phone', 'Phone & internet'], ['travel', 'Travel'], ['meals', 'Meals'], ['ads', 'Ads & promotion'], ['learn', 'Learning'], ['help', 'People & services'], ['fees', 'Fees & licenses'], ['other', 'Other']];
const BZIN = [['sponsor', 'Sponsorship'], ['youtube', 'YouTube & ads'], ['client', 'Client work'], ['apps', 'App sales'], ['otherin', 'Other money in']];
const BZDEF = 'Pastor Builds Apps', BIZ = 'biz.json', RCC = 'hq-rc';
const KB = { doc: 'hq.biz', base: 'hq.bizbase', sha: 'hq.bizsha', sup: 'hq.bizsup', pend: 'hq.rcpend' };
const bzNorm = d => ({ items: Array.isArray(d && d.items) ? d.items.filter(x => x && x.id) : [] });
let BZ = bzNorm(lget(KB.doc)), BZBASE = lget(KB.base), BZSHA = lget(KB.sha), bzYear = new Date().getFullYear();
const bzSup = new Set(lget(KB.sup, []));
const bzPersist = () => keep(KB.doc, BZ);
const bzToday = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const bzMoney = c => ((c || 0) / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const bzParse = v => { const n = parseFloat(String(v || '').replace(/[^0-9.\-]/g, '')); return isFinite(n) ? Math.round(n * 100) : null; };
const bzCat = x => x.kind === 'in' ? (BZIN.find(c => c[0] === x.cat) || BZIN[4]) : (BZCATS.find(c => c[0] === x.cat) || BZCATS[13]);
const bzMonth = m => new Date(2000, m, 1).toLocaleString('en-US', { month: 'long' });
function bzCommit(quiet) { bzPersist(); scheduleSync(); if (!quiet) render(); }

/* receipt pictures on this phone */
const rcKey = id => new Request(location.origin + '/__rc/' + encodeURIComponent(id));
async function rcPut(id, blob) { try { const c = await caches.open(RCC); await c.put(rcKey(id), new Response(blob, { headers: { 'Content-Type': blob.type || 'image/jpeg' } })); return true; } catch (_) { return false; } }
async function rcGet(x) {
  try { const c = await caches.open(RCC), hit = await c.match(rcKey(x.id)); if (hit) return hit.blob(); } catch (_) { }
  if (!gh || !x.rc || !x.rc.path) return null;
  const res = await fetch(gh.base + '/contents/' + x.rc.path.split('/').map(encodeURIComponent).join('/'), { headers: { Authorization: `Bearer ${gh.s.token}`, Accept: 'application/vnd.github.raw' } }).catch(() => null);
  if (!res || !res.ok) return null;
  const b = await res.blob(); rcPut(x.id, b); return b;
}
const RCURL = {};
function rcLoad() {
  $$('img[data-rc]:not([src])').forEach(async im => {
    const id = im.dataset.rc, x = BZ.items.find(i => i.id === id); if (!x) return;
    try { if (!RCURL[id]) { const b = await rcGet(x); if (!b) { im.replaceWith(Object.assign(document.createElement('span'), { className: 'rcmac', textContent: 'On Mac' })); return; } RCURL[id] = URL.createObjectURL(b); } im.src = RCURL[id]; } catch (_) { }
  });
}
async function shrink(file) {
  if (!/^image\//.test(file.type) || /gif/.test(file.type)) return file;
  try {
    const bm = await createImageBitmap(file), k = Math.min(1, 1800 / Math.max(bm.width, bm.height)), cv = document.createElement('canvas');
    cv.width = Math.round(bm.width * k); cv.height = Math.round(bm.height * k);
    const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(bm, 0, 0, cv.width, cv.height);
    const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.82)); return b || file;
  } catch (_) { return file; }
}
const b64bin = async blob => { const b = new Uint8Array(await blob.arrayBuffer()); let x = ''; for (let i = 0; i < b.length; i += 0x8000) x += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(x); };

/* sync biz.json + upload waiting receipts (runs inside sync()) */
async function bizSync() {
  const pend = lget(KB.pend, []);
  for (const id of pend.slice()) {
    const x = BZ.items.find(i => i.id === id);
    try {
      if (x && x.rc && x.rc.path) {
        const c = await caches.open(RCC), hit = await c.match(rcKey(id));
        if (hit) await gh.req('PUT', '/contents/' + x.rc.path, { message: 'PBA app: receipt from iPhone', content: await b64bin(await hit.blob()) }, [422]);
      }
      pend.splice(pend.indexOf(id), 1); lset(KB.pend, pend);
    } catch (e) { if (e.offline) throw e; }
  }
  for (let tries = 0; ; tries++) {
    const got = await gh.get(BIZ);
    let remote = null, sha = null;
    if (got) { if (bzSup.has(got.sha) && BZBASE) { remote = BZBASE; sha = BZSHA; } else { remote = bzNorm(JSON.parse(got.text)); sha = got.sha; } }
    const merged = bzNorm(remote ? Merge.merge(BZBASE, BZ, remote) : BZ);
    if (!Merge.eq(merged, BZ)) { BZ = clone(merged); bzPersist(); if (route()[0] === 'money') softRender(); }
    if (!remote || !Merge.eq(merged, remote)) {
      try {
        const r = await gh.put(BIZ, JSON.stringify(merged, null, 1) + '\n', sha, 'PBA app: business from iPhone');
        if (sha) { bzSup.add(sha); lset(KB.sup, [...bzSup].slice(-40)); }
        BZSHA = r.content.sha;
      } catch (e) { if ((e.status === 409 || e.status === 422) && tries < 3) { await sleep(600); continue; } throw e; }
    } else BZSHA = sha;
    BZBASE = clone(merged); lset(KB.base, BZBASE); lset(KB.sha, BZSHA); break;
  }
}

/* the page */
function vMoney() {
  setTop('Receipts & expenses', ['More', '#/more']);
  const ys = new Set([new Date().getFullYear()]); BZ.items.forEach(x => { const y = +String(x.date || '').slice(0, 4); if (y > 2000) ys.add(y); });
  const years = [...ys].sort((a, b) => b - a); if (!years.includes(bzYear)) bzYear = years[0];
  const all = BZ.items.filter(x => String(x.date || '').startsWith(String(bzYear))), outs = all.filter(x => x.kind !== 'in'), ins = all.filter(x => x.kind === 'in');
  const sum = a => a.reduce((t, x) => t + (x.cents || 0), 0);
  const byCat = BZCATS.map(c => ({ c, t: sum(outs.filter(x => bzCat(x)[0] === c[0])), n: outs.filter(x => bzCat(x)[0] === c[0]).length })).filter(r => r.n).sort((a, b) => b.t - a.t);
  const max = Math.max(1, ...byCat.map(r => r.t)), tc = all.filter(x => x.confirm).length, noRc = outs.filter(x => !x.rc).length;
  const list = all.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)) || (b.at || 0) - (a.at || 0));
  const groups = {}; list.forEach(x => { const k = String(x.date || '').slice(0, 7) || 'undated'; (groups[k] = groups[k] || []).push(x); });
  const row = x => `<li class="bzr${x.confirm ? ' tc' : ''}" data-act="bzedit" data-bz="${esc(x.id)}">
    <span class="bzth">${x.rc ? (/pdf/.test(x.rc.type || '') ? '<span class="rcmac">PDF</span>' : `<img data-rc="${esc(x.id)}" alt="">`) : '<span class="rcno">No receipt</span>'}</span>
    <span class="bzw"><b>${esc(x.vendor || 'No name yet')}</b><small>${esc(x.what ? x.what + ' · ' : '')}${esc(bzCat(x)[1])}</small>${x.confirm ? '<em>To confirm</em>' : ''}</span>
    <span class="bza${x.kind === 'in' ? ' in' : ''}">${x.cents == null ? '<i>add $</i>' : (x.kind === 'in' ? '+' : '') + esc(bzMoney(x.cents))}<small>${x.date ? esc(new Date(x.date + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })) : ''}</small></span></li>`;
  return `<h1 class="ptitle">Receipts &amp; <span class="r">expenses</span></h1><p class="psub">Snap it when you buy it. Your Mac adds it up for tax time.</p>
  <button class="snap" data-act="bzsnap"><b>${ICON.camera}</b><span>Snap a receipt<small>Photo, screenshot or PDF</small></span></button>
  <div class="bzlinks"><button data-act="bznew" data-kind="out">Add without a receipt</button><button data-act="bznew" data-kind="in">Add money in</button></div>
  ${years.length > 1 ? `<div class="pills" style="margin-top:18px">${years.map(y => `<button data-act="bzyear" data-y="${y}" aria-pressed="${y === bzYear}">${y}</button>`).join('')}</div>` : ''}
  <div class="bzstats"><div><span>Spent in ${bzYear}</span><b>${esc(bzMoney(sum(outs)))}</b></div><div><span>Money in</span><b>${esc(bzMoney(sum(ins)))}</b></div>
    <div class="${tc ? 'warn' : ''}"><span>To confirm</span><b>${tc}</b></div><div><span>Missing receipts</span><b>${noRc}</b></div></div>
  ${byCat.length ? `<div class="h2"><h2>By category</h2></div><div class="card bzcats">${byCat.map(r => `<div><span class="l">${esc(r.c[1])}</span><span class="v">${esc(bzMoney(r.t))}</span><span class="bar"><i style="width:${Math.max(2, Math.round(r.t / max * 100))}%"></i></span></div>`).join('')}</div>` : ''}
  ${list.length ? Object.keys(groups).sort().reverse().map(k => `<div class="h2"><h2>${k === 'undated' ? 'No date yet' : esc(bzMonth(+k.slice(5, 7) - 1) + ' ' + k.slice(0, 4))}</h2><span class="muted small">${esc(bzMoney(sum(groups[k].filter(x => x.kind !== 'in'))))}</span></div><ul class="bzl">${groups[k].map(row).join('')}</ul>`).join('') : `<div class="empty" style="margin-top:18px">Nothing for ${bzYear} yet. Snap your first receipt.</div>`}
  <p class="muted small" style="margin-top:22px">Download the CSV for your accountant from the PBA app on your Mac. Not tax advice: the categories are a starting point, and your accountant makes the final call.</p>`;
}
AFTER.money = () => rcLoad();

let bzD = null;
function bzSnap(forId) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*,application/pdf';
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    const small = await shrink(f), id = forId || uid(), ext = /pdf/.test(small.type) ? 'pdf' : /png/.test(small.type) ? 'png' : 'jpg';
    await rcPut(id, small); RCURL[id] = URL.createObjectURL(small);
    const rc = { path: `receipts/${id}.${ext}`, type: small.type || 'image/jpeg', name: f.name || 'receipt' };
    const pend = lget(KB.pend, []); if (!pend.includes(id)) { pend.push(id); lset(KB.pend, pend); }
    if (forId && !$('#sheet').hidden && bzD && bzD.id === forId) { bzD.rc = rc; bzForm(); return; }
    bzOpen({ id, kind: 'out', rc, confirm: false });
  };
  inp.click();
}
function bzOpen(d) {
  const x = d.id && BZ.items.find(i => i.id === d.id);
  bzD = Object.assign({ id: uid(), kind: 'out', date: bzToday(), cat: d.kind === 'in' ? 'sponsor' : 'gear', biz: BZDEF, cents: null }, x ? clone(x) : {}, d);
  bzForm();
}
function bzForm() {
  const d = bzD, sh = $('#sheet'), same = !sh.hidden, isNew = !BZ.items.some(i => i.id === d.id);
  const cats = d.kind === 'in' ? BZIN : BZCATS;
  sh.className = 'sheet' + (same ? ' fade' : '');
  sh.innerHTML = `<div class="eh"><button class="done" data-ed="done" style="font-weight:600">Cancel</button><div class="et" style="text-align:center"><b>${isNew ? (d.kind === 'in' ? 'Money in' : 'New expense') : 'Edit'}</b></div><button class="btn red" data-ed="save" style="min-height:38px;flex:none">Save</button></div>
  <div class="eb bzf">
    <div class="capk" role="group"><button data-ed="kind" data-kind="out" aria-pressed="${d.kind !== 'in'}">Money out</button><button data-ed="kind" data-kind="in" aria-pressed="${d.kind === 'in'}">Money in</button></div>
    <div class="bzrc">${d.rc ? (/pdf/.test(d.rc.type || '') ? `<span class="rcmac big">PDF receipt</span>` : `<img data-rc="${esc(d.id)}" alt="Receipt">`) : ''}<button class="btn line" data-ed="rc">${ICON.camera} ${d.rc ? 'Retake' : 'Add receipt'}</button></div>
    <label class="bzfl">Amount<input id="bz-amt" inputmode="decimal" placeholder="$0.00" value="${d.cents != null ? ((d.cents) / 100).toFixed(2) : ''}" class="amt"></label>
    <label class="bzfl">${d.kind === 'in' ? 'Who paid you' : 'Who you paid'}<input id="bz-vendor" placeholder="${d.kind === 'in' ? 'Sponsor, client, YouTube…' : 'Amazon, Namecheap…'}" value="${esc(d.vendor || '')}" autocapitalize="words"></label>
    <label class="bzfl">What it was for<input id="bz-what" placeholder="${d.kind === 'in' ? 'Episode 4 sponsor read' : 'Two tube lights'}" value="${esc(d.what || '')}"></label>
    <div class="bzrow"><label class="bzfl">Date<input id="bz-date" type="date" value="${esc(d.date || bzToday())}"></label>
    <label class="bzfl">${d.kind === 'in' ? 'Type' : 'Category'}<select id="bz-cat">${cats.map(c => `<option value="${c[0]}"${d.cat === c[0] ? ' selected' : ''}>${esc(c[1])}</option>`).join('')}</select></label></div>
    <label class="bzfl">Business<input id="bz-biz" value="${esc(d.biz || BZDEF)}"></label>
    <label class="bzfl">Note<input id="bz-note" placeholder="Anything your accountant should know" value="${esc(d.note || '')}"></label>
    <label class="bzchk"><input type="checkbox" id="bz-conf"${d.confirm ? ' checked' : ''}> I still need to check this one</label>
    ${!isNew ? `<button class="btn line wide" data-ed="del" style="color:#d33">Delete</button>` : ''}
  </div>`;
  sh.hidden = false; document.body.style.overflow = 'hidden';
  edState = { onDone: null, on: {
    save: () => bzSaveD(),
    kind: b => { bzRead(); bzD.kind = b.dataset.kind; bzD.cat = bzD.kind === 'in' ? 'sponsor' : (BZCATS.some(c => c[0] === bzD.cat) ? bzD.cat : 'gear'); bzForm(); },
    rc: () => { bzRead(); bzSnap(bzD.id); },
    del: b => arm(b, () => { const i = BZ.items.findIndex(x => x.id === bzD.id); if (i < 0) return; const [it] = BZ.items.splice(i, 1); edState = null; closeEditor(); bzCommit(); toast('Deleted', () => { BZ.items.splice(i, 0, it); bzCommit(); }); }),
  } };
  rcLoad();
  if (isNew && d.cents == null) setTimeout(() => $('#bz-amt')?.focus(), 250);
}
function bzRead() { const d = bzD; if (!d || !$('#bz-amt')) return; d.cents = bzParse($('#bz-amt').value); d.vendor = $('#bz-vendor').value.trim(); d.what = $('#bz-what').value.trim(); d.date = $('#bz-date').value || bzToday(); d.cat = $('#bz-cat').value; d.biz = $('#bz-biz').value.trim() || BZDEF; d.note = $('#bz-note').value.trim(); d.confirm = $('#bz-conf').checked; }
function bzSaveD() {
  bzRead(); const d = bzD;
  if (d.cents == null && !d.vendor && !d.rc) { $('#bz-amt').focus(); return; }
  const item = { id: d.id, kind: d.kind === 'in' ? 'in' : 'out', date: d.date, vendor: d.vendor || '', what: d.what || '', cents: d.cents, cat: d.cat, biz: d.biz || BZDEF, note: d.note || '', confirm: !!d.confirm || d.cents == null, at: d.at || Date.now(), by: d.by || 'jeremy' };
  if (d.rc) item.rc = d.rc;
  const i = BZ.items.findIndex(x => x.id === d.id); if (i >= 0) BZ.items[i] = item; else BZ.items.unshift(item);
  bzYear = +item.date.slice(0, 4) || bzYear; bzD = null; edState = null; closeEditor(); bzCommit();
  toast(i >= 0 ? 'Saved' : item.kind === 'in' ? 'Money in saved' : item.cents == null ? 'Saved. Add the amount later.' : 'Expense saved');
  if (route()[0] !== 'money') location.hash = '#/money';
}

/* ---------------- events ---------------- */
document.addEventListener('click', ev => {
  const go = ev.target.closest('[data-go]'); if (go) { location.hash = go.dataset.go; return; }
  const a = ev.target.closest('[data-act]'); if (!a) return;
  const act = a.dataset.act, eid = route()[0] === 'ep' ? route()[1] : null;
  const cid = a.closest('[data-cid]')?.dataset.cid, shid = a.closest('[data-shid]')?.dataset.shid, tid = a.closest('[data-tid]')?.dataset.tid;
  switch (act) {
    case 'capture': openCapture(a.dataset.kind || 'idea', eid); break;
    case 'thought': openCapture('thought', eid); break;
    case 'bzsnap': bzSnap(); break;
    case 'bznew': bzOpen({ kind: a.dataset.kind || 'out' }); break;
    case 'bzedit': bzOpen({ id: a.dataset.bz }); break;
    case 'bzyear': bzYear = +a.dataset.y; render(); break;
    case 'sync': case 'syncnow': if (SET) { sync().then(() => { if (route()[0] === 'settings') render(); }); toast('Syncing…'); } else location.hash = '#/settings'; break;
    case 'beat': editBeat(eid, +a.dataset.j); break;
    case 'editfield': editEpField(eid, a.dataset.k); break;
    case 'stage': { const e = ep(eid); if (e) { e.stage = a.dataset.stage; commit(); } break; }
    case 'editraw': editRaw(cid); break;
    case 'delconcept': arm(a, () => removeFrom(S.concepts, cid, 'Idea')); break;
    case 'promote': promote(cid); break;
    case 'ciopen': ciOpen = ciOpen === cid ? null : cid; render(); break;
    case 'ciedit': editCI(cid, a.dataset.k || 'title'); break;
    case 'cidel': arm(a, () => removeFrom(S.concepts, cid, 'Claude idea')); break;
    case 'cimove': moveCI(cid); break;
    case 'newep': { const e = newEpisode({ by: 'jeremy' }); e.slot = e.n; commit(); location.hash = '#/ep/' + e.id; setTimeout(() => $('.sbtitle')?.focus(), 50); break; }
    case 'tick': { const t = S.todos.find(x => x.id === tid); if (t) { t.done = !t.done; commit(); if (t.done) toast('Nice. Done.', () => { t.done = false; }); } break; }
    case 'deltodo': arm(a, () => removeFrom(S.todos, tid, 'To-do'), 'Delete'); break;
    case 'editshort': editShort(shid); break;
    case 'shst': { const x = S.shorts.find(y => y.id === shid); if (x) { x.status = a.dataset.st; commit(); } break; }
    case 'delshort': arm(a, () => removeFrom(S.shorts, shid, 'Script'), 'Delete'); break;
    case 'copyshort': { const x = S.shorts.find(y => y.id === shid); if (x) navigator.clipboard?.writeText(x.text).then(() => toast('Copied'), () => toast('Couldn’t copy')); break; }
    case 'prompter': { const x = S.shorts.find(y => y.id === shid); if (x) prompter(x.text); break; }
    case 'editnote': editNote(a.dataset.nid); break;
    case 'cvmode': CVM = a.dataset.m; lset('hq.cvmode', CVM); render(); break;
    case 'cvfit': bxFit(); break;
    case 'talk': talkToCanvas(); break;
    case 'weekok': lset('hq.week', weekKey()); render(); break;
    case 'cvnew': { const bx = $('#bx'); if (!bx) break; bxNewAt((bx.clientWidth / 2 - CVV.x) / CVV.z - 120, (bx.clientHeight / 2 - CVV.y) / CVV.z - 40); break; }
    case 'kit': editKit(eid, a.dataset.k); break;
    case 'copykit': { const e = ep(eid), v = e && e.kit && e.kit[a.dataset.k]; if (v) navigator.clipboard?.writeText(v).then(() => toast('Copied'), () => toast('Couldn’t copy')); break; }
    case 'theme': { const t = a.dataset.theme; lset('hq.theme', t); if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t; render(); break; }
    case 'copylink': navigator.clipboard?.writeText(macLink()).then(() => toast('Copied. Paste it into Phone sync on your Mac.'), () => toast('Couldn’t copy')); break;
    case 'setup': lset('hq.local', null); SET = null; location.hash = '#/today'; render(); break;
    case 'pastelink': pasteLink(); break;
    case 'localonly': lset('hq.local', true); render(); break;
    case 'disconnect': arm(a, () => { saveSettings(null); SET = null; gh = null; lset(K.base, null); lset(K.sha, null); setSync(''); toast('This phone is disconnected. Your show is still safe on GitHub and your Mac.'); render(); }, 'Tap again to disconnect'); break;
  }
});
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.matches('[data-todo]')) { const x = S.todos.find(y => y.id === t.dataset.todo); if (x) { x.text = t.value; commit(true); } grow(t); }
  if (t.matches('.sbtitle')) { setField(t.dataset.eid, 'title', t.value); grow(t); $('#ttl').textContent = t.value; }
});
document.addEventListener('keydown', ev => { if (ev.target.matches('.sbtitle,[data-todo]') && ev.key === 'Enter') { ev.preventDefault(); ev.target.blur(); } });

/* keep the editor above the iPhone keyboard */
if (window.visualViewport) { const fit = () => { const sh = $('#sheet'); sh.style.height = visualViewport.height + 'px'; sh.style.top = visualViewport.offsetTop + 'px'; }; visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); fit(); }

/* one tap: read the link the Mac copied (Universal Clipboard) and connect */
async function pasteLink() {
  let v = '';
  try { v = await navigator.clipboard.readText(); } catch (_) { }
  let s = null; try { const j = JSON.parse(b64urlD(String(v).split('connect=')[1].trim())); if (j.owner && j.repo && j.token) s = { owner: j.owner, repo: j.repo, token: j.token }; } catch (_) { }
  if (!s) { toast('No Mac link copied yet. On your Mac: PBA app, Phone sync, Copy link for iPhone. Then tap again.'); return; }
  toast('Connecting…'); await connect(s);
}

/* ---------------- updates arrive by themselves ----------------
   The app checks the website whenever you open it (and every few minutes while it's open). If any app file
   changed, it reloads itself when you aren't typing. No re-adding, no manual reload. Your show is untouched. */
const UPD = ['app.js', 'app.css', 'index.html', 'sw.js'];
let updTags = null, updBusy = false;
async function updTagsNow() {
  const out = {};
  for (const f of UPD) { try { const r = await fetch(f, { method: 'HEAD', cache: 'no-store' }); out[f] = r.ok ? (r.headers.get('etag') || r.headers.get('last-modified') || '') : ''; } catch (_) { return null; } }
  return out;
}
async function checkUpdate() {
  if (updBusy || !navigator.onLine || location.protocol !== 'https:') return; updBusy = true;
  try {
    const now = await updTagsNow(); if (!now) return;
    if (!updTags) { updTags = now; return; }
    if (UPD.some(f => now[f] && updTags[f] && now[f] !== updTags[f])) {
      try { const reg = await navigator.serviceWorker?.getRegistration(); await reg?.update(); } catch (_) { }
      const last = +(sessionStorage.getItem('hq.upd') || 0);
      if (Date.now() - last < 60e3) { updTags = now; return; } // never loop
      const go = () => { if (typing() || !$('#sheet').hidden || LSN) return false; sessionStorage.setItem('hq.upd', String(Date.now())); persist(); location.reload(); return true; };
      if (!go()) { const t = setInterval(() => { if (go()) clearInterval(t); }, 3000); }
    }
  } finally { updBusy = false; }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkUpdate(); });
setInterval(() => { if (document.visibilityState === 'visible') checkUpdate(); }, 5 * 60e3);
setTimeout(checkUpdate, 1500);

/* ---------------- start ---------------- */
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => { });
setSync(SET ? (lastOk ? 'ok' : 'pending') : '');
render();
if (SET) sync();
/* ---------------- talk to it (iPhone speech recognition; keyboard mic if it isn't there) ---------------- */
const MIC = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="vertical-align:-3px"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const hasSR = () => !!(window.SpeechRecognition || window.webkitSpeechRecognition);
let LSN = null;
function listen(done, fallback) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (LSN) { try { LSN.stop(); } catch (_) { } return; }
  if (!SR) { (fallback || (() => toast('Tap the mic on your keyboard to talk')))(); return; }
  let r; try { r = new SR(); } catch (_) { (fallback || (() => toast('Tap the mic on your keyboard to talk')))(); return; }
  r.lang = 'en-US'; r.continuous = true; r.interimResults = true;
  let fin = '', live = '', failed = false;
  const o = document.createElement('div'); o.className = 'lsn'; o.innerHTML = `<span class="ldot"></span><div><b>Listening</b><p id="lsntx">Say it the way you'd say it.</p></div><button class="btn red" id="lsnok">Done</button>`; document.body.appendChild(o);
  $('#lsnok').onclick = () => { try { r.stop(); } catch (_) { } };
  r.onresult = ev => { fin = ''; live = ''; for (let i = 0; i < ev.results.length; i++) { const x = ev.results[i]; if (x.isFinal) fin += x[0].transcript; else live += x[0].transcript; } const t = $('#lsntx'); if (t) t.textContent = (fin + ' ' + live).trim() || 'Listening…'; };
  r.onerror = ev => { if (ev.error === 'no-speech' || ev.error === 'aborted') return; failed = true; o.remove(); LSN = null; (fallback || (() => toast('Tap the mic on your keyboard to talk')))(); };
  r.onend = () => { o.remove(); LSN = null; if (failed) return; const t = (fin + ' ' + live).trim(); if (t) done(t); else toast('Didn’t catch anything. Try again.'); };
  try { r.start(); LSN = r; } catch (_) { o.remove(); (fallback || (() => toast('Tap the mic on your keyboard to talk')))(); }
}
function talkToCanvas() {
  const bx = $('#bx'); const cx = bx ? (bx.clientWidth / 2 - CVV.x) / CVV.z - 120 : 40, cy = bx ? (bx.clientHeight / 2 - CVV.y) / CVV.z - 40 : 40;
  listen(t => {
    const n = { id: 'n-' + uid(), by: 'jeremy', text: t, said: t, saidAt: Date.now(), voice: 1, at: Date.now(), x: Math.round(cx + Math.random() * 40), y: Math.round(cy + Math.random() * 40) };
    S.canvas.notes.push(n); commit(); toast('Your words are on the Canvas');
  }, () => { bxNewAt(cx, cy); toast('Tap the mic on your keyboard and talk'); });
}

/* ---------------- this week (shows each week until you tap Got it) ---------------- */
function weekKey() { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toISOString().slice(0, 10); }
function weekCard(next) {
  if (lget('hq.week') === weekKey()) return '';
  const tr = S.episodes.find(e => e.n === 0 && !recorded(e));
  const shoot = next ? [`${epLabel(next)}, ${next.title || 'Untitled'}`].concat(next.n === 1 && tr ? ['The trailer, same sitting'] : []) : [];
  const post = [...S.episodes.filter(e => e.stage === 'edited').map(e => `${epLabel(e)}, ${e.title || 'Untitled'}`), ...S.shorts.filter(x => x.status === 'filmed').map(x => 'Promo: ' + String(x.text || '').slice(0, 48))];
  const asks = []; if (next && blanks(next.yours)) asks.push(`${blanks(next.yours)} blank${blanks(next.yours) > 1 ? 's' : ''} in ${epLabel(next)}’s Your part`);
  const open = S.todos.filter(t => !t.done); open.slice(0, 3).forEach(t => asks.push(t.text)); if (open.length > 3) asks.push(`${open.length - 3} more to-dos`);
  const col = (h, l, empty) => `<div><small>${h}</small>${l.length ? `<ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p class="muted small">${empty}</p>`}</div>`;
  return `<section class="card week"><div class="wkh"><b>This week</b><span class="muted small">Week of ${esc(new Date(weekKey() + 'T12:00:00').toLocaleDateString(undefined, { month: 'long', day: 'numeric' }))}</span></div>
  ${col('Shoot', shoot, 'Nothing waiting to film')}${col('Post', post, 'Nothing ready to post yet')}${col('Open asks', asks, 'Nothing open. Go make something.')}
  <button class="btn line" data-act="weekok">Got it</button></section>`;
}

/* ---------------- Wemby Hall: the must-makes (same data and core as the Mac) ---------------- */
window.WMH = {
  S: () => S, commit: q => commit(!!q), toast: (m, u) => toast(m, u || null), phone: true,
  cur: () => { const r = route(); return r[0] === 'wemby' ? (r[1] || null) : null; },
  go: id => { try { document.activeElement && document.activeElement.blur(); } catch (_) { } location.hash = id ? '#/wemby/' + encodeURIComponent(id) : '#/wemby'; },
  epHref: id => '#/ep/' + encodeURIComponent(id), shortHref: '#/promo', ideaHref: '#/ideas', openFolder: null, root: 'Movies › Pastor Who Builds Apps'
};
var WMICON = '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="13" rx="1"/><rect x="7" y="8" width="10" height="7"/><path d="M12 2v3M9 21h6"/></svg>';
function vWemby(r) { const f = r[1] && WM.find(r[1]); setTop(f ? WM.title(f.x) : 'Wemby Hall', f ? ['The Hall', '#/wemby'] : ['More', '#/more']); return '<div id="wm"></div>'; }
AFTER.wemby = () => { const el = $('#wm'); if (!el) return; WM.bind(el); WM.render(el); };
function wmToday() {
  if (typeof WM === 'undefined' || !window.WMH) return '';
  const l = WM.all(); if (!l.length) return '';
  const top = l.find(f => (f.x.hall.status || 'cooking') !== 'made') || l[0], h = top.x.hall, n = (h.shots || []).length, d = (h.shots || []).filter(s => s.done).length;
  return `<a class="wmtoday" href="#/wemby/${esc(top.x.id)}"><small>Wemby Hall · ${l.length} must-make${l.length === 1 ? '' : 's'}</small><b>${esc(WM.title(top.x))}</b>${n ? `<em>${d} of ${n} shots filmed</em>` : ''}</a>`;
}
if (['wemby', 'today', 'more', ''].includes(route()[0])) render();

})();

