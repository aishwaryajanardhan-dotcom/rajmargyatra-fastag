# Redesigning Rajmargyatra's FASTag experience

This is a student project, not an official NHAI app. It covers how I made a working prototype of three features: where the balance ends, where the money went, and which routes have payment problems.

- **Prototype:** https://aishwaryajanardhan-dotcom.github.io/rajmargyatra-fastag/
- **Research and process:** https://github.com/mapschool/course/issues/112

I did the research and made the design decisions. I built the prototype with Claude Code, an AI coding tool: it suggested the technical options, wrote the code and ran the checks described below, based on my direction and feedback.

## 1. The context

**The problem.** Rajmargyatra tells drivers what a trip will cost in tolls. It does not tell them whether their FASTag balance will cover it, or where it will run out. Drivers may only find out at the toll plaza, where a weak signal and the queue behind them make recharging hardest.

**Who it is for**

- **Primary:** private car drivers without a pass. Every toll comes out of their balance.
- **Secondary:** Annual Pass holders. The app shows them the trips left on the pass, but not their FASTag balance.

**The gap.** In my competitive analysis, map apps knew the toll cost but not the balance, and payment apps knew the balance but not the route. I found no app that says it puts the two together on a map.

**My design question:** how might a map show where the money runs out before the driver gets there?

**The example.** I used a car trip from Bengaluru to Pune with a sample balance of ₹640. The 16 tolls add up to ₹1,145, so the balance ends partway.

## 2. The requirements

**The whole prototype**

- Show the answer on a map first, with the details in a panel below it.
- Keep Rajmargyatra's branding, so it feels like part of the same app.
- Use one example trip, Bengaluru to Pune by car, that can also be turned round.
- Work with and without the Annual Pass.
- Let people move between the three features from a panel on the left. On a phone, it opens from a menu button.
- Use dummy data only, and say so on the screen. No real money or account is involved.
- Use an open source map library, and run on GitHub Pages without a server.

**Feature 1: Where the balance ends**

- Let the driver set a FASTag balance and swap From and To.
- Mark the exact toll where the balance ends, and say how much is short.
- Suggest recharge safe zones before that toll: stops with a steady 4G or 5G signal.
- Let the driver recharge now or plan a stop, then update the map.
- List every toll in travel order, with the balance left after each one.

**Feature 2: FASTag spending map**

- Group payments on the map by location and by type: tolls, airport, malls, metro and car parks.
- List every payment with its place, time and amount.
- Let the driver filter by type.

**Feature 3: Routes with payment risk**

- Compare two routes by toll cost and by reported payment problems.
- Mark a place only after 5 or more reports in 30 days.
- Show the number of reports, and what the driver can do about each problem.

## 3. What the prototype does

A panel on the left lists the three features. On a phone, it opens from the menu button.

### Feature 1: Where the balance ends

1. The driver sets a balance and switches the Annual Pass on or off. They can also swap From and To.
2. The map shows the covered part of the road in green and the rest as a dashed red line. A marker shows the toll where the balance ends.
3. The app suggests a **recharge safe zone** before that toll: a stop with a reliable signal.
4. The driver recharges now or plans a stop, and the map updates.
5. A toll-by-toll list shows the balance left after each payment.

| Same ₹640 balance | Result |
| --- | --- |
| **Without the pass** | Ends at Hirebagewadi, near Belagavi. ₹505 short |
| **With the pass, 9 trips left** | The pass covers the first 9 tolls. Reaches Pune with ₹75 left |

### Feature 2: FASTag spending map

- **Gap:** payments are reported by SMS. If the SMS does not arrive, the driver does not know when or where the money was taken. FASTag is also used for parking at airports, malls, metro stations and car parks.
- **Map:** circles group the payments by location. The ring shows the split by type, and the number shows the total. Tapping a circle zooms in to that area.
- **History:** every payment is listed by day, so the driver does not have to rely on SMS.

### Feature 3: Routes with payment risk

- **Gap:** the current route comparison is based on toll cost. It does not show where drivers have had trouble paying.
- **Map:** two real roads from Bengaluru to Pune are compared by toll cost and by reported problems, such as double charges, lane failures and weak signal.
- **Rule:** a place is marked only after 5 or more reports in 30 days, so one complaint does not make it look risky.
- **Trade-off shown:** in the sample data, the cheaper route has more payment risks. The driver decides which matters more.

The features link to each other. For example, a double-charge risk leads to the history, and a weak-signal risk leads back to the balance check.

## 4. The visual style

I kept what makes Rajmargyatra recognisable: deep blue, white cards over a map and a green recharge button. The map stays pale so that the route and the answer stand out.

**Colours**

| Use | Colour | Contrast |
| --- | --- | --- |
| **Headings, outlines** | Rajmargyatra blue `#034DA2` | 8.1 to 1 on white |
| **Main buttons, planned route, selected items** | Action blue `#132DBE` | 9.8 to 1 with white text |
| **Recharge buttons, tolls the balance covers** | Green `#237D3B` | 5.2 to 1 with white text |
| **Where the balance ends, amount short** | Red `#C81E1E` | 5.7 to 1 on white |
| **Payment risk** | Brown text `#7A4300` on cream `#FFF8EC` | 7.6 to 1 |
| **Main text** | Dark navy `#14213A` | 16.1 to 1 on white |
| **Supporting text** | Grey blue `#53627C` | 6.2 to 1 on white |
| **From and To box** | Very light blue `#EDF3FD`, dark blue outline | 7.3 to 1 for place names |

