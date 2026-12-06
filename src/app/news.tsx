import React, { useMemo, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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

type NewsSource = {
  id: number;
  name: string;
  category: string;
  description: string;
  url: string;
  icon: string;
  location: string;
};

const sources: NewsSource[] = [
  {
    id: 1,
    name: 'Vatican News',
    category: 'Vatican',
    description: 'News, reports, interviews and official updates from the Holy See.',
    url: 'https://www.vaticannews.va/',
    icon: '✝',
    location: 'Vatican City',
  },
  {
    id: 2,
    name: 'The Holy See',
    category: 'Vatican',
    description: 'Official statements, papal documents, speeches and Church announcements.',
    url: 'https://www.vatican.va/',
    icon: '▤',
    location: 'Vatican City',
  },
  {
    id: 3,
    name: 'Dicastery for Communication',
    category: 'Vatican',
    description: 'Official communication resources and information from the Holy See.',
    url: 'https://www.comunicazione.va/',
    icon: '◎',
    location: 'Vatican City',
  },
  {
    id: 4,
    name: 'Catholic Television of Nigeria',
    category: 'Nigeria',
    description: 'Catholic television programming and updates from Nigeria.',
    url: 'https://www.ctvnigeria.com/',
    icon: '▶',
    location: 'Nigeria',
  },
  {
    id: 5,
    name: 'Catholic Bishops’ Conference of Nigeria',
    category: 'Nigeria',
    description: 'Official Catholic bishops’ conference information and statements.',
    url: 'https://cbcnigeria.org/',
    icon: '✝',
    location: 'Nigeria',
  },
  {
    id: 6,
    name: 'EWTN News',
    category: 'World',
    description: 'Catholic news coverage, analysis and reports from around the world.',
    url: 'https://www.ewtnnews.com/',
    icon: '◉',
    location: 'International',
  },
  {
    id: 7,
    name: 'OSV News',
    category: 'World',
    description: 'Catholic journalism, international Church reporting and analysis.',
    url: 'https://www.osvnews.com/',
    icon: '▣',
    location: 'International',
  },
  {
    id: 8,
    name: 'Vatican.va Documents',
    category: 'Documents',
    description: 'Encyclicals, apostolic exhortations, letters and official Church texts.',
    url: 'https://www.vatican.va/content/vatican/en.html',
    icon: '▤',
    location: 'Official documents',
  },
];

const categories = ['All', 'Vatican', 'Nigeria', 'World', 'Documents'];

export default function NewsScreen() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [saved, setSaved] = useState<number[]>([]);
  const [expanded, setExpanded] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return sources.filter((source) => {
      const matchesCategory =
        selectedCategory === 'All' || source.category === selectedCategory;
      const matchesSearch =
        !term ||
        source.name.toLowerCase().includes(term) ||
        source.description.toLowerCase().includes(term) ||
        source.location.toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, search]);

  const openSource = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      // The device or browser handles unavailable links.
    }
  };

  const toggleSave = (id: number) => {
    setSaved((previous) =>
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
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.top}>
        <View>
          <Text style={styles.brand}>CATHOLIC LIFE</Text>
          <Text style={styles.topSub}>FAITH · PRAYER · COMMUNITY</Text>
        </View>
        <Text style={styles.cross}>✝</Text>
      </View>

      <Text style={styles.eyebrow}>THE CHURCH AROUND THE WORLD</Text>
      <Text style={styles.title}>Catholic News</Text>
      <Text style={styles.intro}>
        Stay informed about the Holy Father, the universal Church, Catholic
        communities and developments in the faith.
      </Text>

      <View style={styles.hero}>
        <Text style={styles.heroCross}>✝</Text>
        <Text style={styles.heroTitle}>One Church. A world of stories.</Text>
        <Text style={styles.heroText}>
          Explore Catholic news and official information from trusted Church
          institutions and Catholic publishers.
        </Text>
        <Text style={styles.heroCaption}>TRUSTED SOURCES · ORIGINAL PUBLISHERS</Text>
      </View>

      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search Catholic news sources..."
          placeholderTextColor="#A99B98"
          style={styles.searchInput}
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')}>
            <Text style={styles.clearSearch}>✕</Text>
          </Pressable>
        )}
      </View>

      <Text style={styles.sectionTitle}>Explore by category</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {categories.map((item) => (
          <Pressable
            key={item}
            onPress={() => setSelectedCategory(item)}
            style={[
              styles.filter,
              selectedCategory === item && styles.filterActive,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                selectedCategory === item && styles.filterTextActive,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.listHeader}>
        <View>
          <Text style={styles.sectionTitle}>Catholic news sources</Text>
          <Text style={styles.sectionSub}>
            Open the publisher's original website
          </Text>
        </View>
        <Text style={styles.count}>{filtered.length} sources</Text>
      </View>

      {filtered.map((source) => {
        const isSaved = saved.includes(source.id);
        const isExpanded = expanded === source.id;

        return (
          <View key={source.id} style={styles.sourceCard}>
            <View style={styles.sourceTop}>
              <View style={styles.sourceIcon}>
                <Text style={styles.sourceIconText}>{source.icon}</Text>
              </View>
              <View style={styles.sourceInfo}>
                <Text style={styles.sourceCategory}>{source.category}</Text>
                <Text style={styles.sourceName}>{source.name}</Text>
                <Text style={styles.sourceLocation}>{source.location}</Text>
              </View>
              <Pressable
                onPress={() => toggleSave(source.id)}
                style={styles.saveButton}
              >
                <Text style={styles.saveIcon}>{isSaved ? '★' : '☆'}</Text>
              </Pressable>
            </View>

            <Text style={styles.description}>{source.description}</Text>

            {isExpanded && (
              <View style={styles.expanded}>
                <Text style={styles.expandedTitle}>About this source</Text>
                <Text style={styles.expandedText}>
                  Catholic Life links to this publisher's own website. Articles,
                  publication schedules and editorial decisions remain under
                  the publisher's control.
                </Text>
              </View>
            )}

            <View style={styles.cardFooter}>
              <Pressable
                onPress={() => openSource(source.url)}
                style={styles.visitButton}
              >
                <Text style={styles.visitText}>Visit source ↗</Text>
              </Pressable>
              <Pressable
                onPress={() => setExpanded(isExpanded ? null : source.id)}
              >
                <Text style={styles.moreText}>
                  {isExpanded ? 'Less info' : 'About source'}
                </Text>
              </Pressable>
            </View>
          </View>
        );
      })}

      {filtered.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyCross}>✝</Text>
          <Text style={styles.emptyTitle}>No sources found</Text>
          <Text style={styles.emptyText}>
            Try another search term or category.
          </Text>
        </View>
      )}

      <View style={styles.popeCard}>
        <Text style={styles.popeEyebrow}>THE HOLY FATHER</Text>
        <Text style={styles.popeTitle}>Papal messages and activities</Text>
        <Text style={styles.popeText}>
          Find official papal addresses, Angelus messages, homilies, audiences
          and announcements through Vatican News and the Holy See.
        </Text>
        <Pressable
          onPress={() => openSource('https://www.vaticannews.va/')}
          style={styles.popeButton}
        >
          <Text style={styles.popeButtonText}>Explore Vatican News ↗</Text>
        </Pressable>
      </View>

      <View style={styles.disclaimer}>
        <Text style={styles.disclaimerTitle}>Editorial and source information</Text>
        <Text style={styles.disclaimerText}>
          This page currently provides links to external publishers. It does
          not yet import live articles or verify breaking news automatically.
          Catholic Life is not affiliated with every publisher listed. Always
          consult the original source for the full report and its publication
          date.
        </Text>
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
  hero: { backgroundColor: C.burgundy, borderRadius: 21, padding: 22, marginBottom: 19 },
  heroCross: { color: C.gold, fontSize: 31, marginBottom: 12 },
  heroTitle: { color: C.white, fontSize: 21, fontWeight: '900', marginBottom: 9 },
  heroText: { color: '#F0DFDF', fontSize: 12, lineHeight: 20 },
  heroCaption: { color: '#E8C998', fontSize: 8, fontWeight: '900', letterSpacing: 1, marginTop: 17 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 11, paddingHorizontal: 12, marginBottom: 23 },
  searchIcon: { color: C.gold, fontSize: 23, marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 13, color: C.dark, fontSize: 11, outlineStyle: 'none' as any },
  clearSearch: { color: C.muted, padding: 7 },
  sectionTitle: { color: C.dark, fontSize: 17, fontWeight: '900' },
  filters: { gap: 7, paddingVertical: 13, paddingRight: 10 },
  filter: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 8 },
  filterActive: { backgroundColor: C.burgundy, borderColor: C.burgundy },
  filterText: { color: '#75676A', fontSize: 9, fontWeight: '800' },
  filterTextActive: { color: C.white },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, marginBottom: 13 },
  sectionSub: { color: C.muted, fontSize: 9, marginTop: 5 },
  count: { color: C.gold, fontSize: 9, fontWeight: '900' },
  sourceCard: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 15, padding: 15, marginBottom: 11 },
  sourceTop: { flexDirection: 'row', alignItems: 'center' },
  sourceIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  sourceIconText: { color: C.burgundy, fontSize: 20 },
  sourceInfo: { flex: 1 },
  sourceCategory: { color: C.gold, fontSize: 8, fontWeight: '900', letterSpacing: 1, marginBottom: 4 },
  sourceName: { color: C.dark, fontSize: 12, fontWeight: '900' },
  sourceLocation: { color: C.muted, fontSize: 9, marginTop: 4 },
  saveButton: { padding: 6 },
  saveIcon: { color: C.gold, fontSize: 22 },
  description: { color: '#65585B', fontSize: 10, lineHeight: 18, marginTop: 13 },
  expanded: { backgroundColor: C.soft, borderRadius: 9, padding: 11, marginTop: 12 },
  expandedTitle: { color: C.burgundy, fontSize: 10, fontWeight: '900', marginBottom: 5 },
  expandedText: { color: '#65585B', fontSize: 9, lineHeight: 16 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: C.border, marginTop: 13, paddingTop: 12 },
  visitButton: { backgroundColor: C.burgundy, borderRadius: 8, paddingHorizontal: 13, paddingVertical: 9 },
  visitText: { color: C.white, fontSize: 9, fontWeight: '900' },
  moreText: { color: C.gold, fontSize: 9, fontWeight: '900', padding: 6 },
  empty: { backgroundColor: C.white, borderRadius: 14, padding: 25, alignItems: 'center' },
  emptyCross: { color: C.gold, fontSize: 27, marginBottom: 10 },
  emptyTitle: { color: C.burgundy, fontSize: 13, fontWeight: '900' },
  emptyText: { color: C.muted, fontSize: 10, marginTop: 6 },
  popeCard: { backgroundColor: C.burgundy, borderRadius: 17, padding: 19, marginTop: 19 },
  popeEyebrow: { color: C.gold, fontSize: 8, fontWeight: '900', letterSpacing: 1.5, marginBottom: 8 },
  popeTitle: { color: C.white, fontSize: 17, fontWeight: '900', marginBottom: 8 },
  popeText: { color: '#F0DFDF', fontSize: 10, lineHeight: 18 },
  popeButton: { alignSelf: 'flex-start', backgroundColor: C.gold, borderRadius: 8, paddingHorizontal: 13, paddingVertical: 10, marginTop: 14 },
  popeButtonText: { color: C.dark, fontSize: 9, fontWeight: '900' },
  disclaimer: { backgroundColor: C.soft, borderRadius: 12, padding: 14, marginTop: 17 },
  disclaimerTitle: { color: C.burgundy, fontSize: 10, fontWeight: '900', marginBottom: 6 },
  disclaimerText: { color: '#65585B', fontSize: 9, lineHeight: 17 },
  footer: { alignItems: 'center', paddingTop: 28 },
  footerCross: { color: C.gold, fontSize: 25, marginBottom: 8 },
});
