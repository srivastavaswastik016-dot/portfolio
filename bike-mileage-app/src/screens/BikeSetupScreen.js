import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { BIKE_CATALOG, estimateBaselineFromCc } from '../data/bikes';
import { useStore } from '../store';
import { Body, Button, Card, Chip, Field, Label, Title, colors } from '../components/ui';

const TYPES = [
  { id: 'commuter', label: 'Commuter' },
  { id: 'sport', label: 'Sport' },
  { id: 'cruiser', label: 'Cruiser' },
  { id: 'scooter', label: 'Scooter' },
];

export default function BikeSetupScreen({ onDone }) {
  const { profile, updateProfile } = useStore();
  const [bikeId, setBikeId] = useState(profile?.bikeId || null);
  const [customName, setCustomName] = useState(profile?.customName || '');
  const [cc, setCc] = useState(profile?.cc ? String(profile.cc) : '');
  const [type, setType] = useState(profile?.type || 'commuter');
  const [customKmpl, setCustomKmpl] = useState(profile?.customKmpl ? String(profile.customKmpl) : '');
  const [query, setQuery] = useState('');

  const isCustom = bikeId === 'custom';
  const list = BIKE_CATALOG.filter((b) => b.name.toLowerCase().includes(query.trim().toLowerCase()));
  const estimate = isCustom ? estimateBaselineFromCc(cc, type) : null;
  const canSave = bikeId && (!isCustom || Number(customKmpl) > 0 || estimate);

  const save = async () => {
    await updateProfile({
      bikeId,
      customName: isCustom ? customName.trim() : '',
      cc: isCustom ? Number(cc) || null : null,
      type: isCustom ? type : null,
      customKmpl: isCustom && Number(customKmpl) > 0 ? Number(customKmpl) : null,
    });
    onDone?.();
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <Title style={{ fontSize: 24 }}>Which bike do you ride?</Title>
      <Body style={{ color: colors.muted, marginBottom: 16 }}>
        We use it to know what mileage a bike like yours gives in good condition, on 70% highway and 30% city
        riding.
      </Body>

      <Field placeholder="Search model…" value={query} onChangeText={setQuery} label="Search" />

      <Card>
        {list.map((b) => (
          <Chip
            key={b.id}
            label={`${b.name} · ~${b.kmpl} km/l`}
            selected={bikeId === b.id}
            onPress={() => setBikeId(b.id)}
          />
        ))}
        <Chip label="My bike is not listed" selected={isCustom} onPress={() => setBikeId('custom')} />
      </Card>

      {isCustom ? (
        <Card>
          <Field label="Bike name" placeholder="e.g. Honda CB350" value={customName} onChangeText={setCustomName} />
          <Field label="Engine size (cc)" keyboardType="numeric" placeholder="e.g. 150" value={cc} onChangeText={setCc} />
          <Label>Type</Label>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 }}>
            {TYPES.map((t) => (
              <Chip key={t.id} label={t.label} selected={type === t.id} onPress={() => setType(t.id)} />
            ))}
          </View>
          <Field
            label="Mileage of your bike in good condition (optional)"
            keyboardType="decimal-pad"
            placeholder={estimate ? `Estimated ${estimate} km/l` : 'km/l'}
            value={customKmpl}
            onChangeText={setCustomKmpl}
            hint="Real-world figure, if you know it. Otherwise we estimate it from engine size."
          />
        </Card>
      ) : null}

      <Button title="Save bike" onPress={save} disabled={!canSave} />
      <Text style={{ color: colors.muted, fontSize: 12, marginTop: 12 }}>
        Figures are approximate real-world averages from owners, not company (ARAI) claims.
      </Text>
    </ScrollView>
  );
}
