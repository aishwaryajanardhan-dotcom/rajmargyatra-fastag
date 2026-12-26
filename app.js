import * as maplibregl from './vendor/maplibre-gl.mjs';
import { drive, leftAt, stopsBefore, rs } from './trip.js';

/* EDIT HERE: the made-up driver */
const DRIVER = { balance: 640, passTrips: 9 };

const $ = q => document.querySelector(q);
const get = f => fetch(f).then(r => { if (!r.ok) throw Error(f); return r.json(); });
const [route, tolls, stops] = await Promise.all(['data/route.json', 'data/tolls.json', 'data/stops.json'].map(get));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

const s = { view: 'plan', bal: DRIVER.balance, pass: false, stop: null, topUp: null, amt: 0, paid: 0, from: 'result' };
const trips = () => s.pass ? DRIVER.passTrips : 0;
const now = () => drive(tolls, { bal: s.bal, trips: trips(), topUp: s.topUp });
const trip = `${route.from} to ${route.to}`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

/* ---------- icons ---------- */
const P = {
  back: '<path d="M15 5l-7 7 7 7"/>', pin: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/>',
  go: '<path d="M9 5l7 7-7 7"/>', list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const bars = n => `<svg class="bars" viewBox="0 0 20 16" aria-hidden="true">${[0, 1, 2, 3].map(i => `<rect x="${i * 5}" y="${12 - i * 4}" width="3.5" height="${4 + i * 4}" rx="1" opacity="${i < n ? 1 : .25}"/>`).join('')}</svg>`;
const signal = z => `<span class="sig">${bars(z.bars)}${z.network}, ${z.bars === 4 ? 'strong' : 'steady'} signal</span>`;

/* ---------- screens ---------- */
const passRow = () => `<button class="switch" role="switch" aria-checked="${s.pass}" data-do="pass"><span><b>With Annual Pass</b><small>${DRIVER.passTrips} trips left (sample)</small></span><i></i></button>`;
const views = {
  plan: () => ({
    top: `<div class="card trip"><div class="ln"><span class="brand"><img src="img/app-icon.jpg" alt="" width="34" height="34"><span><b>Rajmargyatra</b><small>Student redesign concept</small></span></span><span class="veh">Car/Jeep/Van</span></div>
      <div class="ends">${ic('pin')}<span class="f"><small>From</small>${route.from}</span>${ic('pin')}<span class="f"><small>To</small>${route.to}</span></div></div>`,
    sheet: `<h1 tabindex="-1">Will your FASTag balance last?</h1>
      <label class="ln bal" for="bal"><span>FASTag balance</span><output id="balv">${rs(s.bal)}</output></label>
      <input id="bal" type="range" min="0" max="1500" step="10" value="${s.bal}" style="--v:${s.bal / 15}%" aria-valuetext="${rs(s.bal)}">
      <p class="soft sm">Sample balance. Slide to try another amount.</p>
      ${passRow()}
      <button class="btn" data-do="check">Check my trip</button>`
  }),

  result: () => {
    const d = now(), e = d.end, z = stopsBefore(stops, e)[0];
    const nums = (a, b, c) => `<dl class="nums"><div><dt>Balance</dt><dd>${rs(a)}</dd></div><div><dt>${s.pass ? 'To pay' : 'Tolls'}</dt><dd>${rs(b)}</dd></div><div>${c}</div></dl>`;
    if (e) return {
      top: bar(), sheet: `<h1 tabindex="-1">Balance ends at <span class="red">${e.name}</span></h1>
        <p class="soft">Near ${e.near}, ${Math.round(e.km)} km from ${route.from}. The toll is ${rs(e.price)} and you will have ${rs(e.had)}.${s.pass ? ` The Annual Pass covers the first ${DRIVER.passTrips} tolls.` : ''}</p>
        ${nums(s.bal, d.need, `<dt>Short</dt><dd class="red">${rs(d.short)}</dd>`)}
        ${z ? `<button class="zone" data-do="stop" data-i="${stops.indexOf(z)}"><span><small>Recharge safe zone before it</small><b>${z.name}</b>${signal(z)}</span><em>${Math.round(e.km - z.km)} km before</em>${ic('go')}</button>`
          : '<p class="note">No recharge stop comes before this toll, so recharge before you leave.</p>'}
        <div class="two"><button class="btn w" data-do="tolls">Toll by toll</button><button class="btn g" data-do="recharge">Recharge now</button></div>`
    };
    const t = s.topUp;
    return {
      top: bar(), sheet: `<h1 tabindex="-1"><span class="tick">${ic('ok')}</span>${t ? `Stop at ${s.stop.town} to recharge` : `Your balance lasts to ${route.to}`}</h1>
        <p class="soft">${t ? `Add ${rs(t.amt)} at ${s.stop.name}, ${Math.round(s.stop.km)} km from ${route.from}. You will reach ${route.to} with ${rs(d.left)} left.` : `${s.paid ? `${rs(s.paid)} added. ` : ''}All ${tolls.length} tolls are covered, with ${rs(d.left)} left at the end.${s.pass ? ` The Annual Pass saves ${rs(d.passSaves)}.` : ''}`}</p>
        ${nums(s.bal, d.need, `<dt>${t ? 'Add on the way' : 'Left'}</dt><dd class="green">${rs(t ? t.amt : d.left)}</dd>`)}
        <div class="two"><button class="btn w" data-do="restart">Start again</button><button class="btn" data-do="tolls">Toll by toll</button></div>`
    };
  },

  stops: () => {
    const e = now().end, l = stopsBefore(stops, e);
    return { top: bar(), sheet: `<h1 tabindex="-1">Recharge safe zones</h1><p class="soft">Stops with a reliable signal, before your balance ends at ${e.name}. Sample data.</p>
      <ul class="zones">${l.map((z, k) => `<li><button class="zone" data-do="stop" data-i="${stops.indexOf(z)}"><span>${k ? '' : '<small>Last one before the balance ends</small>'}<b>${z.name}</b>${signal(z)}</span><em>${Math.round(z.km)} km</em>${ic('go')}</button></li>`).join('')}</ul>` };
  },

  stop: () => {
    const d = now(), z = s.stop;
    return { top: bar(), sheet: `<h1 tabindex="-1">${z.name}</h1><p class="soft">${Math.round(z.km)} km from ${route.from}, ${Math.round(d.end.km - z.km)} km before ${d.end.name}. Sample data.</p>
      <dl class="rows"><div><dt>Signal</dt><dd>${signal(z)}</dd></div><div><dt>At the stop</dt><dd>${z.has}</dd></div><div><dt>Balance when you arrive</dt><dd><b>${rs(leftAt(d, s.bal, z.km))}</b></dd></div></dl>
      <button class="btn g" data-do="rechargeAt">Plan a recharge here</button>${s.from === 'result' && stopsBefore(stops, d.end).length > 1 ? '<button class="btn w" data-do="stops">See other safe zones</button>' : ''}` };
  },

  recharge: () => {
    const d = now(), up = Math.ceil((d.short + 50) / 100) * 100, at = s.stop;
    if (s.amt !== d.short && s.amt !== up) s.amt = d.short;
    const opt = (v, t) => `<button class="opt" role="radio" aria-checked="${s.amt === v}" data-do="amt" data-v="${v}"><b>${rs(v)}</b><small>${t}</small></button>`;
    return { top: bar(), sheet: `<h1 tabindex="-1">${at ? `Recharge at ${at.town}` : 'Recharge your FASTag'}</h1><p class="soft">You are ${rs(d.short)} short for ${trip}.</p>
      <div class="opts" role="radiogroup" aria-label="Amount">${opt(d.short, `Just reaches ${route.to}`)}${opt(up, `Leaves ${rs(up - d.short)} spare`)}</div>
      <button class="btn g" data-do="pay">${at ? 'Add this stop to my trip' : `Recharge ${rs(s.amt)}`}</button>
      <p class="soft sm mid">Practice only. No real money moves.</p>` };
  },

  tolls: () => {
    const d = now();
    let planned = false;
    return { top: bar(), sheet: `<h1 tabindex="-1">${d.end ? `${d.covered} of ${tolls.length} tolls covered` : `All ${tolls.length} tolls covered`}</h1><p class="soft">In the order you reach them.</p>
      <ol class="tolls">${d.rows.map(r => {
        let x = '';
        if (s.topUp && !planned && r.km > s.topUp.km) { planned = true; x = `<li class="add"><span><b>${s.stop.name}</b><small>${Math.round(s.stop.km)} km</small></span><span class="r"><b>+${rs(s.topUp.amt)}</b><small>Recharge</small></span></li>`; }
        const note = { ok: `${rs(r.left)} left`, pass: `Annual Pass, ${plural(r.pass, 'trip')} left`, end: `${rs(d.end ? d.end.miss : 0)} short here`, no: 'Not covered' }[r.st];
        return x + `<li class="${r.st}"><span><b>${r.name}</b><small>${r.near}, ${Math.round(r.km)} km</small></span><span class="r"><b>${r.st === 'pass' ? `<s>${rs(r.price)}</s> ₹0` : rs(r.price)}</b><small>${note}</small></span></li>`;
      }).join('')}</ol><div class="total ln"><span>${s.pass ? 'Total to pay' : 'Total tolls'}</span><b>${rs(d.need)}</b></div>` };
  }
};
const bar = () => `<div class="bar"><button class="round" data-do="back" aria-label="Back">${ic('back')}</button><span class="pill"><b>${trip}</b><small>${route.km} km, ${tolls.length} tolls</small></span></div>`;

/* ---------- actions ---------- */
const clearPlan = () => { s.topUp = null; s.stop = null; };
const open = v => { s.view = v; render(true); };
const act = {
  pass() { s.pass = !s.pass; clearPlan(); render(false); $('[data-do=pass]')?.focus({ preventScroll: true }); },
  check: () => open('result'), stops: () => { s.from = 'stops'; open('stops'); }, tolls: () => open('tolls'),
  stop(b) { s.stop = stops[b.dataset.i]; s.from = s.view === 'stops' ? 'stops' : 'result'; open('stop'); },
  recharge() { s.stop = null; s.amt = 0; open('recharge'); },
  rechargeAt() { s.amt = 0; open('recharge'); },
  amt(b) { s.amt = +b.dataset.v; render(false); $(`[data-v="${s.amt}"]`)?.focus(); },
  pay() { if (s.stop) s.topUp = { km: s.stop.km, amt: s.amt }; else { s.bal += s.amt; s.paid = s.amt; } open('result'); },
  restart() { Object.assign(s, { bal: DRIVER.balance, pass: false, paid: 0, amt: 0 }); clearPlan(); open('plan'); },
  back() {
    if (s.view === 'recharge') return open(s.stop ? 'stop' : 'result');
    if (s.view === 'stop') { s.stop = null; return open(s.from); }
    if (s.view === 'result') { if (s.paid) { s.bal = DRIVER.balance; s.paid = 0; } clearPlan(); return open('plan'); }
    open('result');
  }
};
$('#app').addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) act[b.dataset.do](b); });
$('#app').addEventListener('input', e => {
  if (e.target.id !== 'bal') return;
  s.bal = +e.target.value; s.paid = 0; clearPlan();
  $('#balv').textContent = rs(s.bal); e.target.style.setProperty('--v', s.bal / 15 + '%'); e.target.setAttribute('aria-valuetext', rs(s.bal));
});

