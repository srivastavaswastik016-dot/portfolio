import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { GENERAL_CARE_TIPS, QUESTIONS } from '../logic/health';
import { useStore } from '../store';
import { Body, Button, Card, Chip, Label, ScoreRing, Title, colors, styles, toneColor } from '../components/ui';

const SEVERITY = {
  3: { label: 'Fix now', color: colors.bad },
  2: { label: 'Fix soon', color: colors.warn },
  1: { label: 'Improve', color: colors.highway },
};

function Questions({ answers, onAnswer, onDone }) {
  let section = null;
  const done = Object.keys(answers).length;
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Title style={{ fontSize: 22 }}>Bike health check</Title>
      <Body style={{ color: colors.muted, marginBottom: 14 }}>
        Answer honestly – {done}/{QUESTIONS.length} answered. Your mileage and GPS riding data are added
        automatically.
      </Body>
      {QUESTIONS.map((q) => {
        const header = q.section !== section ? q.section : null;
        section = q.section;
        return (
          <View key={q.id}>
            {header ? <Label style={{ marginTop: 6, color: colors.accent }}>{header.toUpperCase()}</Label> : null}
            <Card>
              <Text style={[styles.body, { fontWeight: '700', marginBottom: 10 }]}>{q.text}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {q.options.map((o, idx) => (
                  <Chip key={o.label} label={o.label} selected={answers[q.id] === idx} onPress={() => onAnswer(q.id, idx)} />
                ))}
              </View>
            </Card>
          </View>
        );
      })}
      <Button title="See my report" onPress={onDone} disabled={done === 0} />
    </ScrollView>
  );
}

function Report({ result, rating, avgReal, baseline, onRetake }) {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Card style={{ alignItems: 'center' }}>
        <Label>BIKE CONDITION SCORE</Label>
        <ScoreRing score={result.score} tone={result.tone} size={140} />
        <Text style={[styles.title, { color: toneColor(result.tone), marginTop: 12, marginBottom: 4 }]}>
          {result.label}
        </Text>
        {rating ? (
          <Body style={{ color: colors.muted, textAlign: 'center' }}>
            Real mileage {avgReal} km/l vs {baseline} km/l for a healthy bike ({rating.percent}%)
          </Body>
        ) : (
          <Body style={{ color: colors.muted, textAlign: 'center' }}>
            Log two full-tank fill-ups to include your real mileage in this score.
          </Body>
        )}
        {result.answered < result.total ? (
          <Text style={styles.hint}>
            Based on {result.answered} of {result.total} questions.
          </Text>
        ) : null}
        {result.potentialGainPct > 0 ? (
          <Text style={[styles.body, { color: colors.good, fontWeight: '700', marginTop: 10, textAlign: 'center' }]}>
            Fixing the items below could improve mileage by up to {result.potentialGainPct}%
          </Text>
        ) : null}
      </Card>

      {result.issues.length === 0 ? (
        <Card>
          <Title>Your bike is in great shape</Title>
          <Body>Keep doing what you are doing. A few habits that keep it that way:</Body>
        </Card>
      ) : (
        <Title>What is affecting your bike</Title>
      )}

      {result.issues.map((i) => {
        const sev = SEVERITY[i.severity];
        return (
          <Card key={i.id} style={{ borderLeftWidth: 4, borderLeftColor: sev.color }}>
            <View style={styles.row}>
              <Text style={[styles.title, { marginBottom: 4, flex: 1 }]}>{i.title}</Text>
              <Text style={{ color: sev.color, fontWeight: '800', fontSize: 12 }}>{sev.label.toUpperCase()}</Text>
            </View>
            {i.mileageLoss[1] > 0 ? (
              <Text style={{ color: colors.warn, marginBottom: 8 }}>
                Costs about {i.mileageLoss[0]}–{i.mileageLoss[1]}% mileage
              </Text>
            ) : null}
            <Label>WHY</Label>
            <Body style={{ marginBottom: 8 }}>{i.causes}</Body>
            {i.replace.length ? (
              <>
                <Label>CHECK / REPLACE</Label>
                <Body style={{ marginBottom: 8 }}>{i.replace.map((p) => `• ${p}`).join('\n')}</Body>
              </>
            ) : null}
            <Label>RISK IF IGNORED</Label>
            <Body style={{ marginBottom: 8 }}>{i.damage}</Body>
            <Label>CARE TIP</Label>
            <Body>{i.care}</Body>
          </Card>
        );
      })}

      {result.parts.length ? (
        <Card>
          <Title>Mechanic checklist</Title>
          <Body>{result.parts.map((p) => `☐ ${p}`).join('\n')}</Body>
          <Text style={styles.hint}>Show this list at your next service.</Text>
        </Card>
      ) : null}

      <Card>
        <Title>Everyday care</Title>
        {GENERAL_CARE_TIPS.map((t) => (
          <Body key={t} style={{ marginBottom: 6 }}>
            • {t}
          </Body>
        ))}
      </Card>

      <Button title="Edit answers" variant="secondary" onPress={onRetake} />
      <Text style={styles.hint}>
        This is guidance, not a mechanical inspection. For anything marked "Fix now", see a mechanic before riding far.
      </Text>
    </ScrollView>
  );
}

export default function HealthScreen() {
  const { health, updateHealth, healthResult, rating, avgReal, baseline } = useStore();
  const [editing, setEditing] = useState(!healthResult);

  const onAnswer = (id, idx) => updateHealth({ ...health, [id]: idx });

  if (editing || !healthResult) {
    return <Questions answers={health} onAnswer={onAnswer} onDone={() => setEditing(false)} />;
  }
  return (
    <Report
      result={healthResult}
      rating={rating}
      avgReal={avgReal}
      baseline={baseline}
      onRetake={() => setEditing(true)}
    />
  );
}
