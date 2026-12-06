import React, { useState } from 'react';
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

type Station = {
  number: number;
  title: string;
  scripture: string;
  event: string;
  reflection: string;
  prayer: string;
};

const stations: Station[] = [
  {
    number: 1,
    title: 'Jesus is condemned to death',
    scripture: 'Matthew 27:22–26',
    event: 'Jesus is condemned by Pilate, although no fault deserving death is found in Him.',
    reflection: 'Lord Jesus, You accepted an unjust sentence in silence. Teach us to stand for truth, defend the innocent and refuse to condemn others unfairly.',
    prayer: 'Jesus, innocent Lamb of God, help us choose truth and justice. Amen.',
  },
  {
    number: 2,
    title: 'Jesus takes up His Cross',
    scripture: 'John 19:16–17',
    event: 'Jesus receives the Cross and begins the journey to Calvary.',
    reflection: 'Jesus did not turn away from the Cross. Help us carry our daily responsibilities with patience and unite our difficulties with Your sacrifice.',
    prayer: 'Jesus, give us strength to carry our crosses with faith. Amen.',
  },
  {
    number: 3,
    title: 'Jesus falls for the first time',
    scripture: 'Isaiah 53:4–5',
    event: 'Jesus falls under the weight of the Cross.',
    reflection: 'Lord, when we fall through weakness or sin, do not let us lose hope. Give us the courage to rise and begin again.',
    prayer: 'Jesus, lift us when we fall and lead us back to You. Amen.',
  },
  {
    number: 4,
    title: 'Jesus meets His sorrowful Mother',
    scripture: 'Luke 2:34–35',
    event: 'Mary meets her Son on the way to Calvary and shares in His suffering.',
    reflection: 'Mary remained close to Jesus in His suffering. Help us remain faithful to those who are hurting and offer comfort through our presence.',
    prayer: 'Mary, Mother of Sorrows, pray for us in our trials. Amen.',
  },
  {
    number: 5,
    title: 'Simon of Cyrene helps Jesus',
    scripture: 'Luke 23:26',
    event: 'Simon is compelled to help Jesus carry the Cross.',
    reflection: 'Jesus, teach us to notice the burdens of others. Make us willing to help, even when service is inconvenient.',
    prayer: 'Lord, make us generous helpers to those in need. Amen.',
  },
  {
    number: 6,
    title: 'Veronica wipes the face of Jesus',
    scripture: 'Matthew 25:40',
    event: 'In the traditional devotion, Veronica lovingly wipes the face of Jesus.',
    reflection: 'Every act of compassion offered to another is precious to You. Help us recognise Your presence in the poor, the sick and the forgotten.',
    prayer: 'Jesus, help us serve You in every person we meet. Amen.',
  },
  {
    number: 7,
    title: 'Jesus falls for the second time',
    scripture: 'Lamentations 3:19–23',
    event: 'Jesus falls again beneath the Cross.',
    reflection: 'When our struggles return and our strength seems small, remind us that Your mercy is renewed each morning.',
    prayer: 'Jesus, renew our strength when we are weary. Amen.',
  },
  {
    number: 8,
    title: 'Jesus meets the women of Jerusalem',
    scripture: 'Luke 23:27–31',
    event: 'Jesus speaks to the women who mourn for Him and calls them to deeper conversion.',
    reflection: 'Lord, move us beyond sorrow into genuine conversion. Help us pray for our families, communities and the whole world.',
    prayer: 'Jesus, give us hearts that repent and lives that bear good fruit. Amen.',
  },
  {
    number: 9,
    title: 'Jesus falls for the third time',
    scripture: 'Philippians 2:8',
    event: 'Jesus falls once more as He approaches the place of His crucifixion.',
    reflection: 'Jesus, You embraced the depths of human weakness. Stay with those who feel overwhelmed, abandoned or unable to continue.',
    prayer: 'Lord, remain beside us in our darkest moments. Amen.',
  },
  {
    number: 10,
    title: 'Jesus is stripped of His garments',
    scripture: 'John 19:23–24',
    event: 'The soldiers take Jesus’ garments before His crucifixion.',
    reflection: 'Jesus, You accepted humiliation without hatred. Free us from pride, selfishness and the desire to judge others by outward appearance.',
    prayer: 'Jesus, clothe our hearts with humility and love. Amen.',
  },
  {
    number: 11,
    title: 'Jesus is nailed to the Cross',
    scripture: 'Luke 23:33–34',
    event: 'Jesus is crucified and prays for those who harm Him.',
    reflection: 'Even in suffering, Jesus offers forgiveness. Help us release bitterness and seek reconciliation wherever possible.',
    prayer: 'Crucified Jesus, teach us to forgive as You forgive. Amen.',
  },
  {
    number: 12,
    title: 'Jesus dies on the Cross',
    scripture: 'John 19:28–30',
    event: 'Jesus gives His life for the salvation of the world.',
    reflection: 'Lord Jesus, Your sacrifice reveals the depth of God’s love. Help us live in gratitude and give ourselves in love to others.',
    prayer: 'Jesus, remember us in Your kingdom. Amen.',
  },
  {
    number: 13,
    title: 'Jesus is taken down from the Cross',
    scripture: 'John 19:38–40',
    event: 'Jesus’ body is taken down and received with sorrow by His loved ones.',
    reflection: 'Mary and the disciples remained close in grief. Comfort all who mourn and help us accompany those experiencing loss.',
    prayer: 'Mother of Sorrows, comfort those who grieve. Amen.',
  },
  {
    number: 14,
    title: 'Jesus is laid in the tomb',
    scripture: 'John 19:41–42',
    event: 'Jesus is laid in a tomb. His disciples wait in sorrow and hope.',
    reflection: 'Lord, when life feels like a tomb and hope seems hidden, teach us to wait in faith. Your story does not end in death.',
    prayer: 'Jesus, strengthen our hope in the promise of the Resurrection. Amen.',
  },
];

