import React, { useMemo, useState } from 'react';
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

type EventItem = {
  id: number;
  title: string;
  category: string;
  date: string;
  time: string;
  location: string;
  description: string;
  icon: string;
  featured?: boolean;
};

const eventData: EventItem[] = [
  {
    id: 1,
    title: 'Sunday Holy Mass',
    category: 'Holy Mass',
    date: 'Every Sunday',
    time: 'Check your local parish schedule',
    location: 'Your local Catholic parish',
    description: 'Gather with the Catholic community to celebrate the Eucharist.',
    icon: '✝',
    featured: true,
  },
  {
    id: 2,
    title: 'Eucharistic Adoration',
    category: 'Adoration',
    date: 'Weekly',
    time: 'Confirm with your parish',
    location: 'Parish chapel',
    description: 'Spend quiet time in prayer before the Blessed Sacrament.',
    icon: '◉',
  },
  {
    id: 3,
    title: 'Parish Bible Study',
    category: 'Formation',
    date: 'Weekly',
    time: 'Ask your parish for details',
    location: 'Parish meeting room',
    description: 'Grow in knowledge of Scripture through guided reflection and discussion.',
    icon: '▤',
  },
  {
    id: 4,
    title: 'Youth Fellowship',
    category: 'Youth',
    date: 'Monthly',
    time: 'To be announced locally',
    location: 'Parish youth centre',
    description: 'Faith, friendship, service and fellowship for young Catholics.',
    icon: '♡',
  },
  {
    id: 5,
    title: 'Catholic Retreat Day',
    category: 'Retreats',
    date: 'Date to be announced',
    time: 'Details pending',
    location: 'Retreat centre',
    description: 'A day for prayer, reflection, spiritual renewal and silence.',
    icon: '☼',
  },
  {
    id: 6,
    title: 'Catholic Conference',
    category: 'Conferences',
    date: 'Date to be announced',
    time: 'Details pending',
    location: 'Venue to be confirmed',
    description: 'A gathering for learning, worship, fellowship and sharing the faith.',
    icon: '✧',
  },
];

const categories = [
  'All',
  'Holy Mass',
  'Adoration',
  'Formation',
  'Youth',
  'Retreats',
  'Conferences',
];

