import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, Link } from 'expo-router';

const content: Record<string, { title: string; subtitle: string; description: string }> = {
  mass: {
    title: 'Holy Mass',
    subtitle: 'THE CELEBRATION OF THE EUCHARIST',
    description: 'Discover authorised Catholic Mass broadcasts, recorded celebrations, homilies and international Catholic broadcasters.',
  },
  radio: {
    title: 'Catholic Radio',
    subtitle: 'FAITH THROUGH SOUND',
    description: 'A home for Catholic radio stations, live audio, prayers, spiritual discussions and faith formation programmes.',
  },
  calendar: {
    title: 'Liturgical Calendar',
    subtitle: 'THE LIFE OF THE CHURCH',
    description: 'Explore the Church year, liturgical seasons, solemnities, feasts, memorials and celebrations around the world.',
  },
  prayers: {
    title: 'Daily Prayers',
    subtitle: 'BEGIN AND END EACH DAY WITH GOD',
    description: 'A growing collection of traditional Catholic prayers, morning offerings, evening prayers and daily devotions.',
  },
  rosary: {
    title: 'Holy Rosary',
    subtitle: 'MEDITATE ON THE MYSTERIES',
    description: 'Pray the Joyful, Sorrowful, Glorious and Luminous Mysteries with guided prayer and audio.',
  },
  'divine-mercy': {
    title: 'Divine Mercy',
    subtitle: 'JESUS, I TRUST IN YOU',
    description: 'The Divine Mercy Chaplet, prayers, reflections and devotional resources.',
  },
  novenas: {
    title: 'Novenas',
    subtitle: 'NINE DAYS OF PRAYER',
    description: 'Discover Catholic novenas, daily prayer schedules and devotion guides.',
  },
  stations: {
    title: 'Stations of the Cross',
    subtitle: 'WALK WITH CHRIST',
    description: 'Pray and meditate on the Passion of Jesus through the fourteen Stations of the Cross.',
  },
  bible: {
    title: 'Bible & Readings',
    subtitle: 'GROW IN THE WORD OF GOD',
    description: 'Daily Catholic readings, Psalms, Gospel passages and Scripture reflections.',
  },
  saints: {
    title: 'Saints',
    subtitle: 'WITNESSES OF FAITH',
    description: 'Discover the lives, writings, feast days and spiritual legacy of Catholic saints.',
  },
  teachings: {
    title: 'Catholic Teachings',
    subtitle: 'UNDERSTAND THE CATHOLIC FAITH',
    description: 'Explore Catholic doctrine, Catechism, formation resources and teachings of the Church.',
  },
  audio: {
    title: 'Catholic Audio',
    subtitle: 'LISTEN AND GROW IN FAITH',
    description: 'A library for Catholic sermons, reflections, teachings, prayers and spiritual talks.',
  },
  intentions: {
    title: 'Prayer Intentions',
    subtitle: 'LET US PRAY FOR ONE ANOTHER',
    description: 'A place to share prayer intentions and join others in prayer.',
  },
  events: {
    title: 'Catholic Events',
    subtitle: 'BE PART OF CHURCH LIFE',
    description: 'Discover Catholic celebrations, retreats, conferences, pilgrimages and community events.',
  },
  news: {
    title: 'Church News',
    subtitle: 'CONNECTED TO THE UNIVERSAL CHURCH',
    description: 'Follow verified updates from the Vatican, dioceses and Catholic communities.',
  },
};

export default function SectionScreen() {
  const { section } = useLocalSearchParams<{ section: string }>();
  const item = content[section ?? ''];

  if (!item) {
    return (
      <View style={styles.page}>
        <Text style={styles.title}>Section not found</Text>
        <Link href="/explore" style={styles.link}>Return to Explore</Link>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: item.title }} />
      <ScrollView style={styles.page} contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>{item.subtitle}</Text>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.description}>{item.description}</Text>
        </View>
        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Welcome to {item.title}</Text>
          <Text style={styles.panelText}>
            This section is part of the Catholic Life platform. Its content,
            media, schedules and services will be managed through the central
            Catholic Life content system.
          </Text>
          <Text style={styles.panelText}>
            Verified resources and authorised broadcasts will be added here
            as the service integrations are completed.
          </Text>
        </View>
        <Link href="/explore" style={styles.link}>← Explore Catholic Life</Link>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F8F4EE' },
  content: { paddingBottom: 145 },
  hero: { backgroundColor: '#35121F', padding: 38, paddingVertical: 62, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  eyebrow: { color: '#C49A58', fontSize: 11, fontWeight: '800', letterSpacing: 1.6 },
  title: { color: '#FFFFFF', fontSize: 40, fontWeight: '900', marginTop: 14, letterSpacing: -1 },
  description: { color: '#E9DDE0', fontSize: 15, lineHeight: 25, marginTop: 14, maxWidth: 650 },
  panel: {
    backgroundColor: '#FFFFFF',
    borderColor: '#EDE5E0',
    borderWidth: 1,
    borderRadius: 20,
    padding: 27,
    margin: 24,
    maxWidth: 850,
    alignSelf: 'center',
    width: '90%',
  },
  panelTitle: { color: '#28151D', fontSize: 20, fontWeight: '700', marginBottom: 12 },
  panelText: { color: '#81777A', fontSize: 14, lineHeight: 23, marginBottom: 12 },
  link: { color: '#641D32', fontSize: 14, fontWeight: '700', marginHorizontal: 28, marginTop: 10 },
});
