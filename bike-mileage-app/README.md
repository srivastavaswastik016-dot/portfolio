# MileMate – bike mileage & health app (Android + iOS)

A React Native (Expo) app that tells a rider their **real** mileage, compares
it to what the same bike gives in good condition, scores the bike's health and
says what to fix.

## What it does

| Tab | What happens |
| --- | --- |
| **Home** | Your bike, real mileage vs a healthy bike, riding mix, health score, personal care tips. |
| **Fuel** | Log each fill-up (odometer + litres, optional price). Mileage is calculated tank-to-tank. |
| **Ride** | Live GPS tracking. Splits every km into **highway** or **city** and records habits (idling, hard starts, time above 80 km/h). |
| **Health** | 17 questions on service, oil, engine sound, smoke, starting, fuel, tyres, chain, brakes, clutch, riding style and age → a score out of 100 and a repair report: why, parts to check/replace, risk if ignored, care tip, and a mechanic checklist. |

## How "real mileage" is calculated

1. **Measured mileage** – full-tank method. Fill to full, log the odometer.
   Next full fill: `km since last full fill ÷ litres filled now`. Partial
   top-ups in between are added to the next full fill.
2. **Riding mix** – GPS classifies riding at a steady ≥ 45 km/h as highway,
   everything slower (signals, traffic) as city. Each fill-up stores the GPS
   totals, so every tank knows its own highway/city split.
3. **Correction to the 70 % highway / 30 % city reference** – a healthy bike
   gives about 80 % of its highway figure in the city. Fuel per km adds up, so
   the expected mileage for a mix is a harmonic mean:
   `expected(h) = 1 / (h/H + (1-h)/C)`, where H and C are derived from the
   bike's reference figure B so that `expected(0.7) = B`.
   **Real mileage = measured × B ÷ expected(your mix).**
   So a bike ridden mostly in the city isn't unfairly marked down, and a bike
   ridden only on the highway isn't flattered.
   If less than 30 % of a tank's km were tracked, the 70/30 mix is assumed.
4. **Rating** – real mileage ÷ healthy-bike figure: ≥95 % Excellent, ≥85 %
   Good, ≥75 % Needs attention, below that Poor. The mileage gap also feeds
   the health score.

Reference figures for 24 common bikes are in `src/data/bikes.js`
(approximate owner-reported real-world numbers). Any other bike can be
added by engine size, type and optionally its known mileage.

## Run it

```bash
npm install
npx expo start         # scan the QR code with Expo Go (Android / iOS)
npm test               # unit tests for the mileage, GPS and health logic
```

**Background tracking** (screen off, phone in pocket) needs a development or
production build, because Expo Go on iOS can't run background location:

```bash
npx eas-cli@latest build --platform android --profile preview   # installable APK
npx eas-cli@latest build --platform ios                          # needs an Apple developer account
```

In Expo Go, or if the rider only allows location "While using the app", the
app falls back to foreground tracking and keeps the screen awake.

## Project layout

```
App.js                  tab shell
index.js                entry; registers the background location task early
src/logic/mileage.js    full-tank maths, 70/30 normalisation, rating
src/logic/ride.js       GPS → highway/city km and riding habits
src/logic/health.js     questions, issue catalogue, scoring
src/data/bikes.js       reference mileage per model / engine size
src/tracking.js         expo-location background task + foreground fallback
src/store.js            app state (AsyncStorage persistence)
src/screens/            Home, Fuel, Ride, Health, Bike setup
tests/logic.test.mjs    node:test unit tests
```

All data stays on the phone (AsyncStorage). No account or server.
