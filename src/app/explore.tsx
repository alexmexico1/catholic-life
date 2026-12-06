import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

const C = {
  burgundy: '#641D32',
  gold: '#C49A58',
  dark: '#28151D',
  muted: '#77716E',
  cream: '#FAF7F2',
  white: '#FFFFFF',
  border: '#E9E3DC',
};

const sections = [
  {
    heading: 'WORSHIP & CELEBRATION',
    items: [
      { icon: '✝', title: 'Holy Mass', description: 'Catholic Mass broadcasts and recorded celebrations', slug: 'mass' },
      { icon: '◉', title: 'Catholic Radio', description: 'Listen to Catholic radio and faith programmes', slug: 'radio' },
      { icon: '☼', title: 'Daily Prayers', description: 'Begin and end your day with God', slug: 'prayers' },
    ],
  },
  {
    heading: 'PRAYER & DEVOTION',
    items: [
      { icon: '✧', title: 'Holy Rosary', description: 'Pray the mysteries of the Rosary', slug: 'rosary' },
      { icon: '♡', title: 'Divine Mercy', description: 'The Chaplet and devotions', slug: 'divine-mercy' },
      { icon: '✦', title: 'Novenas', description: 'Pray with the Church through novenas', slug: 'novenas' },
      { icon: '✥', title: 'Stations of the Cross', description: 'Walk with Christ through His Passion', slug: 'stations' },
    ],
  },
  {
    heading: 'SCRIPTURE & FORMATION',
    items: [
      { icon: '▤', title: 'Bible & Readings', description: 'Grow through Sacred Scripture', slug: 'bible' },
      { icon: '☷', title: 'Saints & Feasts', description: 'Discover the saints and the Church year', slug: 'saints' },
      { icon: '✧', title: 'Catholic Teachings', description: 'Explore the Catholic faith and its teachings', slug: 'teachings' },
      { icon: '♫', title: 'Catholic Audio', description: 'Listen to reflections and Catholic programmes', slug: 'audio' },
    ],
  },
  {
    heading: 'COMMUNITY & CHURCH LIFE',
    items: [
      { icon: '♡', title: 'Prayer Intentions', description: 'Share intentions and pray for others', slug: 'intentions' },
      { icon: '▦', title: 'Catholic Events', description: 'Discover celebrations and events worldwide', slug: 'events' },
      { icon: '◉', title: 'Church News', description: 'Follow news from the Catholic Church', slug: 'news' },
    ],
  },
];

export default function ExploreScreen() {
  const { width } = useWindowDimensions();
  const columns = width >= 1000 ? 3 : width >= 650 ? 2 : 1;
  const gap = 16;
  const horizontalPadding = width >= 900 ? 44 : 22;
  const cardWidth =
    columns === 1 ? '100%' :
    columns === 2 ? '48%' : '31.5%';

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={[styles.page, { paddingHorizontal: horizontalPadding }]}>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>YOUR SPIRITUAL LIFE</Text>
          <Text style={styles.title}>Faith, every day</Text>
          <Text style={styles.intro}>
            Discover prayer, worship, Scripture and the life of the worldwide Catholic Church.
          </Text>
        </View>

        {sections.map((section) => (
          <View key={section.heading} style={styles.section}>
            <Text style={styles.sectionHeading}>{section.heading}</Text>
            <View style={[styles.grid, { gap }]}>
              {section.items.map((item) => (
                <View
                  key={item.slug}
                  style={[styles.card, { width: cardWidth as any }]}
                >
                  <View style={styles.iconBox}>
                    <Text style={styles.icon}>{item.icon}</Text>
                  </View>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.description}>{item.description}</Text>
                  <Link href={`/${item.slug}` as any} style={styles.link}>
                    Explore <Text style={styles.arrow}>→</Text>
                  </Link>
                </View>
              ))}
            </View>
          </View>
        ))}

        <View style={styles.calendar}>
          <Text style={styles.calendarEyebrow}>THE LITURGICAL YEAR</Text>
          <Text style={styles.calendarTitle}>Walk through the Church year</Text>
          <Text style={styles.calendarText}>
            Discover feast days, saints, solemnities and the seasons of the Church.
          </Text>
          <Link href="/calendar" style={styles.calendarLink}>
            OPEN LITURGICAL CALENDAR →
          </Link>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerBrand}>CATHOLIC LIFE</Text>
          <Text style={styles.footerText}>FAITH. PRAYER. COMMUNITY.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.cream },
  page: { paddingTop: 28, paddingBottom: 145, maxWidth: 1180, width: '100%', alignSelf: 'center' },
  heading: { marginBottom: 30, padding: 25, borderRadius: 22, backgroundColor: '#F0E7DD', borderWidth: 1, borderColor: '#E6D9CC' },
  eyebrow: { color: C.gold, fontSize: 10, fontWeight: '900', letterSpacing: 2 },
  title: { color: C.dark, fontSize: 34, fontWeight: '900', marginTop: 9, letterSpacing: -0.8 },
  intro: { color: C.muted, fontSize: 14, lineHeight: 23, marginTop: 10, maxWidth: 680 },
  section: { marginBottom: 34 },
  sectionHeading: { color: C.gold, fontSize: 10, fontWeight: '900', letterSpacing: 1.8, marginBottom: 13 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  card: {
    minHeight: 205,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 20,
    padding: 21,
    shadowColor: '#28151D', shadowOpacity: 0.035, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
    justifyContent: 'flex-start',
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: C.cream,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  icon: { color: C.gold, fontSize: 22 },
  cardTitle: { color: C.dark, fontSize: 16, fontWeight: '800', lineHeight: 22 },
  description: { color: C.muted, fontSize: 12, lineHeight: 19, marginTop: 7, flexGrow: 1 },
  link: { color: C.burgundy, fontSize: 11, fontWeight: '900', marginTop: 17 },
  arrow: { fontSize: 14 },
  calendar: { backgroundColor: '#35121F', borderRadius: 22, padding: 27, marginTop: 5 },
  calendarEyebrow: { color: '#E9CFA7', fontSize: 10, fontWeight: '900', letterSpacing: 1.8 },
  calendarTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '900', marginTop: 9 },
  calendarText: { color: '#E9DDE0', fontSize: 13, lineHeight: 21, marginTop: 7 },
  calendarLink: { color: '#E9CFA7', fontSize: 11, fontWeight: '900', marginTop: 17 },
  footer: { alignItems: 'center', paddingTop: 38 },
  footerBrand: { color: C.burgundy, fontSize: 12, fontWeight: '900', letterSpacing: 2 },
  footerText: { color: C.muted, fontSize: 10, marginTop: 6, letterSpacing: 1 },
});
