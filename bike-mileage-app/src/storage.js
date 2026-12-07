import AsyncStorage from '@react-native-async-storage/async-storage';
import { emptyTracker } from './logic/ride';

const KEYS = {
  profile: 'mm.profile',
  fillUps: 'mm.fillUps',
  health: 'mm.health',
  tracker: 'mm.tracker',
};

async function read(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

const write = (key, value) => AsyncStorage.setItem(key, JSON.stringify(value));

export const loadProfile = () => read(KEYS.profile, null);
export const saveProfile = (p) => write(KEYS.profile, p);
export const loadFillUps = () => read(KEYS.fillUps, []);
export const saveFillUps = (f) => write(KEYS.fillUps, f);
export const loadHealth = () => read(KEYS.health, {});
export const saveHealth = (h) => write(KEYS.health, h);
export const loadTracker = () => read(KEYS.tracker, emptyTracker());
export const saveTracker = (t) => write(KEYS.tracker, t);

export async function resetAll() {
  await AsyncStorage.multiRemove(Object.values(KEYS));
}
