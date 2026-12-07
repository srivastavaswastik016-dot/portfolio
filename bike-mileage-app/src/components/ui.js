import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export const colors = {
  bg: '#0F1115',
  card: '#181B22',
  cardAlt: '#20242D',
  border: '#2A2F3A',
  text: '#F2F4F8',
  muted: '#9AA3B2',
  accent: '#FF7A1A',
  highway: '#3B9EFF',
  city: '#F5B83D',
  good: '#34C77B',
  warn: '#F5B83D',
  bad: '#FF5A5F',
};

export const toneColor = (tone) => colors[tone] || colors.accent;

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Title({ children, style }) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

export function Label({ children, style }) {
  return <Text style={[styles.label, style]}>{children}</Text>;
}

export function Body({ children, style }) {
  return <Text style={[styles.body, style]}>{children}</Text>;
}

export function Button({ title, onPress, variant = 'primary', style, disabled }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'danger' && styles.buttonDanger,
        (pressed || disabled) && { opacity: 0.6 },
        style,
      ]}
    >
      <Text style={[styles.buttonText, variant === 'secondary' && { color: colors.text }]}>{title}</Text>
    </Pressable>
  );
}

export function Field({ label, hint, ...props }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Label>{label}</Label>
      <TextInput placeholderTextColor={colors.muted} style={styles.input} {...props} />
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

export function Chip({ label, selected, onPress }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && { color: '#111' }]}>{label}</Text>
    </Pressable>
  );
}

// Horizontal bar showing a 0..1 value, with an optional target marker.
export function Bar({ value, color = colors.accent, target, height = 10 }) {
  const v = Math.max(0, Math.min(1, value || 0));
  return (
    <View style={[styles.barTrack, { height }]}>
      <View style={{ width: `${v * 100}%`, height, backgroundColor: color, borderRadius: height }} />
      {target != null ? <View style={[styles.barTarget, { left: `${target * 100}%`, height: height + 8 }]} /> : null}
    </View>
  );
}

// Highway vs city split bar.
export function MixBar({ highwayKm, cityKm, showTarget = true }) {
  const total = highwayKm + cityKm;
  const hw = total > 0 ? highwayKm / total : 0;
  return (
    <View>
      <View style={styles.mixTrack}>
        {total > 0 ? (
          <>
            <View style={{ flex: hw, backgroundColor: colors.highway }} />
            <View style={{ flex: 1 - hw, backgroundColor: colors.city }} />
          </>
        ) : null}
        {showTarget ? <View style={[styles.barTarget, { left: '70%', top: -4, height: 22 }]} /> : null}
      </View>
      <View style={styles.row}>
        <Text style={[styles.hint, { color: colors.highway }]}>
          Highway {highwayKm.toFixed(1)} km ({Math.round(hw * 100)}%)
        </Text>
        <Text style={[styles.hint, { color: colors.city }]}>
          City {cityKm.toFixed(1)} km ({total > 0 ? 100 - Math.round(hw * 100) : 0}%)
        </Text>
      </View>
      {showTarget ? <Text style={styles.hint}>White line = 70% highway / 30% city reference</Text> : null}
    </View>
  );
}

export function ScoreRing({ score, tone, size = 120 }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 10,
        borderColor: toneColor(tone),
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: colors.text, fontSize: size * 0.32, fontWeight: '800' }}>{score}</Text>
      <Text style={{ color: colors.muted, fontSize: 12 }}>out of 100</Text>
    </View>
  );
}

export function Stat({ label, value, unit, color }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.statValue, color && { color }]}>
        {value}
        {unit ? <Text style={styles.statUnit}> {unit}</Text> : null}
      </Text>
    </View>
  );
}

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: 10 },
  label: { color: colors.muted, fontSize: 13, marginBottom: 6, fontWeight: '600' },
  body: { color: colors.text, fontSize: 15, lineHeight: 21 },
  hint: { color: colors.muted, fontSize: 12, marginTop: 6 },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  buttonSecondary: { backgroundColor: colors.cardAlt, borderWidth: 1, borderColor: colors.border },
  buttonDanger: { backgroundColor: colors.bad },
  buttonText: { color: '#111', fontWeight: '800', fontSize: 16 },
  input: {
    backgroundColor: colors.cardAlt,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontSize: 17,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardAlt,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  chipSelected: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { color: colors.text, fontSize: 14 },
  barTrack: { backgroundColor: colors.cardAlt, borderRadius: 10, overflow: 'visible', justifyContent: 'center' },
  barTarget: { position: 'absolute', width: 2, backgroundColor: '#fff', marginLeft: -1 },
  mixTrack: {
    flexDirection: 'row',
    height: 14,
    borderRadius: 8,
    backgroundColor: colors.cardAlt,
    overflow: 'visible',
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statValue: { color: colors.text, fontSize: 24, fontWeight: '800' },
  statUnit: { color: colors.muted, fontSize: 13, fontWeight: '600' },
});