/* ---------- map ---------- */
// OpenFreeMap's grey style, tinted to suit the app. If it can't load, the route still draws on a plain background.
async function mapStyle() {
  try {
    const st = await (await fetch('https://tiles.openfreemap.org/styles/positron', { signal: AbortSignal.timeout(8000) })).json();
    const tint = { background: ['background-color', '#F6F5EF'], water: ['fill-color', '#BFDDF0'], park: ['fill-color', '#DDEBD3'], landcover_wood: ['fill-color', '#DDEBD3'], waterway: ['line-color', '#BFDDF0'] };
    for (const l of st.layers) if (tint[l.id]) (l.paint ??= {})[tint[l.id][0]] = tint[l.id][1];
    // Bengaluru and Pune get their own labels, so hide the map's copies
    for (const l of st.layers) if (/^label_city/.test(l.id)) l.filter = ['all', l.filter, ['match', ['coalesce', ['get', 'name:en'], ''], ['Bengaluru', 'Bangalore', 'Pune'], false, true]];
    return st;
  } catch { return { version: 8, sources: {}, layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#F6F5EF' } }] }; }
}
const line = pts => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: pts.map(p => [p[0], p[1]]) } });
const part = (a, b) => { const p = route.points.filter(q => q[2] >= a && q[2] <= b); return line(p.length > 1 ? p : [route.points[0], route.points[0]]); };
const box = pts => pts.reduce((b, p) => b.extend([p[0], p[1]]), new maplibregl.LngLatBounds());
const all = box(route.points);

