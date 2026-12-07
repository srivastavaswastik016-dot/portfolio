// Turns a stream of GPS points into highway vs city kilometres, plus riding
// habits that affect mileage (idling, hard acceleration, high speed).

// Sustained speed at or above this is counted as highway riding.
export const HIGHWAY_SPEED_KMH = 45;
const MAX_ACCURACY_M = 50; // ignore poor fixes
const MIN_STEP_M = 5; // ignore GPS jitter while standing still
const MAX_PLAUSIBLE_KMH = 200;
const IDLE_SPEED_KMH = 3;
const HARD_ACCEL_KMH_PER_S = 7; // ~0–60 in under 9 s
const HIGH_SPEED_KMH = 80;
const EMA_ALPHA = 0.3;

export function emptyTracker() {
  return {
    active: false,
    startedAt: null,
    last: null, // { lat, lon, t, speed }
    emaSpeed: 0,
    highwayKm: 0,
    cityKm: 0,
    idleSec: 0,
    movingSec: 0,
    highSpeedSec: 0,
    hardAccels: 0,
    maxSpeed: 0,
    currentSpeed: 0,
    points: 0,
  };
}

const toRad = (d) => (d * Math.PI) / 180;

export function haversineMeters(a, b) {
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Feed one expo-location LocationObject; returns the new tracker state.
export function addLocation(state, loc) {
  const c = loc.coords || {};
  if (c.accuracy != null && c.accuracy > MAX_ACCURACY_M) return state;
  const point = { lat: c.latitude, lon: c.longitude, t: loc.timestamp };
  const s = { ...state, points: state.points + 1 };

  if (!state.last) {
    s.last = { ...point, speed: 0 };
    return s;
  }

  const dt = (point.t - state.last.t) / 1000;
  if (dt <= 0) return state;
  const dist = haversineMeters(state.last, point);

  let speedKmh = c.speed != null && c.speed >= 0 ? c.speed * 3.6 : (dist / dt) * 3.6;
  const derivedKmh = (dist / dt) * 3.6;
  if (derivedKmh > MAX_PLAUSIBLE_KMH) return state; // GPS jump
  if (speedKmh > MAX_PLAUSIBLE_KMH) speedKmh = derivedKmh;

  s.emaSpeed = state.emaSpeed + EMA_ALPHA * (speedKmh - state.emaSpeed);
  s.currentSpeed = speedKmh;
  s.maxSpeed = Math.max(state.maxSpeed, speedKmh);

  // Long gaps (tunnel, app paused) – count the distance but not habits.
  const gap = dt > 60;

  if (speedKmh < IDLE_SPEED_KMH && dist < MIN_STEP_M * 4) {
    if (!gap) s.idleSec = state.idleSec + dt;
    s.last = { ...state.last, t: point.t, speed: speedKmh };
    return s;
  }
  if (dist < MIN_STEP_M) {
    s.last = { ...state.last, t: point.t, speed: speedKmh };
    return s;
  }

  const km = dist / 1000;
  const classifySpeed = gap ? derivedKmh : s.emaSpeed;
  if (classifySpeed >= HIGHWAY_SPEED_KMH) s.highwayKm = state.highwayKm + km;
  else s.cityKm = state.cityKm + km;

  if (!gap) {
    s.movingSec = state.movingSec + dt;
    if (speedKmh >= HIGH_SPEED_KMH) s.highSpeedSec = state.highSpeedSec + dt;
    if (dt <= 3 && (speedKmh - (state.last.speed || 0)) / dt >= HARD_ACCEL_KMH_PER_S) {
      s.hardAccels = state.hardAccels + 1;
    }
  }
  s.last = { ...point, speed: speedKmh };
  return s;
}

export function summarize(state) {
  const total = state.highwayKm + state.cityKm;
  const runningSec = state.movingSec + state.idleSec;
  return {
    totalKm: total,
    highwayShare: total > 0 ? state.highwayKm / total : 0,
    idleShare: runningSec > 0 ? state.idleSec / runningSec : 0,
    highSpeedShare: state.movingSec > 0 ? state.highSpeedSec / state.movingSec : 0,
    hardAccelsPer10Km: total > 0 ? (state.hardAccels / total) * 10 : 0,
  };
}

// Riding-habit issue ids detected from GPS (used by the health report).
export function habitIssuesFromGps(stats) {
  if (!stats || stats.totalKm < 10) return [];
  const issues = [];
  if (stats.idleShare > 0.2) issues.push('gps_idling');
  if (stats.hardAccelsPer10Km > 3) issues.push('gps_hard_accel');
  if (stats.highSpeedShare > 0.25) issues.push('gps_high_speed');
  if (stats.highwayShare < 0.4) issues.push('gps_city_heavy');
  return issues;
}
