// Feature 2: a map of FASTag spending, with a full history
import { rs } from './trip.js';

export const TYPES = [
  { id: 'toll', name: 'Tolls', c: '#2A4FD6' }, { id: 'airport', name: 'Airport', c: '#EB6834' }, { id: 'mall', name: 'Malls', c: '#1BAF7A' },
  { id: 'metro', name: 'Metro', c: '#EDA100' }, { id: 'park', name: 'Car parks', c: '#E87BA4' }
];
const typeOf = id => TYPES.find(t => t.id === id);
const day = d => new Date(d + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
const sum = l => l.reduce((q, x) => q + x.amount, 0);
const n = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;

export default function spending({ map, maplibregl, rows, s, open, render, home, bar, fitTo, calm, ic }) {
  Object.assign(s, { type: null, scope: null });
  // Several visits to one place share one point on the map
  const places = Object.values(rows.reduce((q, r) => { (q[r.place + r.ll] ??= { place: r.place, area: r.area, ll: r.ll, type: r.type, list: [] }).list.push(r); return q; }, {})).map((p, i) => ({ ...p, i }));
  const inScope = () => s.scope ? s.scope.ids.flatMap(i => places[i].list) : rows;

  /* ---------- pieces ---------- */
  const stack = l => { const all = sum(l); return `<div class="stack" aria-hidden="true">${TYPES.map(t => { const v = sum(l.filter(r => r.type === t.id)); return v ? `<i style="flex:${v / all};background:${t.c}" class="${s.type && s.type !== t.id ? 'dim' : ''}" title="${t.name}: ${rs(v)}"></i>` : ''; }).join('')}</div>`; };
  const legend = l => `<div class="legend">${TYPES.map(t => { const m = l.filter(r => r.type === t.id); return m.length ? `<button data-do="type" data-v="${t.id}" aria-pressed="${s.type === t.id}"><i style="background:${t.c}"></i><span>${t.name}<small>${n(m.length, 'payment')}</small></span><b>${rs(sum(m))}</b></button>` : ''; }).join('')}</div>`;
  const row = r => `<li><button class="pay" data-do="place" data-v="${places.find(p => p.list.includes(r)).i}"><i style="background:${typeOf(r.type).c}"></i><span><b>${r.place}</b><small>${typeOf(r.type).name}, ${r.time}</small></span><b>${rs(r.amount)}</b></button></li>`;
  const byDay = l => { const d = {}; [...l].reverse().forEach(r => (d[r.date] ??= []).push(r)); return Object.entries(d).map(([k, v]) => `<h2>${day(k)}<span>${rs(sum(v))}</span></h2><ul class="pays">${v.map(row).join('')}</ul>`).join(''); };

  const views = {
    spend: () => {
      const l = inScope();
      return { top: s.scope ? bar(s.scope.name, 'FASTag spending') : home('FASTag spending', '1 to 20 December 2026'), sheet: `<h1 tabindex="-1">${rs(sum(l))} spent ${s.scope ? `in ${n(s.scope.ids.length, 'place')}` : 'with your FASTag'}</h1>
        <p class="soft">${s.scope ? 'Zoomed in to this area.' : 'Tap a circle on the map to see that area.'} Tap a type to filter.</p>
        ${stack(l)}${legend(l)}
        <button class="btn" data-do="history">See full history</button>` };
    },
    place: () => {
      const p = places[s.place], t = typeOf(p.type);
      return { top: bar('Payment details', 'FASTag spending'), sheet: `<h1 tabindex="-1">${p.place}</h1><p class="soft"><span class="key"><i style="background:${t.c}"></i>${t.name}</span> near ${p.area}</p>
        <dl class="rows">${p.list.map(r => `<div><dt>${day(r.date)}, ${r.time}</dt><dd><b>${rs(r.amount)}</b></dd></div>`).join('')}</dl>
        ${p.list.length > 1 ? `<div class="total ln"><span>${n(p.list.length, 'payment')}</span><b>${rs(sum(p.list))}</b></div>` : ''}` };
    },
    history: () => {
      const l = inScope().filter(r => !s.type || r.type === s.type);
      const chip = (on, act, t, v = '') => `<button class="chip" aria-pressed="${on}" data-do="${act}" data-v="${v}">${t}</button>`;
      return { top: bar(s.scope ? s.scope.name : 'History', 'FASTag spending'), sheet: `<h1 tabindex="-1">${n(l.length, 'payment')}, ${rs(sum(l))}</h1>
        <div class="chips">${chip(!s.type, 'allTypes', 'All')}${TYPES.map(t => chip(s.type === t.id, 'type', `<i style="background:${t.c}"></i>${t.name}`, t.id)).join('')}</div>
        ${l.length ? byDay(l) : '<p class="note">No payments match this filter.</p>'}
        <p class="soft sm">Sample data. A real version would use the records of the bank that issued your FASTag.</p>` };
    }
  };

  const act = {
    type(b) { s.type = s.type === b.dataset.v ? null : b.dataset.v; render(false); document.querySelector(`#sheet [data-do=type][data-v=${b.dataset.v}]`)?.focus({ preventScroll: true }); },
    allTypes() { s.type = null; render(false); },
    history: () => open('history'),
    place(b) { s.placeFrom = s.view === 'history' ? 'history' : 'spend'; s.place = +b.dataset.v; open('place'); }
  };
  const back = { place: () => open(s.placeFrom), history: () => open('spend'), spend: () => { s.scope = null; s.type = null; open('spend'); } };

  /* ---------- map ---------- */
  let shown = {}, key = '';
  const clear = () => { Object.values(shown).forEach(m => m.remove()); shown = {}; };
  const visible = () => places.filter(p => !s.type || p.type === s.type);
  function setup() {
    map.addSource('spend', { type: 'geojson', cluster: true, clusterRadius: 62, clusterMaxZoom: 13, clusterProperties: Object.fromEntries(['total', ...TYPES.map(t => t.id)].map(k => [k, ['+', ['get', k]]])), data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({ id: 'spend', type: 'circle', source: 'spend', paint: { 'circle-opacity': 0, 'circle-radius': 1 } });
    map.on('render', () => { if (s.feature === 'spending' && map.isSourceLoaded('spend')) draw(); });
  }
  // One circle per group: the ring shows the split by type, the middle shows the total
  function donut(v) {
    const parts = TYPES.map(t => ({ ...t, v: v[t.id] || 0 })).filter(t => t.v), size = Math.round(50 + Math.min(1, Math.sqrt(v.total / 1500)) * 22), r = size / 2 - 6, C = 2 * Math.PI * r, gap = parts.length > 1 ? 2 : 0;
    let at = 0;
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/><g transform="rotate(-90 ${size / 2} ${size / 2})">${parts.map(t => { const len = t.v / v.total * C, x = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${t.c}" stroke-width="7" stroke-dasharray="${Math.max(1, len - gap)} ${C}" stroke-dashoffset="${-at}"/>`; at += len; return x; }).join('')}</g><text x="50%" y="50%" dy=".35em" text-anchor="middle">${rs(v.total)}</text></svg>`;
  }
  function draw() {
    const next = {};
    for (const f of map.querySourceFeatures('spend')) {
      const p = f.properties, id = p.cluster ? 'c' + p.cluster_id : 'p' + p.i;
      if (next[id]) continue;
      next[id] = shown[id] || mark(p, f.geometry.coordinates);
    }
    for (const id in shown) if (!next[id]) shown[id].remove();
    shown = next;
  }
  function mark(p, ll) {
    const el = document.createElement('button'), split = TYPES.filter(t => p[t.id]).map(t => `${t.name} ${rs(p[t.id])}`).join(', ');
    el.className = 'donut'; el.innerHTML = donut(p); el.title = p.cluster ? `${p.point_count} places: ${split}` : `${places[p.i].place}: ${rs(p.total)}`; el.setAttribute('aria-label', el.title);
    el.onclick = async e => {
      e.stopPropagation();
      if (!p.cluster) { s.placeFrom = s.view === 'history' ? 'history' : 'spend'; s.place = p.i; return open('place'); }
      const ids = (await map.getSource('spend').getClusterLeaves(p.cluster_id, 100, 0)).map(f => f.properties.i), areas = [...new Set(ids.map(i => places[i].area))];
      // Name the group by the area where most of its places are
      const most = areas.map(a => [a, ids.filter(i => places[i].area === a).length]).sort((a, b) => b[1] - a[1])[0][0];
      s.scope = { ids, name: `Around ${most}` }; open('spend');
    };
    return new maplibregl.Marker({ element: el }).setLngLat(ll).addTo(map);
  }
  function paint(move) {
    const l = s.view === 'place' ? [places[s.place]] : visible(), k = l.map(p => p.i).join();
    if (k !== key || !Object.keys(shown).length) {
      key = k; clear();
      map.getSource('spend').setData({ type: 'FeatureCollection', features: l.map(p => { const list = p.list; return { type: 'Feature', properties: { i: p.i, total: sum(list), ...Object.fromEntries(TYPES.map(t => [t.id, t.id === p.type ? sum(list) : 0])) }, geometry: { type: 'Point', coordinates: p.ll } }; }) });
    }
    if (move) fitTo(s.view === 'place' ? [places[s.place].ll] : (s.scope ? s.scope.ids.map(i => places[i]) : places).map(p => p.ll), s.view === 'place' ? 11 : 13);
    map.triggerRepaint();
  }
  return { views, act, back, setup, paint, clear: () => { clear(); key = ''; }, layers: [] };
}