const map = new maplibregl.Map({ container: 'map', style: await mapStyle(), bounds: all, fitBoundsOptions: { padding: 40 }, attributionControl: false, dragRotate: false, pitchWithRotate: false, minZoom: 3.5, maxZoom: 14 });
map.touchZoomRotate.disableRotation();
map.getCanvas().setAttribute('aria-label', `Map of the road from ${trip}`);

const label = (cls, html, ll, anchor, offset = [0, 0], click) => {
  const el = document.createElement(click ? 'button' : 'div'); el.className = cls; el.innerHTML = html; if (click) el.onclick = click;
  return new maplibregl.Marker({ element: el, anchor, offset }).setLngLat(ll).addTo(map);
};
let marks = [], pop;

function paint(move) {
  const d = now(), e = d.end, plan = s.view === 'plan', cut = plan || !e ? route.km + 5 : e.km;
  map.getSource('ok').setData(part(0, cut)); map.getSource('no').setData(cut > route.km ? line([route.points.at(-1), route.points.at(-1)]) : part(cut, route.km + 5));
  map.setPaintProperty('ok', 'line-color', plan ? '#132DBE' : '#237D3B');
  map.getSource('tolls').setData({ type: 'FeatureCollection', features: d.rows.map((r, i) => ({ type: 'Feature', properties: { i, c: plan ? '#132DBE' : r.st === 'no' ? '#7B8798' : r.st === 'end' ? '#C81E1E' : '#237D3B' }, geometry: { type: 'Point', coordinates: r.ll } })) });
  marks.forEach(m => m.remove()); marks = []; pop?.remove();
  marks.push(label('city', route.from, route.points[0], 'top', [0, 8]), label('city', route.to, route.points.at(-1), 'bottom', [0, -8]));
  if (!plan && e) marks.push(label('endpin', '', e.ll, 'center'), label('tag', `Balance ends here<small>${e.name} toll</small>`, e.ll, ...(e.ll[0] > 75.6 ? ['right', [-18, 0]] : ['left', [18, 0]])));
  const zs = plan ? [] : s.topUp || s.view === 'stop' || (s.view === 'recharge' && s.stop) ? [s.stop] : s.view === 'stops' ? stopsBefore(stops, e) : stopsBefore(stops, e).slice(0, 1);
  zs.forEach(z => { const can = !!e && s.view !== 'recharge'; const m = label('zpin' + (zs.length === 1 ? ' on' : ''), bars(z.bars), z.ll, 'center', [0, 0], can ? () => { s.from = s.view === 'stops' ? 'stops' : 'result'; s.stop = z; open('stop'); } : null); m.getElement().setAttribute('aria-label', z.name); marks.push(m); });
  if (move) {
    const h = $('#sheet').offsetHeight, padding = { top: $('#top').offsetHeight + 40, bottom: h + 46, left: 40, right: 40 };
    const near = s.view === 'stop' && e ? box([s.stop.ll, e.ll]) : all;
    map.fitBounds(near, { padding, maxZoom: 9, duration: calm ? 0 : 700 });
  }
}

