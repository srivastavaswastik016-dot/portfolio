import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as storage from './storage';
import { baselineFor } from './data/bikes';
import { computeIntervals, averageReal, rateMileage } from './logic/mileage';
import { summarize, habitIssuesFromGps, emptyTracker } from './logic/ride';
import { scoreHealth } from './logic/health';
import { resumeIfNeeded, stopTracking } from './tracking';

const StoreContext = createContext(null);

// Fill-ups store cumulative GPS totals; convert them to km since the previous fill.
function withIntervalGps(fillUps) {
  const sorted = [...fillUps].sort((a, b) => a.odometer - b.odometer);
  return sorted.map((f, i) => {
    const prev = sorted[i - 1];
    if (!prev || f.gpsHighwayTotal == null || prev.gpsHighwayTotal == null) {
      return { ...f, highwayKm: 0, cityKm: 0 };
    }
    return {
      ...f,
      highwayKm: Math.max(0, f.gpsHighwayTotal - prev.gpsHighwayTotal),
      cityKm: Math.max(0, f.gpsCityTotal - prev.gpsCityTotal),
    };
  });
}

export function StoreProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState(null);
  const [fillUps, setFillUps] = useState([]);
  const [health, setHealth] = useState({});
  const [tracker, setTracker] = useState(emptyTracker());
  const [trackingMode, setTrackingMode] = useState(null);

  useEffect(() => {
    (async () => {
      const [p, f, h, t] = await Promise.all([
        storage.loadProfile(),
        storage.loadFillUps(),
        storage.loadHealth(),
        storage.loadTracker(),
      ]);
      setProfile(p);
      setFillUps(f);
      setHealth(h);
      setTracker(t);
      setReady(true);
      try {
        setTrackingMode(await resumeIfNeeded());
      } catch {}
    })();
  }, []);

  const refreshTracker = useCallback(async () => setTracker(await storage.loadTracker()), []);

  // Poll the tracker while a ride is active (the background task writes it).
  useEffect(() => {
    if (!tracker.active) return undefined;
    const id = setInterval(refreshTracker, 2000);
    return () => clearInterval(id);
  }, [tracker.active, refreshTracker]);

  const updateProfile = useCallback(async (p) => {
    setProfile(p);
    await storage.saveProfile(p);
  }, []);

  const addFillUp = useCallback(
    async (entry) => {
      const t = await storage.loadTracker();
      const item = {
        id: String(Date.now()),
        date: new Date().toISOString(),
        ...entry,
        gpsHighwayTotal: t.highwayKm,
        gpsCityTotal: t.cityKm,
      };
      const next = [...fillUps, item].sort((a, b) => a.odometer - b.odometer);
      setFillUps(next);
      await storage.saveFillUps(next);
      return item;
    },
    [fillUps]
  );

  const deleteFillUp = useCallback(
    async (id) => {
      const next = fillUps.filter((f) => f.id !== id);
      setFillUps(next);
      await storage.saveFillUps(next);
    },
    [fillUps]
  );

  const updateHealth = useCallback(async (h) => {
    setHealth(h);
    await storage.saveHealth(h);
  }, []);

  const resetAll = useCallback(async () => {
    try {
      await stopTracking();
    } catch {}
    await storage.resetAll();
    setProfile(null);
    setFillUps([]);
    setHealth({});
    setTracker(emptyTracker());
  }, []);

  const derived = useMemo(() => {
    const baseline = baselineFor(profile);
    const intervals = computeIntervals(withIntervalGps(fillUps), baseline);
    const avgReal = averageReal(intervals);
    const rating = rateMileage(avgReal, baseline);
    const gpsStats = summarize(tracker);
    const gpsIssues = habitIssuesFromGps(gpsStats);
    const last = fillUps.length ? fillUps[fillUps.length - 1] : null;
    const sinceFill = {
      highwayKm: Math.max(0, tracker.highwayKm - (last?.gpsHighwayTotal ?? 0)),
      cityKm: Math.max(0, tracker.cityKm - (last?.gpsCityTotal ?? 0)),
    };
    const answered = Object.keys(health).length;
    const healthResult = answered ? scoreHealth(health, rating, gpsIssues) : null;
    return { baseline, intervals, avgReal, rating, gpsStats, gpsIssues, sinceFill, healthResult };
  }, [profile, fillUps, tracker, health]);

  const value = {
    ready,
    profile,
    fillUps,
    health,
    tracker,
    trackingMode,
    setTrackingMode,
    refreshTracker,
    updateProfile,
    addFillUp,
    deleteFillUp,
    updateHealth,
    resetAll,
    ...derived,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
