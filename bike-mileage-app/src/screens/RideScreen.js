import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { HIGHWAY_SPEED_KMH } from '../logic/ride';
import { startTracking, stopTracking } from '../tracking';
import { useStore } from '../store';
import { Body, Button, Card, Label, MixBar, Stat, Title, colors, styles } from '../components/ui';

const pct = (x) => `${Math.round((x || 0) * 100)}%`;

function duration(ms) {
  const m = Math.floor(ms / 60000);
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
}

export default function RideScreen() {
  const { tracker, refreshTracker, trackingMode, setTrackingMode, sinceFill, gpsStats } = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const toggle = async () => {
    setBusy(true);
    setError(null);
    try {
      if (tracker.active) {
        await stopTracking();
        setTrackingMode(null);
      } else {
        const res = await startTracking();
        if (!res.ok) setError(res.error);
        else setTrackingMode(res.mode);
      }
    } catch (e) {
      setError(String(e?.message || e));
    }
    await refreshTracker();
    setBusy(false);
  };

  const tripHw = tracker.active ? tracker.highwayKm - (tracker.tripStartHighwayKm || 0) : 0;
  const tripCity = tracker.active ? tracker.cityKm - (tracker.tripStartCityKm || 0) : 0;
  const speed = tracker.active ? Math.round(tracker.currentSpeed || 0) : 0;
  const onHighway = (tracker.emaSpeed || 0) >= HIGHWAY_SPEED_KMH;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Card style={{ alignItems: 'center' }}>
        <Label>{tracker.active ? 'TRACKING YOUR RIDE' : 'RIDE TRACKER'}</Label>
        <Text style={{ color: colors.text, fontSize: 64, fontWeight: '800' }}>{speed}</Text>
        <Text style={{ color: colors.muted, marginBottom: 6 }}>km/h</Text>
        {tracker.active ? (
          <Text style={{ color: onHighway ? colors.highway : colors.city, fontWeight: '700', marginBottom: 12 }}>
            {onHighway ? 'Highway riding' : 'City riding'}
            {tracker.startedAt ? ` · ${duration(Date.now() - tracker.startedAt)}` : ''}
          </Text>
        ) : (
          <Body style={{ color: colors.muted, textAlign: 'center', marginBottom: 12 }}>
            Start before you ride. GPS measures how much of your riding is highway vs city so your mileage can be
            corrected.
          </Body>
        )}
        <Button
          title={busy ? 'Please wait…' : tracker.active ? 'Stop ride' : 'Start ride'}
          variant={tracker.active ? 'danger' : 'primary'}
          onPress={toggle}
          disabled={busy}
          style={{ alignSelf: 'stretch' }}
        />
        {error ? <Text style={{ color: colors.bad, marginTop: 10 }}>{error}</Text> : null}
        {tracker.active && trackingMode === 'foreground' ? (
          <Text style={[styles.hint, { textAlign: 'center' }]}>
            Keep the app open – the screen stays on while tracking. Allow location "Always" to track with the screen
            off.
          </Text>
        ) : null}
        {tracker.active && trackingMode === 'background' ? (
          <Text style={[styles.hint, { textAlign: 'center' }]}>Tracking continues with the screen off.</Text>
        ) : null}
      </Card>

      {tracker.active ? (
        <Card>
          <Label>THIS RIDE</Label>
          <MixBar highwayKm={tripHw} cityKm={tripCity} showTarget={false} />
        </Card>
      ) : null}

      <Card>
        <Label>SINCE LAST FILL-UP</Label>
        <MixBar highwayKm={sinceFill.highwayKm} cityKm={sinceFill.cityKm} />
      </Card>

      <Card>
        <Title>Your riding habits</Title>
        {gpsStats.totalKm < 1 ? (
          <Body style={{ color: colors.muted }}>Track a few rides to see your habits.</Body>
        ) : (
          <>
            <View style={[styles.row, { marginBottom: 12 }]}>
              <Stat label="Tracked" value={gpsStats.totalKm.toFixed(0)} unit="km" />
              <Stat label="Highway" value={pct(gpsStats.highwayShare)} color={colors.highway} />
              <Stat label="Top speed" value={Math.round(tracker.maxSpeed)} unit="km/h" />
            </View>
            <View style={styles.row}>
              <Stat
                label="Idling"
                value={pct(gpsStats.idleShare)}
                color={gpsStats.idleShare > 0.2 ? colors.warn : undefined}
              />
              <Stat
                label="Above 80"
                value={pct(gpsStats.highSpeedShare)}
                color={gpsStats.highSpeedShare > 0.25 ? colors.warn : undefined}
              />
              <Stat
                label="Hard starts"
                value={gpsStats.hardAccelsPer10Km.toFixed(1)}
                unit="/10km"
                color={gpsStats.hardAccelsPer10Km > 3 ? colors.warn : undefined}
              />
            </View>
          </>
        )}
        <Text style={styles.hint}>
          Highway = steady speed of {HIGHWAY_SPEED_KMH} km/h or more. Below that, with stops and signals, counts as
          city.
        </Text>
      </Card>
    </ScrollView>
  );
}
