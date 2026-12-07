import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  splitBaseline, expectedForMix, normalizeToReference, computeIntervals,
  averageReal, rateMileage, validateFillUp, mixForInterval,
} from '../src/logic/mileage.js';
import { addLocation, emptyTracker, summarize, haversineMeters, habitIssuesFromGps } from '../src/logic/ride.js';
import { scoreHealth, QUESTIONS, ISSUES } from '../src/logic/health.js';
import { baselineFor, estimateBaselineFromCc } from '../src/data/bikes.js';

const close = (a, b, eps = 0.05) => assert.ok(Math.abs(a - b) < eps, `${a} !~ ${b}`);

test('reference mix reproduces the baseline', () => {
  close(expectedForMix(50, 0.7), 50, 1e-9);
  const { highway, city } = splitBaseline(50);
  assert.ok(highway > 50 && city < 50);
  close(city / highway, 0.8, 1e-9);
  close(expectedForMix(50, 1), highway, 1e-9);
  close(expectedForMix(50, 0), city, 1e-9);
});

test('city-heavy riding is corrected upward, highway-heavy downward', () => {
  // A healthy bike ridden only in the city measures the city figure:
  const { city, highway } = splitBaseline(50);
  close(normalizeToReference(city, 50, 0), 50, 1e-9);
  close(normalizeToReference(highway, 50, 1), 50, 1e-9);
});

test('full-tank intervals, partial top-ups and GPS mix', () => {
  const fills = [
    { id: 'a', odometer: 1000, litres: 8, fullTank: true },
    { id: 'b', odometer: 1150, litres: 1, fullTank: false, highwayKm: 50, cityKm: 50 },
    { id: 'c', odometer: 1300, litres: 5, fullTank: true, highwayKm: 50, cityKm: 50 },
  ];
  const [iv] = computeIntervals(fills, 50);
  assert.equal(iv.distance, 300);
  assert.equal(iv.litres, 6);
  assert.equal(iv.measured, 50);
  assert.ok(iv.fromGps);
  close(iv.highwayShare, 0.5, 1e-9);
  // 50% highway is worse than reference, so the bike is better than it looks.
  assert.ok(iv.real > 50);
  assert.ok(iv.expected < 50);
});

test('low GPS coverage falls back to the reference mix', () => {
  const m = mixForInterval(300, 10, 5);
  assert.equal(m.fromGps, false);
  assert.equal(m.highwayShare, 0.7);
});

test('average and rating', () => {
  const ivs = [
    { distance: 300, real: 40 }, { distance: 300, real: 50 },
  ];
  close(averageReal(ivs), 44.4, 0.06);
  assert.equal(rateMileage(48, 50).label, 'Excellent');
  assert.equal(rateMileage(35, 50).tone, 'bad');
});

test('validation', () => {
  const log = [{ odometer: 1000, litres: 5 }];
  assert.match(validateFillUp(log, { odometer: 900, litres: 5 }), /more than/);
  assert.match(validateFillUp(log, { odometer: 1100, litres: 0 }), /litres/);
  assert.equal(validateFillUp(log, { odometer: 1100, litres: 4.5 }), null);
});

test('GPS tracking splits highway and city', () => {
  let s = { ...emptyTracker(), active: true };
  let t = 0;
  let lat = 28.6;
  const step = (kmh, secs) => {
    for (let i = 0; i < secs; i++) {
      t += 1000;
      lat += (kmh / 3.6) / 111195; // metres per degree latitude
      s = addLocation(s, { timestamp: t, coords: { latitude: lat, longitude: 77.2, accuracy: 5, speed: kmh / 3.6 } });
    }
  };
  step(0, 1);
  step(70, 600); // ~11.7 km highway
  step(25, 600); // ~4.2 km city
  const sum = summarize(s);
  close(s.highwayKm, 11.4, 0.5);
  close(s.cityKm, 4.4, 0.6);
  assert.ok(sum.highwayShare > 0.65 && sum.highwayShare < 0.8);
  close(haversineMeters({ lat: 0, lon: 0 }, { lat: 1, lon: 0 }), 111195, 10);
});

test('GPS jumps and poor fixes are ignored', () => {
  let s = emptyTracker();
  s = addLocation(s, { timestamp: 0, coords: { latitude: 10, longitude: 10, accuracy: 5, speed: 0 } });
  const jumped = addLocation(s, { timestamp: 1000, coords: { latitude: 10.1, longitude: 10, accuracy: 5 } });
  assert.equal(jumped.highwayKm + jumped.cityKm, 0);
  const poor = addLocation(s, { timestamp: 1000, coords: { latitude: 10.0001, longitude: 10, accuracy: 300 } });
  assert.equal(poor, s);
});

test('habit detection', () => {
  assert.deepEqual(habitIssuesFromGps({ totalKm: 5 }), []);
  const ids = habitIssuesFromGps({ totalKm: 50, idleShare: 0.3, hardAccelsPer10Km: 4, highSpeedShare: 0.3, highwayShare: 0.2 });
  assert.deepEqual(ids, ['gps_idling', 'gps_hard_accel', 'gps_high_speed', 'gps_city_heavy']);
});

test('health score: perfect bike vs neglected bike', () => {
  const perfect = Object.fromEntries(QUESTIONS.map((q) => [q.id, 0]));
  const p = scoreHealth(perfect, rateMileage(50, 50));
  assert.equal(p.score, 100);
  assert.equal(p.issues.length, 0);

  const worst = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.options.length - 1]));
  const w = scoreHealth(worst, rateMileage(30, 50), ['gps_idling']);
  assert.ok(w.score < 30, `score ${w.score}`);
  assert.equal(w.tone, 'bad');
  assert.ok(w.issues.some((i) => i.id === 'low_mileage'));
  assert.equal(w.issues[0].severity, 3);
  assert.ok(w.parts.length > 5);
  assert.ok(w.potentialGainPct > 0);
});

test('every issue referenced by a question exists', () => {
  for (const q of QUESTIONS) for (const o of q.options) for (const i of o.issues || []) {
    assert.ok(ISSUES[i], `missing issue ${i}`);
  }
});

test('baseline lookup', () => {
  assert.equal(baselineFor({ bikeId: 'classic_350' }), 35);
  assert.equal(baselineFor({ bikeId: 'custom', cc: 150 }), 45);
  assert.equal(baselineFor({ bikeId: 'custom', cc: 150, customKmpl: '52' }), 52);
  assert.equal(estimateBaselineFromCc(0), null);
});

test('potential gain is capped by the gap to a healthy bike', () => {
  const worst = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.options.length - 1]));
  assert.ok(scoreHealth(worst).potentialGainPct <= 35);
  // Bike at 89% of baseline: gap ≈ 12%, so at most ~17%.
  assert.ok(scoreHealth(worst, rateMileage(40, 45)).potentialGainPct <= 18);
});
