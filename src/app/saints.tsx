import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getLiturgicalDay, getLocalDateString} from '../lib/liturgical-calendar';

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

type Saint = {
  name: string;
  feast: string;
  date: string;
  title: string;
  patronage: string;
  biography: string;
  prayer: string;
};

const saints: Saint[] = [
  {
    name: 'Saint Mary, Mother of God',
    feast: 'January 1',
    date: '01-01',
    title: 'Mother of God',
    patronage: 'Mothers and the universal Church',
    biography: 'The Blessed Virgin Mary is the Mother of Jesus Christ, the Son of God. Catholics honour her as the greatest of the saints and a model of faith, obedience and love.',
    prayer: 'Holy Mary, Mother of God, pray for us.',
  },
  {
    name: 'Saint Thomas Aquinas',
    feast: 'January 28',
    date: '01-28',
    title: 'Doctor of the Church',
    patronage: 'Students, schools and Catholic education',
    biography: 'A Dominican priest and theologian whose writings helped shape Catholic theology. His work joined faith and reason in the search for truth.',
    prayer: 'Saint Thomas Aquinas, guide us in the pursuit of wisdom.',
  },
  {
    name: 'Saint Joseph',
    feast: 'March 19',
    date: '03-19',
    title: 'Spouse of the Blessed Virgin Mary',
    patronage: 'Workers, fathers and families',
    biography: 'The foster father of Jesus and husband of Mary. He is honoured for his quiet strength, obedience, humility and faithful care of the Holy Family.',
    prayer: 'Saint Joseph, pray for our families and our work.',
  },
  {
    name: 'Saint Patrick',
    feast: 'March 17',
    date: '03-17',
    title: 'Bishop and missionary',
    patronage: 'Ireland and missionaries',
    biography: 'A missionary bishop associated with the spread of Christianity in Ireland. His life is remembered for courage, prayer and evangelisation.',
    prayer: 'Saint Patrick, pray that we may be strong in faith.',
  },
  {
    name: 'Saint Catherine of Siena',
    feast: 'April 29',
    date: '04-29',
    title: 'Doctor of the Church',
    patronage: 'Nurses and those seeking spiritual guidance',
    biography: 'A Dominican tertiary, mystic and spiritual writer who served the poor and urged renewal in the Church.',
    prayer: 'Saint Catherine, help us love Christ with courage.',
  },
  {
    name: 'Saint Joseph the Worker',
    feast: 'May 1',
    date: '05-01',
    title: 'Worker',
    patronage: 'Workers and labourers',
    biography: 'The Church honours Saint Joseph as a model of dignity in work, reminding Christians that ordinary labour can be offered to God.',
    prayer: 'Saint Joseph the Worker, pray for all who seek employment.',
  },
  {
    name: 'Saint Anthony of Padua',
    feast: 'June 13',
    date: '06-13',
    title: 'Priest and Doctor of the Church',
    patronage: 'Lost items and the poor',
    biography: 'A Franciscan friar and gifted preacher known for his deep knowledge of Scripture and care for people in need.',
    prayer: 'Saint Anthony, help us seek what is good and true.',
  },
  {
    name: 'Saint Peter and Saint Paul',
    feast: 'June 29',
    date: '06-29',
    title: 'Apostles',
    patronage: 'The Church and Christian unity',
    biography: 'Peter, entrusted with a special pastoral mission by Christ, and Paul, apostle to the nations, are foundational witnesses of the early Church.',
    prayer: 'Saints Peter and Paul, strengthen the Church in faith.',
  },
  {
    name: 'Saint Benedict',
    feast: 'July 11',
    date: '07-11',
    title: 'Abbot',
    patronage: 'Europe, monks and students',
    biography: 'The father of Western monasticism. His Rule shaped generations of religious life through prayer, work, hospitality and community.',
    prayer: 'Saint Benedict, teach us to seek God in all things.',
  },
  {
    name: 'Saint Monica',
    feast: 'August 27',
    date: '08-27',
    title: 'Mother',
    patronage: 'Mothers and those praying for family members',
    biography: 'Remembered for years of patient prayer for her son Augustine, she is an example of perseverance, hope and maternal love.',
    prayer: 'Saint Monica, pray for families and those who have wandered from faith.',
  },
  {
    name: 'Saint Teresa of Calcutta',
    feast: 'September 5',
    date: '09-05',
    title: 'Virgin',
    patronage: 'The poor and those in need',
    biography: 'Founder of the Missionaries of Charity, she devoted her life to serving people who were poor, sick, abandoned and dying.',
    prayer: 'Saint Teresa, help us recognise Christ in those we serve.',
  },
  {
    name: 'Saint Francis of Assisi',
    feast: 'October 4',
    date: '10-04',
    title: 'Religious',
    patronage: 'Animals, ecology and peace',
    biography: 'Founder of the Franciscan movement, known for poverty, simplicity, peace and love for all creation.',
    prayer: 'Saint Francis, make us instruments of peace.',
  },
  {
    name: 'Saint Luke the Evangelist',
    feast: 'October 18',
    date: '10-18',
    title: 'Evangelist',
    patronage: 'Physicians and artists',
    biography: 'Traditionally identified as the author of the Gospel according to Luke and the Acts of the Apostles. His writings emphasise mercy and the universal mission of Christ.',
    prayer: 'Saint Luke, help us proclaim the mercy of Christ.',
  },
  {
    name: 'Saint Cecilia',
    feast: 'November 22',
    date: '11-22',
    title: 'Virgin and Martyr',
    patronage: 'Musicians and sacred music',
    biography: 'An early Christian martyr honoured for her steadfast faith. She is especially associated with sacred music and the praise of God.',
    prayer: 'Saint Cecilia, pray for all who serve God through music.',
  },
  {
    name: 'Saint Andrew the Apostle',
    feast: 'November 30',
    date: '11-30',
    title: 'Apostle',
    patronage: 'Fishermen and Scotland',
    biography: 'One of the first disciples called by Jesus. Andrew brought his brother Simon Peter to meet the Lord.',
    prayer: 'Saint Andrew, lead others to meet Christ.',
  },
  {
    name: 'Saint Nicholas',
    feast: 'December 6',
    date: '12-06',
    title: 'Bishop',
    patronage: 'Children, sailors and those in need',
    biography: 'An early bishop remembered for generosity and care for the vulnerable. His witness helped inspire traditions of charitable giving.',
    prayer: 'Saint Nicholas, teach us generosity and compassion.',
  },
  {
    name: 'Saint Lucy',
    feast: 'December 13',
    date: '12-13',
    title: 'Virgin and Martyr',
    patronage: 'The blind and those with eye conditions',
    biography: 'An early Christian martyr whose witness is associated with courage, purity and fidelity to Christ.',
    prayer: 'Saint Lucy, help us walk in the light of Christ.',
  },
  {
    name: 'Saint Stephen',
    feast: 'December 26',
    date: '12-26',
    title: 'First Martyr',
    patronage: 'Deacons and stoneworkers',
    biography: 'One of the first deacons of the Church and the first Christian martyr. He remained faithful to Christ even in the face of persecution.',
    prayer: 'Saint Stephen, pray that we may remain faithful to Christ.',
  },
];

