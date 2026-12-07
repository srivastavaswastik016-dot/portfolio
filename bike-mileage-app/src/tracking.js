// Live location tracking.
//
// On a phone build, tracking runs as a background location task, so it keeps
// counting with the screen off and the phone in your pocket (Android shows a
// notification while it runs). Where background location is not available
// (Expo Go on iOS, web, or permission "While using the app" only), it falls
// back to foreground tracking and keeps the screen awake.
//
// The tracker keeps all-time cumulative highway/city km. Each fill-up stores a
// snapshot of those totals, so the km between two fill-ups is just the
// difference: the UI never has to reset counters that the task is writing.

import { Platform } from 'react-native';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { addLocation } from './logic/ride';
import { loadTracker, saveTracker } from './storage';

export const TASK_NAME = 'milemate-ride-tracking';
const KEEP_AWAKE_TAG = 'milemate-ride';

let queue = Promise.resolve();
let foregroundSub = null;

// Serialise read-modify-write of the tracker state.
export function processLocations(locations) {
  queue = queue
    .then(async () => {
      let s = await loadTracker();
      if (!s.active) return;
      const sorted = [...locations].sort((a, b) => a.timestamp - b.timestamp);
      for (const loc of sorted) s = addLocation(s, loc);
      await saveTracker(s);
    })
    .catch((e) => console.warn('tracking update failed', e));
  return queue;
}

if (Platform.OS !== 'web') {
  try {
    TaskManager.defineTask(TASK_NAME, async ({ data, error }) => {
      if (error || !data?.locations) return;
      await processLocations(data.locations);
    });
  } catch (e) {
    console.warn('Background task unavailable', e);
  }
}

const LOCATION_OPTIONS = {
  accuracy: Location.Accuracy.BestForNavigation,
  timeInterval: 2000,
  distanceInterval: 10,
};

async function backgroundRunning() {
  if (Platform.OS === 'web') return false;
  try {
    return await Location.hasStartedLocationUpdatesAsync(TASK_NAME);
  } catch {
    return false;
  }
}

// expo-location's web shim does not route watch callbacks reliably, so the
// web preview talks to the browser Geolocation API directly.
function watchWeb() {
  const id = navigator.geolocation.watchPosition(
    (p) =>
      processLocations([
        {
          timestamp: p.timestamp,
          coords: {
            latitude: p.coords.latitude,
            longitude: p.coords.longitude,
            accuracy: p.coords.accuracy,
            speed: p.coords.speed,
          },
        },
      ]),
    (e) => console.warn('location error', e?.message),
    { enableHighAccuracy: true, maximumAge: 0 }
  );
  return { remove: () => navigator.geolocation.clearWatch(id) };
}

async function startForeground() {
  if (foregroundSub) return;
  foregroundSub =
    Platform.OS === 'web'
      ? watchWeb()
      : await Location.watchPositionAsync(LOCATION_OPTIONS, (loc) => processLocations([loc]));
  try {
    await activateKeepAwakeAsync(KEEP_AWAKE_TAG);
  } catch {}
}

async function tryStartBackground() {
  if (Platform.OS === 'web') return false;
  try {
    if (!(await Location.isBackgroundLocationAvailableAsync())) return false;
    const bg = await Location.requestBackgroundPermissionsAsync();
    if (bg.status !== 'granted') return false;
    await Location.startLocationUpdatesAsync(TASK_NAME, {
      ...LOCATION_OPTIONS,
      activityType: Location.ActivityType.AutomotiveNavigation,
      pausesUpdatesAutomatically: false,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: 'MileMate is tracking your ride',
        notificationBody: 'Measuring highway vs city km for accurate mileage.',
      },
    });
    return true;
  } catch (e) {
    console.warn('Background tracking unavailable, using foreground', e);
    return false;
  }
}

// Returns { ok, mode: 'background' | 'foreground', error? }
export async function startTracking() {
  const fg = await Location.requestForegroundPermissionsAsync();
  if (fg.status !== 'granted') {
    return { ok: false, error: 'Location permission is needed to measure highway vs city riding.' };
  }
  await queue;
  const s = await loadTracker();
  await saveTracker({
    ...s,
    active: true,
    startedAt: Date.now(),
    last: null,
    emaSpeed: 0,
    currentSpeed: 0,
    tripStartHighwayKm: s.highwayKm,
    tripStartCityKm: s.cityKm,
  });
  if (await tryStartBackground()) return { ok: true, mode: 'background' };
  await startForeground();
  return { ok: true, mode: 'foreground' };
}

export async function stopTracking() {
  if (await backgroundRunning()) {
    try {
      await Location.stopLocationUpdatesAsync(TASK_NAME);
    } catch {}
  }
  if (foregroundSub) {
    foregroundSub.remove();
    foregroundSub = null;
  }
  try {
    await deactivateKeepAwake(KEEP_AWAKE_TAG);
  } catch {}
  await queue;
  const s = await loadTracker();
  await saveTracker({ ...s, active: false, currentSpeed: 0, last: null });
}

// After the app restarts: if a ride was active but only foreground tracking
// was running, resume it. Returns the mode or null.
export async function resumeIfNeeded() {
  const s = await loadTracker();
  if (!s.active) return null;
  if (await backgroundRunning()) return 'background';
  const perm = await Location.getForegroundPermissionsAsync();
  if (perm.status !== 'granted') {
    await saveTracker({ ...s, active: false });
    return null;
  }
  await startForeground();
  return 'foreground';
}