export default function EventsScreen() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [savedEvents, setSavedEvents] = useState<number[]>([]);
  const [expandedEvent, setExpandedEvent] = useState<number | null>(null);

  const filteredEvents = useMemo(
    () =>
      eventData.filter(
        (event) =>
          selectedCategory === 'All' ||
          event.category === selectedCategory,
      ),
    [selectedCategory],
  );

  const toggleSave = (id: number) => {
    setSavedEvents((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.top}>
        <View>
          <Text style={styles.brand}>CATHOLIC LIFE</Text>
          <Text style={styles.topSub}>FAITH · PRAYER · COMMUNITY</Text>
        </View>
        <Text style={styles.cross}>✝</Text>
      </View>

      <Text style={styles.eyebrow}>GROW TOGETHER IN FAITH</Text>
      <Text style={styles.title}>Events & Community</Text>
      <Text style={styles.intro}>
        Discover opportunities to worship, learn, serve and connect with
        Catholic communities around the world.
      </Text>

      <View style={styles.hero}>
        <Text style={styles.heroIcon}>✝</Text>
        <Text style={styles.heroTitle}>Faith is lived together</Text>
        <Text style={styles.heroText}>
          From parish celebrations to retreats and youth gatherings, stay
          connected with the life of the Church.
        </Text>
        <View style={styles.heroTags}>
          <Text style={styles.heroTag}>WORSHIP</Text>
          <Text style={styles.heroTag}>FELLOWSHIP</Text>
          <Text style={styles.heroTag}>FORMATION</Text>
        </View>
      </View>

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>About these event listings</Text>
        <Text style={styles.noticeText}>
          These are demonstration listings to preview the app. They are not
          confirmed event announcements. Check with your parish or event
          organiser for actual dates, times, venues and availability.
        </Text>
      </View>

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Explore activities</Text>
          <Text style={styles.sectionSub}>Find a way to participate</Text>
        </View>
        <Text style={styles.eventCount}>{filteredEvents.length} listings</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {categories.map((category) => (
          <Pressable
            key={category}
            onPress={() => setSelectedCategory(category)}
            style={[
              styles.filter,
              selectedCategory === category && styles.filterActive,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                selectedCategory === category && styles.filterTextActive,
              ]}
            >
              {category}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {filteredEvents.map((event) => {
        const isSaved = savedEvents.includes(event.id);
        const isExpanded = expandedEvent === event.id;

        return (
          <View key={event.id} style={styles.eventCard}>
            {event.featured && (
              <View style={styles.featuredLabel}>
                <Text style={styles.featuredText}>FEATURED CATEGORY</Text>
              </View>
            )}

            <View style={styles.eventTop}>
              <View style={styles.eventIcon}>
                <Text style={styles.eventIconText}>{event.icon}</Text>
              </View>
              <View style={styles.eventMain}>
                <Text style={styles.eventCategory}>{event.category}</Text>
                <Text style={styles.eventTitle}>{event.title}</Text>
                <Text style={styles.eventDate}>{event.date}</Text>
              </View>
              <Pressable onPress={() => toggleSave(event.id)} style={styles.saveButton}>
                <Text style={styles.saveIcon}>{isSaved ? '★' : '☆'}</Text>
              </Pressable>
            </View>

            <Text style={styles.eventDescription}>{event.description}</Text>

            <View style={styles.eventDetails}>
              <View style={styles.detailRow}>
                <Text style={styles.detailIcon}>◷</Text>
                <Text style={styles.detailText}>{event.time}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailIcon}>⌖</Text>
                <Text style={styles.detailText}>{event.location}</Text>
              </View>
            </View>

            {isExpanded && (
              <View style={styles.expandedInfo}>
                <Text style={styles.expandedTitle}>Before you attend</Text>
                <Text style={styles.expandedText}>
                  Contact the parish or organiser directly to confirm the
                  schedule, registration requirements, accessibility and any
                  changes to the event.
                </Text>
                <Text style={styles.demoLabel}>DEMO LISTING · NOT A VERIFIED EVENT</Text>
              </View>
            )}

            <View style={styles.eventActions}>
              <Pressable
                onPress={() =>
                  setExpandedEvent(isExpanded ? null : event.id)
                }
                style={styles.detailsButton}
              >
                <Text style={styles.detailsButtonText}>
                  {isExpanded ? 'Show less' : 'View details'}
                </Text>
              </Pressable>
              <Text style={styles.savedText}>
                {isSaved ? '★ Saved' : '☆ Save event'}
              </Text>
            </View>
          </View>
        );
      })}

      {filteredEvents.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>✝</Text>
          <Text style={styles.emptyTitle}>No listings in this category</Text>
          <Text style={styles.emptyText}>
            Choose another category to explore activities.
          </Text>
        </View>
      )}

      <View style={styles.parishCard}>
        <Text style={styles.parishIcon}>⌂</Text>
        <Text style={styles.parishTitle}>Your parish, your community</Text>
        <Text style={styles.parishText}>
          Parish schedules and local activities are important parts of Catholic
          life. In a future update, you will be able to find verified parishes,
          Mass times, adoration schedules and community announcements by
          location.
        </Text>
        <View style={styles.comingSoon}>
          <Text style={styles.comingSoonText}>PARISH DIRECTORY · PLANNED FEATURE</Text>
        </View>
      </View>

      <View style={styles.communityCard}>
        <Text style={styles.communityTitle}>More ways to participate</Text>
        <View style={styles.communityItem}>
          <Text style={styles.communityIcon}>♡</Text>
          <View style={styles.communityInfo}>
            <Text style={styles.communityItemTitle}>Prayer community</Text>
            <Text style={styles.communityItemText}>
              Support others through prayer intentions.
            </Text>
          </View>
        </View>
        <View style={styles.communityItem}>
          <Text style={styles.communityIcon}>▤</Text>
          <View style={styles.communityInfo}>
            <Text style={styles.communityItemTitle}>Catholic teachings</Text>
            <Text style={styles.communityItemText}>
              Continue learning about Scripture and the faith.
            </Text>
          </View>
        </View>
        <View style={styles.communityItem}>
          <Text style={styles.communityIcon}>☼</Text>
          <View style={styles.communityInfo}>
            <Text style={styles.communityItemTitle}>Daily prayer</Text>
            <Text style={styles.communityItemText}>
              Make time for God throughout the day.
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerCross}>✝</Text>
        <Text style={styles.brand}>CATHOLIC LIFE</Text>
        <Text style={styles.topSub}>FAITH · PRAYER · COMMUNITY</Text>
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
  topSub: { color: C.muted, fontSize: 8, letterSpacing: 1.5, marginTop: 5 },
  cross: { color: C.gold, fontSize: 25 },
  eyebrow: { color: C.gold, fontSize: 10, fontWeight: '900', letterSpacing: 2, marginBottom: 8 },
  title: { color: C.burgundy, fontSize: 31, fontWeight: '900', lineHeight: 39, marginBottom: 10 },
  intro: { color: '#75676A', fontSize: 14, lineHeight: 23, marginBottom: 22 },
  hero: { backgroundColor: C.burgundy, borderRadius: 21, padding: 22, marginBottom: 16 },
  heroIcon: { color: C.gold, fontSize: 30, marginBottom: 12 },
  heroTitle: { color: C.white, fontSize: 21, fontWeight: '900', marginBottom: 9 },
  heroText: { color: '#F0DFDF', fontSize: 12, lineHeight: 20 },
  heroTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 17 },
  heroTag: { color: '#F0DFDF', borderWidth: 1, borderColor: '#A97879', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6, fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  notice: { backgroundColor: C.soft, borderRadius: 12, padding: 14, marginBottom: 25 },
  noticeTitle: { color: C.burgundy, fontSize: 11, fontWeight: '900', marginBottom: 5 },
  noticeText: { color: '#65585B', fontSize: 10, lineHeight: 17 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { color: C.dark, fontSize: 19, fontWeight: '900' },
  sectionSub: { color: C.muted, fontSize: 10, marginTop: 5 },
  eventCount: { color: C.gold, fontSize: 10, fontWeight: '900' },
  filters: { gap: 7, paddingVertical: 15, paddingRight: 10 },
  filter: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8 },
  filterActive: { backgroundColor: C.burgundy, borderColor: C.burgundy },
  filterText: { color: '#75676A', fontSize: 9, fontWeight: '800' },
  filterTextActive: { color: C.white },
  eventCard: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 15, padding: 15, marginBottom: 12 },
  featuredLabel: { alignSelf: 'flex-start', backgroundColor: C.soft, borderRadius: 5, paddingHorizontal: 8, paddingVertical: 5, marginBottom: 12 },
  featuredText: { color: C.burgundy, fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  eventTop: { flexDirection: 'row', alignItems: 'center' },
  eventIcon: { width: 43, height: 43, borderRadius: 12, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  eventIconText: { color: C.burgundy, fontSize: 21 },
  eventMain: { flex: 1 },
  eventCategory: { color: C.gold, fontSize: 8, fontWeight: '900', letterSpacing: 1, marginBottom: 4 },
  eventTitle: { color: C.dark, fontSize: 13, fontWeight: '900' },
  eventDate: { color: C.muted, fontSize: 9, marginTop: 4 },
  saveButton: { padding: 7 },
  saveIcon: { color: C.gold, fontSize: 22 },
  eventDescription: { color: '#65585B', fontSize: 11, lineHeight: 18, marginTop: 14 },
  eventDetails: { backgroundColor: '#FAF7F4', borderRadius: 9, padding: 10, marginTop: 12, gap: 8 },
  detailRow: { flexDirection: 'row', alignItems: 'center' },
  detailIcon: { color: C.gold, fontSize: 14, width: 22 },
  detailText: { color: '#75676A', fontSize: 9, flex: 1 },
  expandedInfo: { backgroundColor: C.soft, borderRadius: 9, padding: 12, marginTop: 12 },
  expandedTitle: { color: C.burgundy, fontSize: 10, fontWeight: '900', marginBottom: 5 },
  expandedText: { color: '#65585B', fontSize: 10, lineHeight: 17 },
  demoLabel: { color: C.gold, fontSize: 8, fontWeight: '900', letterSpacing: 0.8, marginTop: 10 },
  eventActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 13 },
  detailsButton: { backgroundColor: C.burgundy, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 9 },
  detailsButtonText: { color: C.white, fontSize: 9, fontWeight: '900' },
  savedText: { color: C.muted, fontSize: 9, fontWeight: '800' },
  empty: { backgroundColor: C.white, borderRadius: 15, padding: 25, alignItems: 'center' },
  emptyIcon: { color: C.gold, fontSize: 27, marginBottom: 10 },
  emptyTitle: { color: C.burgundy, fontSize: 13, fontWeight: '900' },
  emptyText: { color: C.muted, fontSize: 10, marginTop: 6 },
  parishCard: { backgroundColor: C.burgundy, borderRadius: 17, padding: 19, marginTop: 19 },
  parishIcon: { color: C.gold, fontSize: 27, marginBottom: 9 },
  parishTitle: { color: C.white, fontSize: 17, fontWeight: '900', marginBottom: 8 },
  parishText: { color: '#F0DFDF', fontSize: 10, lineHeight: 18 },
  comingSoon: { alignSelf: 'flex-start', borderWidth: 1, borderColor: '#A97879', borderRadius: 6, paddingHorizontal: 9, paddingVertical: 6, marginTop: 14 },
  comingSoonText: { color: '#E8C998', fontSize: 8, fontWeight: '900', letterSpacing: 0.7 },
  communityCard: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 15, padding: 16, marginTop: 17 },
  communityTitle: { color: C.burgundy, fontSize: 14, fontWeight: '900', marginBottom: 14 },
  communityItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 13 },
  communityIcon: { color: C.gold, fontSize: 20, width: 35 },
  communityInfo: { flex: 1 },
  communityItemTitle: { color: C.dark, fontSize: 11, fontWeight: '900' },
  communityItemText: { color: C.muted, fontSize: 9, marginTop: 4 },
  footer: { alignItems: 'center', paddingTop: 28 },
  footerCross: { color: C.gold, fontSize: 25, marginBottom: 8 },
});