All of these text colours pass the WCAG AA minimum of 4.5 to 1.

**Spending types:** tolls `#2A4FD6`, airport `#EB6834`, malls `#1BAF7A`, metro `#EDA100`, car parks `#E87BA4`. Each colour also has a name and an amount beside it, so nobody has to rely on colour alone.

**Type:** DM Sans, close to the font in Rajmargyatra's screenshots. Headings are 22 px bold, body text is 15 px and supporting text is mostly 13 px.

**Shapes and layout**

- White cards have 16 px corners and a soft shadow. Main buttons have 10 px corners and are 52 px tall.
- The panel at the bottom has 22 px top corners and covers no more than two thirds of the screen.
- **From and To:** one outlined box, with a ring for the start, a square for the destination and a round swap button on the dividing line.
- **On a computer:** the blue feature panel takes 30% of the width, and the phone sits in the other 70%.

**On the map**

- **Covered road:** solid green line.
- **Uncovered road:** dashed red line, so the difference does not depend on colour alone.
- **Balance ends:** red point with a label naming the toll.
- **Recharge safe zone:** green circle with signal bars.
- **Spending:** rings split by type, with the total in the middle.
- **Payment risk:** warning sign with the number of reports.

## 5. The tech stack, and why

I had three needs: an open source map library, dummy data, and free hosting on GitHub Pages.

| Part | What I used | Why |
| --- | --- | --- |
| **Screens** | HTML, CSS and JavaScript | GitHub Pages can run them as they are. There is no build step |
| **Map library** | [MapLibre GL JS](https://maplibre.org/) | It is open source, lets me colour parts of the route, and has built-in clustering, which Feature 2 uses |
| **Map background** | [OpenFreeMap](https://openfreemap.org/), from OpenStreetMap data | It is free and needs no account or key |
| **Road line** | [OSRM](https://project-osrm.org/), saved as a file | The prototype does not depend on a live route service |
| **Trip data** | JSON files | I can change a toll or a stop without touching the code |
| **Hosting** | GitHub Pages | It is free for a public repository and gives me a link to share |

**Why not Leaflet?** It is a simpler open source library, but MapLibre suits the coloured route and the clusters better.

**Why no server or database?** The balance and payments are dummy data, so nothing needs to be stored or kept secret.

## 6. The steps I followed

1. **Researched** the current app, its user flow and similar apps, and listed the gaps.
2. **Chose three features** and started with Feature 1, because it answers the main problem directly.
3. **Agreed the plan** before building: the route, the tools, and starting without the pass.
4. **Studied Rajmargyatra's look** from its Play Store screenshots. I kept the deep blue, the white cards over a map and the green recharge button, with a similar font.
5. **Collected the data:** the road, the toll names and prices, and the toll positions.
6. **Wrote the sums** separately from the screens, so they could be checked on their own.
7. **Built the screens**, then tested and fixed them.
8. **Published** Feature 1 and tested the live link.
9. **Added Features 2 and 3** and the left panel, then tested all three together.

## 7. How I decided what to do, and checked it

**Decisions came from the research.** The gap led to the main screen: one map that joins the balance and the tolls. Recharge stops need a reliable signal because weak signal at the plaza was one of the problems I had listed. The full history comes from the gap behind Feature 2: drivers should not have to rely on SMS to know what was paid.

**Checks on the prototype**

| What was checked | How | Result |
| --- | --- | --- |
| **The sums in Feature 1** | 602 combinations: balances from ₹0 to ₹1,500, with and without the pass | No wrong answers. The suggested recharge was always exactly enough |
| **The total** | Compared with my earlier research | Both ₹1,145 |
| **The screens** | An automated click-through of the main screens at phone and desktop sizes | No errors, and nothing wider than the screen |
| **The live link** | The same click-through after publishing Feature 1 | No errors |
| **The chart colours** | A colour-blindness check on the five spending colours | Passed. Each colour also has a name and an amount beside it |

**Problems this caught**

- **Wrong road:** the first route went through Vijayapura instead of following NH 48, so its tolls did not match my list. I corrected the route.
- **Hidden answer:** on the first layout, the panel was so tall that the map could not show where the balance ends. I shortened the panel and let the map zoom out.
- **Overlapping markers:** the risk markers covered each other, so I placed them beside the road and made the other route's markers smaller.

## 8. What is real and what is dummy data

| Data | Source |
| --- | --- |
| **Return trip** | Assumed to have the same tolls, prices and stops as the way there. Not checked |
| **Road** | OSRM, from OpenStreetMap |
| **Toll names and car prices** | Rajmargyatra's web route planner, 23 December 2026 |
| **Toll positions** | OpenStreetMap. Three are approximate: Thayanathuragam, Rajatadripura and Narendra |
| **Second route's toll positions** | OpenStreetMap. Some tolls may be missing |
| **Second route's toll prices after Hiriyur** | Made up for the demo |
| **Balance, pass trips, recharge stops, signal strength** | Made up for the demo |
| **Payments** | Made up, except the toll prices |
| **Complaints** | Made up. They are named by nearby town, not by toll plaza, so they do not accuse a real plaza |

## 9. What is not done yet

- I have not tested it with drivers or on a real phone.
- OpenStreetMap shows a Hebbalu toll gate near Davanagere that is not in my list. I still need to check it, and it could change the total.
- A real version would need the live balance from the bank that issued the FASTag, the payment history from the same bank, real signal data for the recharge stops, and real complaint records.
