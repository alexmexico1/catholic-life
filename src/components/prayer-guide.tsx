import React, { useEffect, useState } from 'react';
import { getDailyPrayerProgress, getToken, saveDailyPrayerProgress } from '@/lib/catholic-life-api';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';

type PrayerStep = { title: string; text: string; note?: string };
type Props = { eyebrow: string; title: string; description: string; steps: PrayerStep[]; closing?: string; prayerKey?: 'morning' | 'afternoon' | 'evening' | 'night' };

const C = { burgundy: '#641D32', dark: '#28151D', gold: '#C49A58', cream: '#FAF7F2', muted: '#766D69', border: '#E9E2DC', white: '#FFFFFF', pale: '#F1E9DF' };

export function PrayerGuide({ eyebrow, title, description, steps, closing, prayerKey }: Props) {
  const [index, setIndex] = useState(0);
  const [completed, setCompleted] = useState(false);

  const localDate = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    if (!prayerKey) return;
    let cancelled = false;

    const restoreProgress = async () => {
      try {
        if (!(await getToken())) return;
        const result = await getDailyPrayerProgress(localDate());
        if (!cancelled) {
          setCompleted(result.completed.some(item => item.prayer_key === prayerKey));
        }
      } catch (error) {
        console.warn('Could not restore daily prayer progress:', error);
      }
    };

    void restoreProgress();
    return () => { cancelled = true; };
  }, [prayerKey]);

  const persistCompletion = async (value: boolean) => {
    if (!prayerKey) return;
    try {
      if (!(await getToken())) return;
      await saveDailyPrayerProgress(prayerKey, localDate(), value);
    } catch (error) {
      console.warn('Could not save daily prayer progress:', error);
    }
  };

  const finishPrayer = () => {
    setCompleted(true);
    void persistCompletion(true);
  };

  const restart = () => {
    setIndex(0);
    setCompleted(false);
    void persistCompletion(false);
  };

  const current = steps[index];
  const progress = ((index + 1) / steps.length) * 100;

  return (
    <ScrollView style={s.page} contentContainerStyle={s.container}>
      <Link href="/explore" style={s.back}>‹  Explore Catholic Life</Link>
      <Text style={s.eyebrow}>{eyebrow}</Text>
      <Text style={s.heading}>{title}</Text>
      <Text style={s.description}>{description}</Text>
      <View style={s.progressMeta}><Text style={s.progressLabel}>YOUR PRAYER</Text><Text style={s.progressLabel}>{index + 1} OF {steps.length}</Text></View>
      <View style={s.track}><View style={[s.fill, { width: `${progress}%` }]} /></View>
      <View style={s.card}>
        <Text style={s.stepNumber}>STEP {String(index + 1).padStart(2, '0')}</Text>
        <Text style={s.stepTitle}>{current.title}</Text>
        <Text selectable style={s.prayerText}>{current.text}</Text>
        {!!current.note && <Text style={s.note}>{current.note}</Text>}
      </View>
      {completed ? (
        <View style={s.finished}>
          <Text style={s.finishedTitle}>Prayer completed</Text>
          <Text style={s.finishedText}>{closing || 'May the peace of Christ remain with you.'}</Text>
          <Pressable style={s.primary} onPress={restart}><Text style={s.primaryText}>Pray again</Text></Pressable>
        </View>
      ) : null}
      <View style={s.controls}>
        <Pressable disabled={index === 0} onPress={() => setIndex(v => Math.max(0, v - 1))} style={[s.secondary, index === 0 && s.disabled]}><Text style={s.secondaryText}>Previous</Text></Pressable>
        <Pressable onPress={() => { if (index === steps.length - 1) finishPrayer(); else setIndex(v => Math.min(steps.length - 1, v + 1)); }} style={s.primary}><Text style={s.primaryText}>{index === steps.length - 1 ? 'Finish' : 'Next step  →'}</Text></Pressable>
      </View>
      <Text style={s.audioNote}>AUDIO PRAYER</Text>
      <Text style={s.audioText}>Audio guidance will be added here as authorised Catholic recordings become available.</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.cream }, container: { width: '100%', maxWidth: 850, alignSelf: 'center', padding: 24, paddingBottom: 56 },
  back: { color: C.burgundy, fontSize: 14, fontWeight: '700', marginBottom: 30 }, eyebrow: { color: C.gold, fontSize: 11, fontWeight: '800', letterSpacing: 2, marginBottom: 9 },
  heading: { color: C.dark, fontSize: 32, lineHeight: 39, fontWeight: '800' }, description: { color: C.muted, fontSize: 15, lineHeight: 23, marginTop: 9, marginBottom: 26 },
  progressMeta: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 9 }, progressLabel: { color: C.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 }, track: { height: 6, backgroundColor: '#E8DED4', borderRadius: 9, overflow: 'hidden', marginBottom: 18 }, fill: { height: 6, backgroundColor: C.gold, borderRadius: 9 },
  card: { backgroundColor: C.white, borderColor: C.border, borderWidth: 1, borderRadius: 20, padding: 28, minHeight: 280, justifyContent: 'center' }, stepNumber: { color: C.gold, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 14 }, stepTitle: { color: C.burgundy, fontSize: 22, fontWeight: '800', marginBottom: 18 }, prayerText: { color: C.dark, fontSize: 17, lineHeight: 30 }, note: { color: C.muted, fontSize: 13, lineHeight: 20, marginTop: 18, fontStyle: 'italic' },
  controls: { flexDirection: 'row', gap: 12, marginTop: 18 }, primary: { backgroundColor: C.burgundy, borderRadius: 12, paddingVertical: 15, paddingHorizontal: 22, alignItems: 'center', justifyContent: 'center', flex: 1 }, primaryText: { color: C.white, fontWeight: '800', fontSize: 14 }, secondary: { backgroundColor: C.pale, borderRadius: 12, paddingVertical: 15, paddingHorizontal: 22, alignItems: 'center', justifyContent: 'center', flex: 1 }, secondaryText: { color: C.burgundy, fontWeight: '800', fontSize: 14 }, disabled: { opacity: 0.4 },
  finished: { backgroundColor: '#F0E8DD', borderRadius: 16, padding: 20, marginTop: 18 }, finishedTitle: { color: C.burgundy, fontWeight: '800', fontSize: 18 }, finishedText: { color: C.muted, lineHeight: 22, marginTop: 6, marginBottom: 14 }, audioNote: { color: C.gold, fontSize: 10, fontWeight: '800', letterSpacing: 1.6, marginTop: 30, marginBottom: 6 }, audioText: { color: C.muted, fontSize: 12, lineHeight: 19 },
});

export const prayerStyles = s;
