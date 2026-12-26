// Feature 3: compare routes by toll cost and by payment risk
import { rs } from './trip.js';

/* EDIT HERE: a place is marked only after this many reports in 30 days */
const ENOUGH = 5;
const KINDS = {
  lane: { name: 'Lane failures', what: 'The FASTag lane often fails to read the tag.', tip: 'Keep to a lane that is moving, and check your history afterwards.' },
  double: { name: 'Double charges', what: 'Drivers were charged twice for one crossing.', tip: 'Check your history after crossing. If you see two charges, ask for a refund.' },
  class: { name: 'Wrong vehicle class', what: 'Cars were charged at the rate for a bigger vehicle.', tip: 'Compare the amount in your history with the car price.' },
  exit: { name: 'Missed exit scans', what: 'The exit was not scanned, so drivers were charged the maximum slab.', tip: 'Check that the exit scan goes through before you drive on.' },
  signal: { name: 'Weak signal before the booth', what: 'Last-minute top-ups failed because of a poor mobile signal.', tip: 'Recharge at a stop with a good signal before you get here.' },
  refund: { name: 'Refund complaints', what: 'Drivers have repeatedly logged refund or chargeback complaints.', tip: 'Save the payment details from your history.' }
};
const time = h => { const m = Math.round(h * 60 / 5) * 5; return `${m / 60 | 0} h ${m % 60} min`; };
const n = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;
const warn = '<svg class="wi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2 22 20.5H2z"/><path class="m" d="M12 9.5v5M12 17.4v.1"/></svg>';

export default function risk({ map, routes, complaints, s, open, home, bar, fitTo, label, line, ic, go, trip }) {
  const all = routes.map(r => ({ ...r, cost: r.tolls.reduce((q, t) => q + t.price, 0), risks: complaints.filter(c => c.route === r.id && c.reports >= ENOUGH) })).map(r => ({ ...r, reports: r.risks.reduce((q, c) => q + c.reports, 0) }));
  s.route = 0;
  const cur = () => all[s.route], low = k => Math.min(...all.map(r => r[k]));
  const views = {
    compare: () => ({ top: home('Compare routes', `${trip()}, car`), sheet: `<h1 tabindex="-1">Compare toll cost and payment risk</h1>
      <div class="routes" role="radiogroup" aria-label="Route">${all.map((r, i) => `<button role="radio" aria-checked="${i === s.route}" data-do="route" data-v="${i}"><span class="ln"><b>${r.name}</b><b>${rs(r.cost)}</b></span><small>${r.km} km, ${time(r.hours)}, ${r.tolls.length} tolls</small><span class="risk">${warn}${n(r.risks.length, 'risk spot')}, ${r.reports} reports</span>${r.cost === low('cost') ? '<em>Lower toll cost</em>' : ''}${r.reports === low('reports') ? '<em class="ok">Fewer payment risks</em>' : ''}</button>`).join('')}</div>
      <button class="btn" data-do="risks">See risks on this route</button>
      <p class="soft sm">Sample reports. Toll prices after Hiriyur on the Vijayapura route are also samples.</p>` }),
    risks: () => ({ top: bar(cur().name, `${rs(cur().cost)} in tolls`), sheet: `<h1 tabindex="-1">${n(cur().risks.length, 'payment risk')} on this route</h1><p class="soft">A place is marked only after ${ENOUGH} or more reports in 30 days. Sample data.</p>
      <ul class="zones">${cur().risks.map((c, i) => `<li><button class="zone warn" data-do="risk" data-v="${i}">${warn}<span><b>${KINDS[c.type].name}</b><small>${c.name}</small></span><em>${c.reports} reports</em>${ic('go')}</button></li>`).join('')}</ul>` }),
    risk: () => { const c = cur().risks[s.risk], k = KINDS[c.type]; return { top: bar(c.name, cur().name), sheet: `<h1 tabindex="-1">${k.name}</h1><p class="soft">${k.what} Sample data.</p>
      <dl class="rows"><div><dt>Reports in the last 30 days</dt><dd><b>${c.reports}</b></dd></div><div><dt>Last report</dt><dd>${c.last}</dd></div></dl>
      <p class="note"><b>What you can do:</b> ${k.tip}</p>
      ${c.type === 'signal' ? '<button class="btn" data-do="toBalance">Check my balance for a trip</button>' : '<button class="btn" data-do="toHistory">Open my FASTag history</button>'}` }; }
  };
  const act = {
    route(b) { s.route = +b.dataset.v; open('compare', true); document.querySelector(`#sheet [data-do=route][data-v="${s.route}"]`)?.focus({ preventScroll: true }); },
    risks: () => open('risks'), risk(b) { s.risk = +b.dataset.v; s.riskFrom = 'risks'; open('risk'); },
    toBalance: () => go('balance'), toHistory: () => go('spending', 'history')
  };
  const back = { risks: () => open('compare'), risk: () => open(s.riskFrom || 'risks') };
  function setup(under) {
    const round = { 'line-cap': 'round', 'line-join': 'round' };
    all.forEach((r, i) => { map.addSource('r' + i, { type: 'geojson', data: line(r.points) }); });
    for (const kind of ['case', 'line']) all.forEach((r, i) => map.addLayer({ id: `r${i}${kind}`, type: 'line', source: 'r' + i, layout: round, paint: kind === 'case' ? { 'line-color': '#fff', 'line-width': 8 } : { 'line-color': '#8A96A8', 'line-width': 4 } }, under));
    all.forEach((r, i) => map.on('click', `r${i}line`, () => { if (s.view === 'compare') act.route({ dataset: { v: i } }); }));
  }
  function paint(move, marks) {
    const under = map.getStyle().layers.find(l => l.type === 'symbol')?.id;
    all.forEach((r, i) => { const on = i === s.route; map.setPaintProperty(`r${i}line`, 'line-color', on ? '#132DBE' : '#8A96A8'); map.setPaintProperty(`r${i}line`, 'line-width', on ? 5.5 : 3.5); });
    map.moveLayer(`r${s.route}case`, under); map.moveLayer(`r${s.route}line`, under);
    const one = s.view === 'risk';
    all.forEach((r, i) => r.risks.forEach((c, j) => {
      const on = i === s.route; if (!on && s.view !== 'compare') return;
      const m = label('rpin' + (on ? '' : ' off') + (one && j === s.risk ? ' on' : ''), `${warn}<b>${c.reports}</b>`, c.ll, ...(!on ? ['center', [0, 0]] : i && j % 2 ? ['left', [5, 0]] : ['right', [-5, 0]]), () => { s.route = i; s.risk = j; s.riskFrom = s.view === 'compare' ? 'compare' : 'risks'; open('risk'); });
      m.getElement().title = `${KINDS[c.type].name}, ${c.name}: ${c.reports} reports`; m.getElement().setAttribute('aria-label', m.getElement().title); marks.push(m);
    }));
    if (move) fitTo(one ? [cur().risks[s.risk].ll] : s.view === 'risks' ? cur().points : all.flatMap(r => r.points), one ? 8 : 10);
  }
  return { views, act, back, setup, paint, layers: all.flatMap((r, i) => [`r${i}case`, `r${i}line`]) };
}