/* ---------- draw ---------- */
let ready = false;
function render(move) {
  const v = views[s.view](), sh = $('#sheet'), y = move ? 0 : sh.scrollTop;
  $('#top').innerHTML = v.top; sh.innerHTML = v.sheet; sh.dataset.view = s.view; sh.scrollTop = y;
  $('#app').style.setProperty('--sheet', sh.offsetHeight + 'px');
  if (move) sh.querySelector('h1').focus({ preventScroll: true }); else $('#live').textContent = sh.querySelector('h1').textContent;
  if (ready) paint(move || s.view === 'result');
}

/* Framed phone on larger screens: always 390 x 844, scaled as one piece to fit the window */
const fit = () => document.documentElement.style.setProperty('--s', Math.min(1, (innerHeight - 48) / 844));
addEventListener('resize', () => { fit(); if (ready) { map.resize(); paint(true); } }); fit();

render(true);
map.on('load', () => {
  const under = map.getStyle().layers.find(l => l.type === 'symbol')?.id; // keep place names above the road
  const empty = { type: 'geojson', data: { type: 'FeatureCollection', features: [] } }, round = { 'line-cap': 'round', 'line-join': 'round' };
  map.addSource('all', { type: 'geojson', data: line(route.points) });
  for (const k of ['ok', 'no', 'tolls']) map.addSource(k, structuredClone(empty));
  map.addLayer({ id: 'case', type: 'line', source: 'all', layout: round, paint: { 'line-color': '#fff', 'line-width': 9 } }, under);
  map.addLayer({ id: 'no', type: 'line', source: 'no', paint: { 'line-color': '#C81E1E', 'line-width': 4, 'line-dasharray': [1.6, 1.4] } }, under);
  map.addLayer({ id: 'ok', type: 'line', source: 'ok', layout: round, paint: { 'line-color': '#132DBE', 'line-width': 5 } }, under);
  map.addLayer({ id: 'tolls', type: 'circle', source: 'tolls', paint: { 'circle-radius': 5, 'circle-color': '#fff', 'circle-stroke-width': 2.5, 'circle-stroke-color': ['get', 'c'] } });
  map.on('click', ev => {
    const f = map.queryRenderedFeatures([[ev.point.x - 14, ev.point.y - 14], [ev.point.x + 14, ev.point.y + 14]], { layers: ['tolls'] })[0]; pop?.remove(); if (!f) return;
    const r = now().rows[f.properties.i], more = s.view === 'plan' ? '' : { ok: `, ${rs(r.left)} left after`, pass: ', paid by Annual Pass', end: ', balance ends here', no: ', not covered' }[r.st];
    pop = new maplibregl.Popup({ closeButton: false, offset: 10, maxWidth: '220px' }).setLngLat(r.ll).setHTML(`<b>${r.name}</b><br>${rs(r.price)}${more}`).addTo(map);
  });
  ready = true; paint(true); document.documentElement.dataset.ready = '1';
});