function StationScreen({
  station,
  onPrevious,
  onNext,
  onBack,
  completed,
  onToggleComplete,
}: {
  station: Station;
  onPrevious: () => void;
  onNext: () => void;
  onBack: () => void;
  completed: boolean;
  onToggleComplete: () => void;
}) {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Pressable onPress={onBack} style={styles.back}>
        <Text style={styles.backText}>‹  All stations</Text>
      </Pressable>

      <Text style={styles.eyebrow}>THE WAY OF THE CROSS</Text>
      <Text style={styles.stationNumber}>STATION {String(station.number).padStart(2, '0')}</Text>
      <Text style={styles.title}>{station.title}</Text>

      <View style={styles.crossCard}>
        <Text style={styles.largeCross}>✝</Text>
        <Text style={styles.crossCaption}>We adore You, O Christ, and we bless You.</Text>
        <Text style={styles.crossResponse}>Because by Your holy Cross, You have redeemed the world.</Text>
      </View>

      <View style={styles.contentCard}>
        <Text style={styles.label}>SCRIPTURE</Text>
        <Text style={styles.scripture}>{station.scripture}</Text>

        <View style={styles.rule} />
        <Text style={styles.label}>THE STATION</Text>
        <Text style={styles.body}>{station.event}</Text>

        <Text style={styles.label}>REFLECTION</Text>
        <Text style={styles.body}>{station.reflection}</Text>

        <Text style={styles.label}>PRAYER</Text>
        <Text style={styles.prayer}>{station.prayer}</Text>
      </View>

      <View style={styles.responseCard}>
        <Text style={styles.responseTitle}>A moment of silence</Text>
        <Text style={styles.responseBody}>
          Pause and bring your personal intentions before the Lord.
        </Text>
        <Text style={styles.responseBody}>
          Our Father · Hail Mary · Glory Be
        </Text>
      </View>

      <Pressable
        onPress={onToggleComplete}
        style={[styles.completeButton, completed && styles.completedButton]}
      >
        <Text style={styles.completeButtonText}>
          {completed ? '✓  Station completed' : 'Mark station as completed'}
        </Text>
      </Pressable>

      <View style={styles.navigation}>
        <Pressable
          onPress={onPrevious}
          disabled={station.number === 1}
          style={[styles.navButton, station.number === 1 && styles.disabled]}
        >
          <Text style={styles.navText}>← Previous</Text>
        </Pressable>
        <Pressable
          onPress={onNext}
          disabled={station.number === 14}
          style={[styles.navButton, styles.nextButton, station.number === 14 && styles.disabled]}
        >
          <Text style={styles.navNextText}>Next station →</Text>
        </Pressable>
      </View>

      <Text style={styles.stationCounter}>
        Station {station.number} of 14
      </Text>
    </ScrollView>
  );
}

