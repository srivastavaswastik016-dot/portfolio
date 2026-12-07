// Mileage maths.
//
// Measuring: the "full tank to full tank" method. Fill the tank to full, note
// the odometer. Next time you fill to full, the litres you put in are exactly
// what the bike burned over the kilometres since the last full fill.
// Partial top-ups in between are added to the next full fill.
//
// Correcting for where you rode: a bike burns less fuel per km on the highway
// (steady speed, top gear) than in the city (stop-go, idling, low gears).
// The reference figure assumes 70% highway / 30% city. Using the GPS split of
// highway vs city kilometres, we convert the measured figure to what the bike
// would have given on the 70/30 reference mix, so you compare like with like.

export const REFERENCE_HIGHWAY_SHARE = 0.7;
// City riding typically gives ~80% of the highway figure on small bikes.
export const CITY_TO_HIGHWAY_RATIO = 0.8;
// Below this share of the distance tracked by GPS we do not trust the split.
export const MIN_GPS_COVERAGE = 0.3;

const round1 = (n) => Math.round(n * 10) / 10;

// Highway and city mileage implied by a reference (70/30) baseline.
// Fuel adds per km, so the mix is a harmonic mean:
//   1/B = 0.7/H + 0.3/C, with C = k*H.
export function splitBaseline(baseline, k = CITY_TO_HIGHWAY_RATIO) {
  const H = baseline * (REFERENCE_HIGHWAY_SHARE + (1 - REFERENCE_HIGHWAY_SHARE) / k);
  return { highway: H, city: H * k };
}

// Expected mileage of a good-condition bike for a given highway share (0..1).
export function expectedForMix(baseline, highwayShare) {
  const { highway, city } = splitBaseline(baseline);
  const h = Math.min(1, Math.max(0, highwayShare));
  return 1 / (h / highway + (1 - h) / city);
}

// Convert a measured figure, ridden at highwayShare, to the 70/30 reference.
export function normalizeToReference(measured, baseline, highwayShare) {
  return measured * (baseline / expectedForMix(baseline, highwayShare));
}

// Work out the highway share for a fill-up interval from its GPS data.
export function mixForInterval(distanceKm, highwayKm = 0, cityKm = 0) {
  const tracked = (highwayKm || 0) + (cityKm || 0);
  const coverage = distanceKm > 0 ? Math.min(1, tracked / distanceKm) : 0;
  if (tracked <= 0 || coverage < MIN_GPS_COVERAGE) {
    return { highwayShare: REFERENCE_HIGHWAY_SHARE, coverage, fromGps: false };
  }
  return { highwayShare: highwayKm / tracked, coverage, fromGps: true };
}

// Validate a new fill-up against the existing log. Returns an error string or null.
export function validateFillUp(fillUps, { odometer, litres }) {
  const odo = Number(odometer);
  const l = Number(litres);
  if (!Number.isFinite(odo) || odo <= 0) return 'Enter the odometer reading in km.';
  if (!Number.isFinite(l) || l <= 0) return 'Enter the litres of petrol you filled.';
  if (l > 40) return 'That is more than any bike tank holds. Check the litres.';
  const last = fillUps.length ? fillUps[fillUps.length - 1] : null;
  if (last && odo <= last.odometer) {
    return `Odometer must be more than your last fill-up (${last.odometer} km).`;
  }
  return null;
}

// Compute mileage for every full-tank interval in the log.
// fillUps: [{ id, date, odometer, litres, fullTank, highwayKm, cityKm, price }]
// sorted by odometer ascending. GPS km recorded on a fill-up are the km tracked
// since the previous fill-up.
export function computeIntervals(fillUps, baseline) {
  const sorted = [...fillUps].sort((a, b) => a.odometer - b.odometer);
  const results = [];
  let anchor = null; // last full-tank fill
  let litres = 0;
  let hw = 0;
  let city = 0;
  let cost = 0;

  for (const f of sorted) {
    if (anchor) {
      litres += Number(f.litres) || 0;
      hw += Number(f.highwayKm) || 0;
      city += Number(f.cityKm) || 0;
      cost += (Number(f.litres) || 0) * (Number(f.price) || 0);
    }
    if (f.fullTank === false) continue;
    if (anchor && litres > 0) {
      const distance = f.odometer - anchor.odometer;
      const measured = distance / litres;
      const mix = mixForInterval(distance, hw, city);
      const real = baseline ? normalizeToReference(measured, baseline, mix.highwayShare) : measured;
      const expected = baseline ? expectedForMix(baseline, mix.highwayShare) : null;
      results.push({
        fillUpId: f.id,
        date: f.date,
        fromOdometer: anchor.odometer,
        toOdometer: f.odometer,
        distance,
        litres: round1(litres * 100) / 100,
        measured: round1(measured),
        real: round1(real),
        expected: expected ? round1(expected) : null,
        highwayShare: mix.highwayShare,
        gpsCoverage: mix.coverage,
        fromGps: mix.fromGps,
        costPerKm: cost > 0 ? cost / distance : null,
        suspicious: measured < 5 || measured > 120,
      });
    }
    anchor = f;
    litres = 0;
    hw = 0;
    city = 0;
    cost = 0;
  }
  return results;
}

// Distance-weighted average of the recent intervals' reference-corrected mileage.
export function averageReal(intervals, lastN = 3) {
  const valid = intervals.filter((i) => !i.suspicious).slice(-lastN);
  if (!valid.length) return null;
  const km = valid.reduce((s, i) => s + i.distance, 0);
  const refLitres = valid.reduce((s, i) => s + i.distance / i.real, 0);
  return round1(km / refLitres);
}

// How the bike compares to a good-condition bike of the same model.
export function rateMileage(real, baseline) {
  if (!real || !baseline) return null;
  const ratio = real / baseline;
  let label;
  let tone;
  if (ratio >= 0.95) [label, tone] = ['Excellent', 'good'];
  else if (ratio >= 0.85) [label, tone] = ['Good', 'good'];
  else if (ratio >= 0.75) [label, tone] = ['Needs attention', 'warn'];
  else [label, tone] = ['Poor', 'bad'];
  return {
    ratio,
    percent: Math.round(ratio * 100),
    gapKmpl: round1(baseline - real),
    label,
    tone,
  };
}
