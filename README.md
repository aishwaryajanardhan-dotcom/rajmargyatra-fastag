# Rajmargyatra FASTag redesign

A student redesign concept. It is **not an official NHAI app**, and no real money or account is involved.

**The question it answers:** will my FASTag balance cover the tolls on this trip, and if not, where does it run out?

The example trip is Bengaluru to Pune by car. Feature 1, the route planner, shows the toll where the balance ends and suggests recharge safe zones before it. It works with and without the Annual Pass.

## What is real and what is made up

| Data | Source |
| --- | --- |
| Road line | OSRM, from OpenStreetMap data |
| Toll names and car prices | Rajmargyatra web route planner, 23 December 2026 |
| Toll positions | OpenStreetMap toll booths. Three are approximate: Thayanathuragam, Rajatadripura and Narendra |
| Balance, pass trips, recharge stops, signal strength | **Made up for the demo** |

## Files

- `data/`: the trip, tolls and recharge stops. Edit these to change the demo.
- `trip.js`: the sums.
- `app.js`: the screens and the map. The sample balance is at the top.
- `vendor/`: MapLibre GL JS, an open source map library (BSD licence).

To run it on a computer, serve the folder with any local web server. Opening `index.html` directly will not work.

Map data © OpenStreetMap contributors (ODbL). Map tiles by OpenFreeMap, © OpenMapTiles. The Rajmargyatra name and icon belong to their owners.
