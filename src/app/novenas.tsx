import React, { useEffect, useMemo, useState } from 'react';
import {
  getNovenaProgress,
  getToken,
  saveNovenaProgress,
} from '@/lib/catholic-life-api';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const C = {
  burgundy: '#641D32',
  cream: '#FAF7F2',
  gold: '#C49A58',
  dark: '#28151D',
  muted: '#8B7C7B',
  white: '#FFFFFF',
  soft: '#F1E9DF',
  border: '#E9DED4',
};

type Novena = {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  intention: string;
  opening: string;
  prayer: string;
  closing: string;
  reflections: string[];
};

const novenas: Novena[] = [
  {
    id: 'sacred-heart',
    name: 'Novena to the Sacred Heart of Jesus',
    subtitle: 'Trust in the love and mercy of Christ',
    description: 'Nine days of prayer asking Jesus to shape our hearts through His love, mercy and compassion.',
    intention: 'For a deeper relationship with Jesus and for the intentions you carry in your heart.',
    opening: 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
    prayer: 'O Sacred Heart of Jesus, I place all my trust in You. You know my needs, my struggles and the desires of my heart. Teach me to love as You love, to forgive as You forgive, and to remain faithful in every circumstance. Sacred Heart of Jesus, have mercy on us.',
    closing: 'Sacred Heart of Jesus, I place my trust in You. Amen.',
    reflections: [
      'Jesus, teach me to trust in Your love.',
      'Help me forgive those who have hurt me.',
      'Give me a heart that is patient and compassionate.',
      'Bring healing to the wounds I carry.',
      'Teach me to serve others with humility.',
      'Strengthen my faith during difficult times.',
      'Help me recognise Your presence in daily life.',
      'Make my heart generous towards those in need.',
      'May my life reflect Your love to the world.',
    ],
  },
  {
    id: 'st-jude',
    name: 'Novena to Saint Jude',
    subtitle: 'Patron saint of difficult and desperate cases',
    description: 'Nine days of prayer seeking Saint Jude’s intercession in difficult situations, while remaining faithful to God’s will.',
    intention: 'For people facing difficult circumstances, uncertainty, hardship or seemingly impossible situations.',
    opening: 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
    prayer: 'Saint Jude, faithful apostle and servant of Jesus Christ, I come to you with confidence in your intercession. Please pray for me in this time of need. Help me remain hopeful, patient and faithful. May I accept God’s will and trust in His goodness, whatever the outcome.',
    closing: 'Saint Jude, pray for us and for all who seek your help. Amen.',
    reflections: [
      'Pray for courage when the way forward seems unclear.',
      'Ask for patience in a difficult situation.',
      'Pray for someone who feels hopeless.',
      'Ask God for wisdom to make the right decisions.',
      'Pray for those facing financial hardship.',
      'Ask for strength to endure trials with faith.',
      'Pray for reconciliation and peace in your family.',
      'Give thanks for blessings, even those you overlook.',
      'Place your intentions in God’s hands with renewed hope.',
    ],
  },
  {
    id: 'holy-spirit',
    name: 'Novena to the Holy Spirit',
    subtitle: 'Come, Holy Spirit',
    description: 'A nine-day prayer for the gifts and guidance of the Holy Spirit. This devotion is especially associated with the days between Ascension and Pentecost.',
    intention: 'For wisdom, understanding, counsel, fortitude, knowledge, piety and holy fear of the Lord.',
    opening: 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
    prayer: 'Come, Holy Spirit, fill the hearts of Your faithful and kindle in them the fire of Your love. Send forth Your Spirit and they shall be created, and You shall renew the face of the earth. Guide my thoughts, words and actions. Help me recognise what is true and give me courage to follow Christ.',
    closing: 'Come, Holy Spirit, guide us and renew us. Amen.',
    reflections: [
      'Ask the Holy Spirit for the gift of wisdom.',
      'Pray for deeper understanding of the faith.',
      'Ask for good judgement in your decisions.',
      'Pray for courage to do what is right.',
      'Ask for knowledge of God and His ways.',
      'Pray for a spirit of reverence and worship.',
      'Ask for a heart that loves God above all things.',
      'Pray for unity and peace in the Church.',
      'Ask the Holy Spirit to renew your life.',
    ],
  },
  {
    id: 'perpetual-help',
    name: 'Novena to Our Lady of Perpetual Help',
    subtitle: 'Seeking the prayers of the Blessed Virgin Mary',
    description: 'A nine-day Marian devotion asking the Mother of God to intercede for us and lead us closer to her Son.',
    intention: 'For families, the sick, those in need of comfort and everyone seeking Mary’s intercession.',
    opening: 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
    prayer: 'O Mother of Perpetual Help, with confidence I come before you. You are the Mother of mercy and the loving Mother of our Saviour. Please intercede for me before your Son. Help me follow Jesus faithfully, care for those in need and trust in God through every difficulty.',
    closing: 'Our Lady of Perpetual Help, pray for us. Amen.',
    reflections: [
      'Pray for the grace to follow Jesus faithfully.',
      'Place your family under God’s loving care.',
      'Pray for the sick and those who care for them.',
      'Ask for peace in troubled homes.',
      'Pray for those who feel alone or abandoned.',
      'Ask for strength during times of uncertainty.',
      'Pray for the conversion and renewal of hearts.',
      'Give thanks for Mary’s example of faith.',
      'Ask Mary to lead you ever closer to Jesus.',
    ],
  },
];

