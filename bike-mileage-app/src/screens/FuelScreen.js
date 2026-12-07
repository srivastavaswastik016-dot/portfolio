import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { validateFillUp, rateMileage } from '../logic/mileage';
import { useStore } from '../store';
import { Body, Button, Card, Field, Label, MixBar, Title, colors, styles, toneColor } from '../components/ui';

const fmtDate = (iso) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export default function FuelScreen() {
  const { fillUps, addFillUp, deleteFillUp, intervals, baseline, sinceFill } = useStore();
  const [odometer, setOdometer] = useState('');
  const [litres, setLitres] = useState('');
  const [price, setPrice] = useState('');
  const [fullTank, setFullTank] = useState(true);
  const [error, setError] = useState(null);
  const [resultId, setResultId] = useState(null);

  const last = fillUps[fillUps.length - 1];

  const save = async () => {
    const err = validateFillUp(fillUps, { odometer, litres });
    if (err) return setError(err);
    setError(null);
    const item = await addFillUp({
      odometer: Number(odometer),
      litres: Number(litres),
      price: Number(price) || null,
      fullTank,
    });
    setResultId(item.id);
    setOdometer('');
    setLitres('');
  };

  const remove = (id) => {
    const doIt = () => deleteFillUp(id);
    if (Platform.OS === 'web') return doIt();
    Alert.alert('Delete fill-up?', 'Mileage will be recalculated.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: doIt },
    ]);
  };

  const result = resultId ? intervals.find((i) => i.fillUpId === resultId) : null;
  const justSavedFirst = resultId && !result && fillUps.length === 1;
  const resultRating = result ? rateMileage(result.real, baseline) : null;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <Card>
        <Title>Log a fill-up</Title>
        <Field
          label="Odometer now (total km)"
          keyboardType="numeric"
          placeholder={last ? `More than ${last.odometer}` : 'e.g. 12450'}
          value={odometer}
          onChangeText={setOdometer}
        />
        <Field
          label="Petrol filled (litres)"
          keyboardType="decimal-pad"
          placeholder="e.g. 6.5"
          value={litres}
          onChangeText={setLitres}
        />
        <Field
          label="Price per litre (optional)"
          keyboardType="decimal-pad"
          placeholder="e.g. 105"
          value={price}
          onChangeText={setPrice}
        />
        <View style={[styles.row, { marginBottom: 14 }]}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={styles.body}>Filled tank to full</Text>
            <Text style={styles.hint}>
              Mileage is calculated between two full fills. Partial top-ups are added to the next full fill.
            </Text>
          </View>
          <Switch value={fullTank} onValueChange={setFullTank} trackColor={{ true: colors.accent }} />
        </View>
        {error ? <Text style={{ color: colors.bad, marginBottom: 10 }}>{error}</Text> : null}
        {last ? (
          <View style={{ marginBottom: 14 }}>
            <Label>GPS-tracked riding since last fill-up</Label>
            <MixBar highwayKm={sinceFill.highwayKm} cityKm={sinceFill.cityKm} showTarget={false} />
          </View>
        ) : null}
        <Button title="Save & calculate" onPress={save} />
      </Card>

      {justSavedFirst ? (
        <Card style={{ borderColor: colors.accent }}>
          <Title>Starting point saved</Title>
          <Body>
            Now ride as usual (turn on ride tracking for the highway/city split). Next time, fill to full again and log
            it here to get your mileage.
          </Body>
        </Card>
      ) : null}

      {result ? (
        <Card style={{ borderColor: toneColor(resultRating?.tone) }}>
          <Title>Your mileage this tank</Title>
          <View style={styles.row}>
            <View>
              <Label>Measured</Label>
              <Text style={styles.statValue}>{result.measured} km/l</Text>
            </View>
            <View>
              <Label>Real (70/30)</Label>
              <Text style={[styles.statValue, { color: toneColor(resultRating?.tone) }]}>{result.real} km/l</Text>
            </View>
          </View>
          <Body style={{ marginTop: 10 }}>
            You rode {result.distance} km on {result.litres} L with {Math.round(result.highwayShare * 100)}% highway.
            {'\n'}A healthy bike would give about {result.expected} km/l on that mix.
          </Body>
          {resultRating ? (
            <Text style={[styles.body, { color: toneColor(resultRating.tone), fontWeight: '700', marginTop: 8 }]}>
              {resultRating.label} · {resultRating.percent}% of a healthy bike
            </Text>
          ) : null}
          {!result.fromGps ? (
            <Text style={styles.hint}>
              Not enough GPS data for this tank ({Math.round(result.gpsCoverage * 100)}% of km tracked), so 70% highway
              was assumed.
            </Text>
          ) : null}
          {result.suspicious ? (
            <Text style={[styles.hint, { color: colors.warn }]}>
              This figure looks unusual. Check that both fills were to full and the readings are right.
            </Text>
          ) : null}
        </Card>
      ) : null}

      <Title style={{ marginTop: 6 }}>History</Title>
      {fillUps.length === 0 ? <Body style={{ color: colors.muted }}>No fill-ups yet.</Body> : null}
      {[...fillUps].reverse().map((f) => {
        const iv = intervals.find((i) => i.fillUpId === f.id);
        return (
          <Pressable key={f.id} onLongPress={() => remove(f.id)}>
            <Card style={{ padding: 12 }}>
              <View style={styles.row}>
                <Text style={styles.body}>
                  {fmtDate(f.date)} · {f.odometer} km
                </Text>
                <Text style={styles.body}>
                  {f.litres} L{f.fullTank === false ? ' (partial)' : ''}
                </Text>
              </View>
              {iv ? (
                <Text style={styles.hint}>
                  {iv.distance} km · measured {iv.measured} km/l · real {iv.real} km/l ·{' '}
                  {Math.round(iv.highwayShare * 100)}% highway{iv.fromGps ? '' : ' (assumed)'}
                  {iv.costPerKm ? ` · ${iv.costPerKm.toFixed(2)}/km` : ''}
                </Text>
              ) : (
                <Text style={styles.hint}>
                  {f.fullTank === false ? 'Added to next full fill' : 'Starting point'}
                </Text>
              )}
            </Card>
          </Pressable>
        );
      })}
      {fillUps.length ? <Text style={styles.hint}>Long-press an entry to delete it.</Text> : null}
    </ScrollView>
  );
}
