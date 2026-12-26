# Rajmargyatra FASTag redesign

A student redesign concept. It is **not an official NHAI app**, and no real money or account is involved.

The example trip is Bengaluru to Pune by car. The left panel has three features:

1. **Where the balance ends:** shows the toll where the FASTag balance runs out, and recharge safe zones before it. Works with and without the Annual Pass.
2. **FASTag spending map:** groups payments by place and type, with a full history.
3. **Routes with payment risk:** compares two routes by toll cost and reported payment problems.

See [design.md](design.md) for the context, the tech stack and the process.

## What is real and what is made up

| Data | Source |
| --- | --- |
| Road line | OSRM, from OpenStreetMap data |
| Toll names and car prices | Rajmargyatra web route planner, 23 December 2026 |
| Toll positions | OpenStreetMap toll booths. Three are approximate: Thayanathuragam, Rajatadripura and Narendra |
| Balance, pass trips, recharge stops, signal strength | **Made up for the demo** |
| Payments and complaints | **Made up for the demo** |
| Toll prices after Hiriyur on the Vijayapura route | **Made up for the demo** |

## Files

- `data/`: the trips, tolls, recharge stops, payments and complaints. Edit these to change the demo.
- `trip.js`: the sums.
- `spending.js` and `risk.js`: Features 2 and 3.
- `app.js`: Feature 1, the left panel and the map. The sample balance is at the top.
- `vendor/`: MapLibre GL JS, an open source map library (BSD licence).

To run it on a computer, serve the folder with any local web server. Opening `index.html` directly will not work.

Map data © OpenStreetMap contributors (ODbL). Map tiles by OpenFreeMap, © OpenMapTiles. The Rajmargyatra name and icon belong to their owners.