const dayLabels = [
  'Day One', 'Day Two', 'Day Three', 'Day Four', 'Day Five',
  'Day Six', 'Day Seven', 'Day Eight', 'Day Nine',
];

export default function NovenasScreen() {
  const [active, setActive] = useState<Novena | null>(null);
  const [progress, setProgress] = useState<Record<string, number[]>>({});
  const [started, setStarted] = useState<Record<string, string>>({});

  const completedForActive = active ? progress[active.id] || [] : [];

  const completedCount = (id: string) => (progress[id] || []).length;
  useEffect(() => {
    let cancelled = false;

    const restoreProgress = async () => {
      try {
        const token = await getToken();
        if (!token) return;

        const result = await getNovenaProgress();
        if (cancelled) return;

        const restoredProgress: Record<string, number[]> = {};
        const restoredDates: Record<string, string> = {};

        for (const item of result.progress || []) {
          if (!novenas.some((novena) => novena.id === item.novena_key)) continue;
          restoredProgress[item.novena_key] = item.completed_days || [];
          restoredDates[item.novena_key] = String(item.start_date).slice(0, 10);
        }

        setProgress((previous) => ({ ...restoredProgress, ...previous }));
        setStarted((previous) => ({ ...restoredDates, ...previous }));
      } catch (error) {
        console.warn('Could not restore novena progress:', error);
      }
    };

    void restoreProgress();
    return () => { cancelled = true; };
  }, []);

  const localDate = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const persistProgress = async (
    novenaKey: string,
    startDate: string,
    completedDays: number[]
  ) => {
    try {
      if (!(await getToken())) return;
      await saveNovenaProgress(novenaKey, startDate, completedDays);
    } catch (error) {
      console.warn('Could not save novena progress:', error);
    }
  };


  const dateLabel = (value: string) => {
    const date = new Date(value + 'T12:00:00');
    return date.toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const startNovena = (item: Novena) => {
    const today = localDate();
    const startDate = started[item.id] || today;
    const completedDays = progress[item.id] || [];

    setStarted((previous) => ({ ...previous, [item.id]: startDate }));
    setProgress((previous) => ({ ...previous, [item.id]: completedDays }));
    setActive(item);

    void persistProgress(item.id, startDate, completedDays);
  };

  const toggleDay = (day: number) => {
    if (!active) return;

    const current = progress[active.id] || [];
    const updated = current.includes(day)
      ? current.filter((value) => value !== day)
      : [...current, day].sort((a, b) => a - b);

    const startDate = started[active.id] || localDate();

    setStarted((previous) => ({ ...previous, [active.id]: startDate }));
    setProgress((previous) => ({ ...previous, [active.id]: updated }));

    void persistProgress(active.id, startDate, updated);
  };

  const nextDay = useMemo(() => {
    if (!active) return 1;
    for (let day = 1; day <= 9; day++) {
      if (!completedForActive.includes(day)) return day;
    }
    return 9;
  }, [active, completedForActive]);

  if (active) {
    const done = completedForActive.length === 9;

    return (
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => setActive(null)} style={styles.back}>
          <Text style={styles.backText}>‹  All novenas</Text>
        </Pressable>

        <Text style={styles.eyebrow}>NINE DAYS OF PRAYER</Text>
        <Text style={styles.title}>{active.name}</Text>
        <Text style={styles.intro}>{active.subtitle}</Text>

        <View style={styles.progressCard}>
          <View style={styles.progressTop}>
            <Text style={styles.progressTitle}>Your prayer journey</Text>
            <Text style={styles.progressNumber}>{completedForActive.length}/9</Text>
          </View>
          <View style={styles.track}>
            <View
              style={[
                styles.trackFill,
                { width: `${(completedForActive.length / 9) * 100}%` },
              ]}
            />
          </View>
          <Text style={styles.progressCaption}>
            {done ? 'Novena completed. Give thanks to God.' : `Next: ${dayLabels[nextDay - 1]}`}
          </Text>
          {!!started[active.id] && (
            <Text style={styles.startDate}>Started {dateLabel(started[active.id])}</Text>
          )}
        </View>

        <View style={styles.intentionCard}>
          <Text style={styles.goldLabel}>YOUR INTENTION</Text>
          <Text style={styles.intentionText}>{active.intention}</Text>
        </View>

        <View style={styles.prayerSection}>
          <Text style={styles.sectionTitle}>Daily prayer</Text>
          <Text style={styles.sectionIntro}>
            Pray the opening, the reflection for the day, the novena prayer and the closing prayer.
          </Text>
        </View>

        {dayLabels.map((label, index) => {
          const day = index + 1;
          const isComplete = completedForActive.includes(day);
          const isNext = day === nextDay && !done;

          return (
            <View key={day} style={[styles.dayCard, isNext && styles.dayCardNext]}>
              <View style={styles.dayHeader}>
                <View style={styles.dayHeading}>
                  <Text style={styles.dayNumber}>{String(day).padStart(2, '0')}</Text>
                  <View>
                    <Text style={styles.dayTitle}>{label}</Text>
                    <Text style={styles.dayStatus}>
                      {isComplete ? 'Completed' : isNext ? 'Your next prayer' : 'Prayer day'}
                    </Text>
                  </View>
                </View>
                <Pressable
                  onPress={() => toggleDay(day)}
                  style={[styles.completeButton, isComplete && styles.completeButtonDone]}
                >
                  <Text style={[styles.completeText, isComplete && styles.completeTextDone]}>
                    {isComplete ? '✓ Done' : 'Mark done'}
                  </Text>
                </Pressable>
              </View>

              <Text style={styles.prayerLabel}>OPENING</Text>
              <Text style={styles.prayerBody}>{active.opening}</Text>

              <Text style={styles.prayerLabel}>DAILY REFLECTION</Text>
              <Text style={styles.reflection}>{active.reflections[index]}</Text>

              <Text style={styles.prayerLabel}>NOVENA PRAYER</Text>
              <Text style={styles.prayerBody}>{active.prayer}</Text>

              <Text style={styles.prayerLabel}>CLOSING</Text>
              <Text style={styles.prayerBody}>{active.closing}</Text>
            </View>
          );
        })}

        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>A note on this devotion</Text>
          <Text style={styles.noteText}>
            These are introductory devotional texts prepared for Catholic Life.
            They are not a substitute for an approved prayer book or the official
            text of a particular novena. You may also offer your own intentions.
          </Text>
        </View>

        <Pressable onPress={() => setActive(null)} style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>Return to novena library</Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.top}>
        <Text style={styles.brand}>CATHOLIC LIFE</Text>
        <Text style={styles.cross}>✝</Text>
      </View>

      <Text style={styles.eyebrow}>GROW THROUGH PRAYER</Text>
      <Text style={styles.title}>Catholic Novenas</Text>
      <Text style={styles.intro}>
        Set aside nine days to pray with faith, reflect on God’s word and bring your intentions before Him.
      </Text>

      <View style={styles.heroCard}>
        <Text style={styles.heroCross}>✝</Text>
        <Text style={styles.heroTitle}>Pray with perseverance.</Text>
        <Text style={styles.heroText}>
          A novena is a period of nine days of prayer. It is a way of preparing,
          asking for God’s grace and growing in trust.
        </Text>
        <Text style={styles.heroVerse}>“Pray without ceasing.” — 1 Thessalonians 5:17</Text>
      </View>

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Explore novenas</Text>
          <Text style={styles.sectionIntro}>Choose a devotion to begin</Text>
        </View>
        <Text style={styles.star}>✦</Text>
      </View>

      {novenas.map((item) => {
        const count = completedCount(item.id);
        const isDone = count === 9;

        return (
          <View key={item.id} style={styles.novenaCard}>
            <View style={styles.novenaIcon}>
              <Text style={styles.novenaCross}>✝</Text>
            </View>
            <Text style={styles.novenaName}>{item.name}</Text>
            <Text style={styles.novenaSubtitle}>{item.subtitle}</Text>
            <Text style={styles.novenaDescription}>{item.description}</Text>

            {count > 0 && (
              <View style={styles.cardProgress}>
                <View style={styles.cardProgressTop}>
                  <Text style={styles.cardProgressText}>
                    {isDone ? 'Completed' : 'Your progress'}
                  </Text>
                  <Text style={styles.cardProgressText}>{count}/9 days</Text>
                </View>
                <View style={styles.track}>
                  <View style={[styles.trackFill, { width: `${(count / 9) * 100}%` }]} />
                </View>
              </View>
            )}

            <Pressable onPress={() => startNovena(item)} style={styles.startButton}>
              <Text style={styles.startButtonText}>
                {count === 9 ? 'Review novena' : count > 0 ? 'Continue novena' : 'Begin novena'}
              </Text>
              <Text style={styles.buttonArrow}>→</Text>
            </Pressable>
          </View>
        );
      })}

      <View style={styles.noteCard}>
        <Text style={styles.noteTitle}>How to pray a novena</Text>
        <Text style={styles.noteText}>
          1. Choose a novena and bring your intention to prayer.
          {'\n'}2. Set aside a quiet time each day.
          {'\n'}3. Pray the daily text and reflect on its message.
          {'\n'}4. Mark the day complete when you have finished praying.
          {'\n'}5. Continue for all nine days.
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.cross}>✝</Text>
        <Text style={styles.brand}>CATHOLIC LIFE</Text>
        <Text style={styles.footerSub}>FAITH · PRAYER · COMMUNITY</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.cream },
  container: {
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 125,
    width: '100%',
    maxWidth: 850,
    alignSelf: 'center',
  },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
  brand: { color: C.burgundy, fontSize: 11, fontWeight: '900', letterSpacing: 2.5 },
  cross: { color: C.gold, fontSize: 23 },
  eyebrow: { color: C.gold, fontSize: 10, fontWeight: '900', letterSpacing: 2, marginBottom: 8 },
  title: { color: C.burgundy, fontSize: 32, fontWeight: '900', lineHeight: 39, marginBottom: 9 },
  intro: { color: '#75676A', fontSize: 14, lineHeight: 23, marginBottom: 23 },
  heroCard: { backgroundColor: C.burgundy, borderRadius: 21, padding: 22, marginBottom: 30 },
  heroCross: { color: C.gold, fontSize: 28, marginBottom: 14 },
  heroTitle: { color: C.white, fontSize: 21, fontWeight: '900', marginBottom: 9 },
  heroText: { color: '#F0DFDF', fontSize: 12, lineHeight: 20 },
  heroVerse: { color: '#E8C998', fontSize: 11, fontStyle: 'italic', marginTop: 17 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { color: C.dark, fontSize: 20, fontWeight: '900' },
  sectionIntro: { color: C.muted, fontSize: 11, lineHeight: 17, marginTop: 5, marginBottom: 8 },
  star: { color: C.gold, fontSize: 24 },
  novenaCard: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 17, padding: 17, marginBottom: 13 },
  novenaIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center', marginBottom: 13 },
  novenaCross: { color: C.gold, fontSize: 21 },
  novenaName: { color: C.dark, fontSize: 16, fontWeight: '900', lineHeight: 22 },
  novenaSubtitle: { color: C.burgundy, fontSize: 11, fontWeight: '700', marginTop: 5 },
  novenaDescription: { color: '#6E6264', fontSize: 11, lineHeight: 18, marginTop: 9 },
  startButton: { backgroundColor: C.burgundy, borderRadius: 10, paddingHorizontal: 15, paddingVertical: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 },
  startButtonText: { color: C.white, fontSize: 11, fontWeight: '800' },
  buttonArrow: { color: C.gold, fontSize: 17 },
  cardProgress: { marginTop: 14 },
  cardProgressTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 7 },
  cardProgressText: { color: C.muted, fontSize: 10, fontWeight: '700' },
  track: { height: 6, backgroundColor: '#EDE5DE', borderRadius: 8, overflow: 'hidden' },
  trackFill: { height: 6, backgroundColor: C.gold, borderRadius: 8 },
  noteCard: { backgroundColor: C.soft, borderRadius: 16, padding: 17, marginTop: 12, marginBottom: 24 },
  noteTitle: { color: C.burgundy, fontSize: 13, fontWeight: '900', marginBottom: 8 },
  noteText: { color: '#65585B', fontSize: 11, lineHeight: 20 },
  footer: { alignItems: 'center', paddingTop: 8 },
  footerSub: { color: C.muted, fontSize: 8, letterSpacing: 1.5, marginTop: 5 },
  back: { alignSelf: 'flex-start', marginBottom: 25, paddingVertical: 7, paddingRight: 15 },
  backText: { color: C.burgundy, fontSize: 13, fontWeight: '800' },
  progressCard: { backgroundColor: C.burgundy, borderRadius: 17, padding: 18, marginBottom: 15 },
  progressTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 },
  progressTitle: { color: C.white, fontSize: 13, fontWeight: '800' },
  progressNumber: { color: C.gold, fontSize: 18, fontWeight: '900' },
  progressCaption: { color: C.white, fontSize: 11, marginTop: 10 },
  startDate: { color: '#E8C998', fontSize: 10, marginTop: 6 },
  intentionCard: { backgroundColor: C.soft, borderRadius: 15, padding: 16, marginBottom: 25 },
  goldLabel: { color: C.gold, fontSize: 9, fontWeight: '900', letterSpacing: 1.4, marginBottom: 7 },
  intentionText: { color: C.dark, fontSize: 12, lineHeight: 19 },
  prayerSection: { marginBottom: 10 },
  dayCard: { backgroundColor: C.white, borderRadius: 16, borderWidth: 1, borderColor: C.border, padding: 16, marginBottom: 13 },
  dayCardNext: { borderColor: C.gold, borderWidth: 1.5 },
  dayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 },
  dayHeading: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  dayNumber: { color: C.gold, fontSize: 21, fontWeight: '900' },
  dayTitle: { color: C.dark, fontSize: 13, fontWeight: '900' },
  dayStatus: { color: C.muted, fontSize: 9, marginTop: 3 },
  completeButton: { borderWidth: 1, borderColor: C.burgundy, borderRadius: 20, paddingHorizontal: 11, paddingVertical: 7 },
  completeButtonDone: { backgroundColor: C.burgundy },
  completeText: { color: C.burgundy, fontSize: 9, fontWeight: '800' },
  completeTextDone: { color: C.white },
  prayerLabel: { color: C.gold, fontSize: 9, fontWeight: '900', letterSpacing: 1.2, marginTop: 12, marginBottom: 5 },
  prayerBody: { color: '#51464A', fontSize: 11, lineHeight: 19 },
  reflection: { color: C.burgundy, fontSize: 12, lineHeight: 19, fontWeight: '700' },
  secondaryButton: { borderWidth: 1, borderColor: C.burgundy, borderRadius: 11, padding: 13, alignItems: 'center', marginTop: 5 },
  secondaryButtonText: { color: C.burgundy, fontSize: 11, fontWeight: '800' },
});