const months = [
  'All months','January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

function getName(item: any): string {
  if (typeof item === 'string') return item;
  return item?.name || item?.title || item?.celebration || item?.label || 'Celebration';
}

export default function SaintsScreen() {
  const [query, setQuery] = useState('');
  const [month, setMonth] = useState('All months');
  const [selected, setSelected] = useState<Saint | null>(null);
  const [today, setToday] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getLiturgicalDay(getLocalDateString(new Date()))
      .then((result: any) => {
        if (active) setToday(result);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return saints.filter((saint) => {
      const matchesQuery =
        !q ||
        saint.name.toLowerCase().includes(q) ||
        saint.title.toLowerCase().includes(q) ||
        saint.patronage.toLowerCase().includes(q);

      const matchesMonth =
        month === 'All months' ||
        saint.feast.toLowerCase().startsWith(month.toLowerCase());

      return matchesQuery && matchesMonth;
    });
  }, [query, month]);

  const celebrations = [
    ...(Array.isArray(today?.optional) ? today.optional : []),
    ...(Array.isArray(today?.remembered) ? today.remembered : []),
  ];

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

      <Text style={styles.eyebrow}>WITNESSES OF CHRIST</Text>
      <Text style={styles.title}>Saints & Feast Days</Text>
      <Text style={styles.intro}>
        Discover the lives of holy men and women whose faith continues to inspire the Church.
      </Text>

      <View style={styles.todayCard}>
        <Text style={styles.goldLabel}>TODAY IN THE CHURCH</Text>
        {loading ? (
          <ActivityIndicator color={C.gold} />
        ) : (
          <>
            <Text style={styles.todayDate}>
              {today?.longDate || new Date().toDateString()}
            </Text>
            <Text style={styles.todayName}>
              {today?.name || 'Daily Catholic celebration'}
            </Text>
            {!!today?.rank && (
              <Text style={styles.todayRank}>{today.rank}</Text>
            )}
            {!!today?.seasonLabel && (
              <Text style={styles.todayRank}>{today.seasonLabel}</Text>
            )}
          </>
        )}

        {celebrations.length > 0 && (
          <View style={styles.celebrations}>
            <Text style={styles.celebrationHeading}>Other celebrations</Text>
            {celebrations.map((item: any, index: number) => (
              <Text key={index} style={styles.celebrationItem}>
                • {getName(item)}
              </Text>
            ))}
          </View>
        )}

        <Text style={styles.todayNote}>
          The liturgical calendar may vary by country, diocese and religious community.
        </Text>
      </View>

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Discover the saints</Text>
          <Text style={styles.muted}>A growing collection of Catholic witnesses</Text>
        </View>
        <Text style={styles.star}>✦</Text>
      </View>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search saints, titles or patronage"
        placeholderTextColor={C.muted}
        style={styles.search}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.months}
      >
        {months.map((item) => (
          <Pressable
            key={item}
            onPress={() => setMonth(item)}
            style={[
              styles.monthChip,
              month === item && styles.monthChipActive,
            ]}
          >
            <Text
              style={[
                styles.monthText,
                month === item && styles.monthTextActive,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <Text style={styles.results}>
        {filtered.length} {filtered.length === 1 ? 'SAINT' : 'SAINTS'}
      </Text>

      {filtered.map((saint) => (
        <Pressable
          key={saint.name}
          onPress={() => setSelected(selected?.name === saint.name ? null : saint)}
          style={styles.saintCard}
        >
          <View style={styles.saintTop}>
            <View style={styles.saintIcon}>
              <Text style={styles.saintCross}>✝</Text>
            </View>
            <View style={styles.saintMain}>
              <Text style={styles.saintName}>{saint.name}</Text>
              <Text style={styles.saintTitle}>{saint.title}</Text>
              <Text style={styles.saintFeast}>Feast day: {saint.feast}</Text>
            </View>
            <Text style={styles.expand}>
              {selected?.name === saint.name ? '−' : '+'}
            </Text>
          </View>

          {selected?.name === saint.name && (
            <View style={styles.details}>
              <View style={styles.detailRule} />
              <Text style={styles.detailLabel}>ABOUT</Text>
              <Text style={styles.biography}>{saint.biography}</Text>
              <Text style={styles.detailLabel}>PATRONAGE</Text>
              <Text style={styles.detailText}>{saint.patronage}</Text>
              <Text style={styles.detailLabel}>A SHORT PRAYER</Text>
              <Text style={styles.prayer}>{saint.prayer}</Text>
            </View>
          )}
        </Pressable>
      ))}

      {filtered.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No saints found</Text>
          <Text style={styles.muted}>Try another name or choose a different month.</Text>
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.infoTitle}>About this directory</Text>
        <Text style={styles.infoText}>
          This is an initial selection of saints, not a complete Roman Martyrology.
          Feast dates shown are general Roman Calendar dates. Local calendars may
          celebrate some saints on different dates or with different ranks.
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
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  brand: { color: C.burgundy, fontSize: 11, fontWeight: '900', letterSpacing: 2.5 },
  cross: { color: C.gold, fontSize: 23 },
  eyebrow: { color: C.gold, fontSize: 10, fontWeight: '900', letterSpacing: 2, marginBottom: 8 },
  title: { color: C.burgundy, fontSize: 33, fontWeight: '900', marginBottom: 9 },
  intro: { color: '#75676A', fontSize: 14, lineHeight: 23, marginBottom: 23 },
  todayCard: { backgroundColor: C.burgundy, borderRadius: 21, padding: 21, marginBottom: 30 },
  goldLabel: { color: C.gold, fontSize: 9, fontWeight: '900', letterSpacing: 1.5, marginBottom: 10 },
  todayDate: { color: '#F3DDBB', fontSize: 11, marginBottom: 8 },
  todayName: { color: C.white, fontSize: 21, fontWeight: '900', lineHeight: 28 },
  todayRank: { color: '#E5C9C5', fontSize: 11, marginTop: 6 },
  celebrations: { borderTopWidth: 1, borderTopColor: 'rgba(196,154,88,0.4)', marginTop: 17, paddingTop: 14 },
  celebrationHeading: { color: C.gold, fontSize: 10, fontWeight: '900', marginBottom: 8 },
  celebrationItem: { color: C.white, fontSize: 12, lineHeight: 21 },
  todayNote: { color: '#E5C9C5', fontSize: 9, lineHeight: 15, marginTop: 14 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { color: C.dark, fontSize: 20, fontWeight: '900' },
  muted: { color: C.muted, fontSize: 10, lineHeight: 16, marginTop: 5 },
  star: { color: C.gold, fontSize: 24 },
  search: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 11, padding: 14, color: C.dark, fontSize: 12, marginBottom: 12 },
  months: { gap: 8, paddingBottom: 13 },
  monthChip: { borderWidth: 1, borderColor: C.border, backgroundColor: C.white, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 9 },
  monthChipActive: { backgroundColor: C.burgundy, borderColor: C.burgundy },
  monthText: { color: C.muted, fontSize: 10, fontWeight: '700' },
  monthTextActive: { color: C.white },
  results: { color: C.gold, fontSize: 9, fontWeight: '900', letterSpacing: 1.3, marginBottom: 10, marginTop: 4 },
  saintCard: { backgroundColor: C.white, borderRadius: 16, borderWidth: 1, borderColor: C.border, padding: 15, marginBottom: 11 },
  saintTop: { flexDirection: 'row', alignItems: 'center' },
  saintIcon: { width: 43, height: 43, borderRadius: 14, backgroundColor: C.soft, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  saintCross: { color: C.gold, fontSize: 21 },
  saintMain: { flex: 1 },
  saintName: { color: C.dark, fontSize: 13, fontWeight: '900', marginBottom: 4 },
  saintTitle: { color: C.muted, fontSize: 10 },
  saintFeast: { color: C.burgundy, fontSize: 10, fontWeight: '800', marginTop: 5 },
  expand: { color: C.gold, fontSize: 22, paddingHorizontal: 5 },
  details: { marginTop: 14 },
  detailRule: { height: 1, backgroundColor: C.border, marginBottom: 14 },
  detailLabel: { color: C.gold, fontSize: 9, fontWeight: '900', letterSpacing: 1.2, marginTop: 9, marginBottom: 5 },
  biography: { color: '#51464A', fontSize: 12, lineHeight: 20 },
  detailText: { color: '#51464A', fontSize: 12, lineHeight: 19 },
  prayer: { color: C.burgundy, fontSize: 12, lineHeight: 20, fontStyle: 'italic' },
  empty: { backgroundColor: C.white, borderRadius: 15, padding: 22, alignItems: 'center' },
  emptyTitle: { color: C.burgundy, fontSize: 15, fontWeight: '900' },
  info: { backgroundColor: C.soft, borderRadius: 16, padding: 17, marginTop: 15, marginBottom: 25 },
  infoTitle: { color: C.burgundy, fontSize: 13, fontWeight: '800', marginBottom: 6 },
  infoText: { color: '#65585B', fontSize: 11, lineHeight: 18 },
  footer: { alignItems: 'center', paddingTop: 10 },
  footerSub: { color: C.muted, fontSize: 8, letterSpacing: 1.5, marginTop: 5 },
});