export default function StationsScreen() {
  const [current, setCurrent] = useState<number | null>(null);
  const [completed, setCompleted] = useState<number[]>([]);

  const toggleComplete = (number: number) => {
    setCompleted((previous) =>
      previous.includes(number)
        ? previous.filter((item) => item !== number)
        : [...previous, number].sort((a, b) => a - b),
    );
  };

  if (current !== null) {
    return (
      <StationScreen
        station={stations[current - 1]}
        onPrevious={() => setCurrent((value) => Math.max(1, (value || 1) - 1))}
        onNext={() => setCurrent((value) => Math.min(14, (value || 14) + 1))}
        onBack={() => setCurrent(null)}
        completed={completed.includes(current)}
        onToggleComplete={() => toggleComplete(current)}
      />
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
        <Text style={styles.crossSmall}>✝</Text>
      </View>

      <Text style={styles.eyebrow}>PRAY AND MEDITATE</Text>
      <Text style={styles.title}>Stations of the Cross</Text>
      <Text style={styles.intro}>
        Walk with Jesus from His condemnation to His burial. Reflect on His love,
        suffering and sacrifice for the salvation of the world.
      </Text>

      <View style={styles.hero}>
        <Text style={styles.heroCross}>✝</Text>
        <Text style={styles.heroTitle}>In the footsteps of Christ</Text>
        <Text style={styles.heroText}>
          Fourteen moments of prayer and reflection on the Passion of Jesus.
          Take your time at each station.
        </Text>
        <Text style={styles.heroVerse}>“He humbled Himself and became obedient unto death.”</Text>
        <Text style={styles.heroReference}>Philippians 2:8</Text>
      </View>

      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Your journey</Text>
          <Text style={styles.progressCount}>{completed.length}/14</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.trackFill, { width: `${(completed.length / 14) * 100}%` }]} />
        </View>
        <Text style={styles.progressCaption}>
          {completed.length === 14
            ? 'You have completed all fourteen stations.'
            : 'Mark each station as completed as you pray.'}
        </Text>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>The fourteen stations</Text>
        <Text style={styles.goldMark}>✦</Text>
      </View>

      {stations.map((station) => {
        const done = completed.includes(station.number);
        return (
          <Pressable
            key={station.number}
            onPress={() => setCurrent(station.number)}
            style={styles.stationCard}
          >
            <View style={[styles.numberCircle, done && styles.numberDone]}>
              <Text style={[styles.numberText, done && styles.numberTextDone]}>
                {done ? '✓' : station.number}
              </Text>
            </View>
            <View style={styles.stationInfo}>
              <Text style={styles.stationTitle}>{station.title}</Text>
              <Text style={styles.stationScripture}>{station.scripture}</Text>
              <Text style={styles.stationStatus}>
                {done ? 'Completed' : 'Tap to pray and reflect'}
              </Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </Pressable>
        );
      })}

      <View style={styles.closing}>
        <Text style={styles.closingTitle}>Closing prayer</Text>
        <Text style={styles.closingText}>
          Lord Jesus Christ, by Your Passion and Cross You brought salvation to
          the world. Help us carry Your love into our homes, our communities and
          our daily lives. Give comfort to the suffering, hope to the discouraged
          and peace to all who seek You. Amen.
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.crossSmall}>✝</Text>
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
  crossSmall: { color: C.gold, fontSize: 23 },
  eyebrow: { color: C.gold, fontSize: 10, fontWeight: '900', letterSpacing: 2, marginBottom: 8 },
  title: { color: C.burgundy, fontSize: 31, fontWeight: '900', lineHeight: 39, marginBottom: 10 },
  intro: { color: '#75676A', fontSize: 14, lineHeight: 23, marginBottom: 22 },
  hero: { backgroundColor: C.burgundy, borderRadius: 21, padding: 22, marginBottom: 17 },
  heroCross: { color: C.gold, fontSize: 31, marginBottom: 13 },
  heroTitle: { color: C.white, fontSize: 20, fontWeight: '900', marginBottom: 9 },
  heroText: { color: '#F0DFDF', fontSize: 12, lineHeight: 20 },
  heroVerse: { color: '#E8C998', fontSize: 11, fontStyle: 'italic', marginTop: 16 },
  heroReference: { color: '#E8C998', fontSize: 9, marginTop: 5 },
  progressCard: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 15, padding: 16, marginBottom: 27 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 11 },
  progressTitle: { color: C.dark, fontSize: 12, fontWeight: '900' },
  progressCount: { color: C.burgundy, fontSize: 13, fontWeight: '900' },
  track: { height: 7, backgroundColor: '#EDE5DE', borderRadius: 8, overflow: 'hidden' },
  trackFill: { height: 7, backgroundColor: C.gold, borderRadius: 8 },
  progressCaption: { color: C.muted, fontSize: 10, marginTop: 9 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { color: C.dark, fontSize: 19, fontWeight: '900' },
  goldMark: { color: C.gold, fontSize: 23 },
  stationCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 14, padding: 13, marginBottom: 9 },
  numberCircle: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  numberDone: { backgroundColor: C.burgundy },
  numberText: { color: C.burgundy, fontSize: 13, fontWeight: '900' },
  numberTextDone: { color: C.white },
  stationInfo: { flex: 1 },
  stationTitle: { color: C.dark, fontSize: 12, fontWeight: '900', lineHeight: 17 },
  stationScripture: { color: C.gold, fontSize: 10, marginTop: 4 },
  stationStatus: { color: C.muted, fontSize: 9, marginTop: 4 },
  arrow: { color: C.gold, fontSize: 25, paddingHorizontal: 5 },
  closing: { backgroundColor: C.soft, borderRadius: 16, padding: 18, marginTop: 18, marginBottom: 25 },
  closingTitle: { color: C.burgundy, fontSize: 14, fontWeight: '900', marginBottom: 8 },
  closingText: { color: '#65585B', fontSize: 11, lineHeight: 20 },
  footer: { alignItems: 'center', paddingTop: 8 },
  footerSub: { color: C.muted, fontSize: 8, letterSpacing: 1.5, marginTop: 5 },
  back: { alignSelf: 'flex-start', marginBottom: 24, paddingVertical: 7, paddingRight: 15 },
  backText: { color: C.burgundy, fontSize: 13, fontWeight: '800' },
  stationNumber: { color: C.gold, fontSize: 11, fontWeight: '900', letterSpacing: 2, marginBottom: 7 },
  crossCard: { backgroundColor: C.burgundy, borderRadius: 19, padding: 22, alignItems: 'center', marginBottom: 15 },
  largeCross: { color: C.gold, fontSize: 45, marginBottom: 13 },
  crossCaption: { color: C.white, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  crossResponse: { color: '#E8C998', fontSize: 11, lineHeight: 19, textAlign: 'center', marginTop: 6 },
  contentCard: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 17, padding: 19, marginBottom: 13 },
  label: { color: C.gold, fontSize: 9, fontWeight: '900', letterSpacing: 1.3, marginTop: 13, marginBottom: 6 },
  scripture: { color: C.burgundy, fontSize: 14, fontWeight: '900' },
  rule: { height: 1, backgroundColor: C.border, marginTop: 15 },
  body: { color: '#51464A', fontSize: 12, lineHeight: 21 },
  prayer: { color: C.burgundy, fontSize: 12, lineHeight: 21, fontStyle: 'italic' },
  responseCard: { backgroundColor: C.soft, borderRadius: 15, padding: 16, marginBottom: 13 },
  responseTitle: { color: C.burgundy, fontSize: 13, fontWeight: '900', marginBottom: 6 },
  responseBody: { color: '#65585B', fontSize: 11, lineHeight: 19, marginTop: 4 },
  completeButton: { backgroundColor: C.burgundy, borderRadius: 11, padding: 14, alignItems: 'center', marginBottom: 13 },
  completedButton: { backgroundColor: '#47664E' },
  completeButtonText: { color: C.white, fontSize: 11, fontWeight: '900' },
  navigation: { flexDirection: 'row', gap: 10 },
  navButton: { flex: 1, borderWidth: 1, borderColor: C.burgundy, borderRadius: 10, padding: 12, alignItems: 'center' },
  nextButton: { backgroundColor: C.burgundy },
  navText: { color: C.burgundy, fontSize: 10, fontWeight: '800' },
  navNextText: { color: C.white, fontSize: 10, fontWeight: '800' },
  disabled: { opacity: 0.3 },
  stationCounter: { color: C.muted, textAlign: 'center', fontSize: 10, marginTop: 13 },
});
