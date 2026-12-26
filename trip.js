// The sums. Nothing here touches the screen, so it is easy to check on its own.
export const rs = v => '₹' + Math.round(v).toLocaleString('en-IN');

// Drive the route one toll at a time and take the money out in order.
// bal: rupees in the FASTag. trips: Annual Pass trips left (0 = no pass).
// topUp: { km, amt } money added at a recharge stop on the way.
export function drive(tolls, { bal, trips = 0, topUp = null }) {
  let left = bal, pass = trips, added = false, end = null;
  const rows = tolls.map(t => {
    if (topUp && !added && t.km > topUp.km && !end) { left += topUp.amt; added = true; }
    if (end) return { ...t, st: 'no' };
    if (t.by === 'NHAI' && pass > 0) return { ...t, st: 'pass', pass: --pass, left };
    if (left < t.price) { end = { ...t, had: left, miss: t.price - left }; return { ...t, st: 'end', left }; }
    left -= t.price;
    return { ...t, st: 'ok', left };
  });
  // What the balance has to pay for the whole trip, after the pass trips are used
  let p = trips;
  const need = tolls.reduce((q, t) => t.by === 'NHAI' && p > 0 ? (p--, q) : q + t.price, 0);
  const passSaves = tolls.reduce((q, t) => q + t.price, 0) - need;
  return { rows, end, need, passSaves, left, short: Math.max(0, need - bal - (topUp ? topUp.amt : 0)), covered: rows.filter(r => r.st === 'ok' || r.st === 'pass').length };
}

// Money left in the FASTag when the car reaches this km
export const leftAt = (d, bal, km) => d.rows.filter(r => r.km < km && r.left !== undefined).at(-1)?.left ?? bal;

// Stops before the toll where the balance ends, nearest to that toll first
export const stopsBefore = (stops, end) => end ? stops.filter(s => s.km < end.km).sort((a, b) => b.km - a.km) : [];
