import { Alert, Platform, ScrollView, Text, View } from 'react-native';
import { bikeLabel } from '../data/bikes';
import { splitBaseline } from '../logic/mileage';
import { GENERAL_CARE_TIPS } from '../logic/health';
import { useStore } from '../store';
import { Bar, Body, Button, Card, Label, MixBar, ScoreRing, Stat, Title, colors, styles, toneColor } from '../components/ui';

function confirm(message, onYes) {
  if (Platform.OS === 'web') {
    // eslint-disable-next-line no-alert
    if (window.confirm(message)) onYes();
    return;
  }
  Alert.alert('Are you sure?', message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Yes', style: 'destructive', onPress: onYes },
  ]);
}

export default function HomeScreen({ go, editBike }) {
  const { profile, baseline, avgReal, rating, intervals, sinceFill, healthResult, resetAll } = useStore();
  const split = baseline ? splitBaseline(baseline) : null;
  const last = intervals[intervals.length - 1];

  const tips = healthResult?.issues.length
    ? healthResult.issues.slice(0, 3).map((i) => `${i.title}: ${i.care}`)
    : GENERAL_CARE_TIPS.slice(0, 3);

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Card>
        <Label>YOUR BIKE</Label>
        <Title style={{ fontSize: 22, marginBottom: 4 }}>{bikeLabel(profile)}</Title>
        <Body style={{ color: colors.muted }}>
          A healthy one gives about <Text style={{ color: colors.text, fontWeight: '700' }}>{baseline} km/l</Text> on
          70% highway / 30% city
          {split ? ` (≈${Math.round(split.highway)} highway, ≈${Math.round(split.city)} city).` : '.'}
        </Body>
      </Card>

      <Card>
        <Label>REAL MILEAGE (corrected to 70/30 riding)</Label>
        {avgReal ? (
          <>
            <View style={[styles.row, { marginBottom: 10 }]}>
              <Stat label="Your bike" value={avgReal} unit="km/l" color={toneColor(rating.tone)} />
              <Stat label="Healthy bike" value={baseline} unit="km/l" />
            </View>
            <Bar value={avgReal / (baseline * 1.15)} target={1 / 1.15} color={toneColor(rating.tone)} />
            <Text style={[styles.body, { marginTop: 10, color: toneColor(rating.tone), fontWeight: '700' }]}>
              {rating.label} · {rating.percent}% of a healthy bike
            </Text>
            {rating.ratio < 0.95 ? (
              <Body style={{ color: colors.muted, marginTop: 4 }}>
                You are losing about {rating.gapKmpl} km/l. Take the health check to find out why.
              </Body>
            ) : null}
            {last ? (
              <Text style={styles.hint}>
                Last tank: {last.measured} km/l measured over {last.distance} km with{' '}
                {Math.round(last.highwayShare * 100)}% highway
                {last.fromGps ? ' (from GPS)' : ' (assumed – track rides for accuracy)'}.
              </Text>
            ) : null}
          </>
        ) : (
          <>
            <Body>Measure your mileage in 3 steps:</Body>
            <Body style={{ color: colors.muted, marginTop: 6 }}>
              1. Fill the tank to full and log the odometer.{'\n'}
              2. Ride as usual with ride tracking on.{'\n'}
              3. Fill to full again and log the litres and odometer.
            </Body>
            <Button title="Log a fill-up" onPress={() => go('fuel')} style={{ marginTop: 12 }} />
          </>
        )}
      </Card>

      <Card>
        <Label>RIDING SINCE LAST FILL-UP</Label>
        <MixBar highwayKm={sinceFill.highwayKm} cityKm={sinceFill.cityKm} />
        <Button title="Track a ride" variant="secondary" onPress={() => go('ride')} style={{ marginTop: 12 }} />
      </Card>

      <Card>
        <Label>BIKE HEALTH</Label>
        {healthResult ? (
          <View style={[styles.row, { justifyContent: 'flex-start' }]}>
            <ScoreRing score={healthResult.score} tone={healthResult.tone} size={96} />
            <View style={{ marginLeft: 16, flex: 1 }}>
              <Text style={[styles.title, { color: toneColor(healthResult.tone), marginBottom: 4 }]}>
                {healthResult.label}
              </Text>
              <Body style={{ color: colors.muted }}>
                {healthResult.issues.length} thing(s) to fix
                {healthResult.potentialGainPct > 0 ? ` · up to ${healthResult.potentialGainPct}% better mileage` : ''}
              </Body>
            </View>
          </View>
        ) : (
          <Body style={{ color: colors.muted }}>Answer a few questions to score your bike and get a repair list.</Body>
        )}
        <Button
          title={healthResult ? 'View full report' : 'Start health check'}
          onPress={() => go('health')}
          style={{ marginTop: 12 }}
        />
      </Card>

      <Card>
        <Label>CARE TIPS FOR YOU</Label>
        {tips.map((t) => (
          <Body key={t} style={{ marginBottom: 8 }}>
            • {t}
          </Body>
        ))}
      </Card>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button title="Change bike" variant="secondary" onPress={editBike} style={{ flex: 1 }} />
        <Button
          title="Reset all data"
          variant="secondary"
          onPress={() => confirm('Delete your bike, fill-ups, rides and health answers?', resetAll)}
          style={{ flex: 1 }}
        />
      </View>
    </ScrollView>
  );
}
