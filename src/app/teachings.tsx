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

type Teaching = {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  summary: string;
  points: string[];
  reference: string;
};

const categories = [
  'All',
  'Faith',
  'Scripture',
  'Sacraments',
  'Prayer',
  'Church',
  'Christian Life',
];

const teachings: Teaching[] = [
  {
    id: 'faith',
    category: 'Faith',
    title: 'What Catholics Believe',
    subtitle: 'An introduction to the Catholic faith',
    summary:
      'Catholic faith is a response to God, who reveals Himself through Jesus Christ. Catholics profess one God in three Persons: the Father, the Son and the Holy Spirit.',
    points: [
      'God is the Creator of all things.',
      'Jesus Christ is the Son of God, truly God and truly man.',
      'The Holy Spirit gives life to the Church and guides believers.',
      'The Church professes one faith, celebrates the sacraments and lives out the Gospel.',
    ],
    reference: 'The Nicene Creed; Catechism of the Catholic Church (CCC 26–49)',
  },
  {
    id: 'trinity',
    category: 'Faith',
    title: 'The Holy Trinity',
    subtitle: 'One God: Father, Son and Holy Spirit',
    summary:
      'The central mystery of Christian faith is that God is one in nature and three in Persons. The Father, Son and Holy Spirit are not three gods, but one God.',
    points: [
      'The Father is God.',
      'The Son is God.',
      'The Holy Spirit is God.',
      'The three Persons are distinct, yet share one divine nature.',
    ],
    reference: 'Matthew 28:19; CCC 232–267',
  },
  {
    id: 'scripture',
    category: 'Scripture',
    title: 'Understanding the Bible',
    subtitle: 'The Word of God in the life of the Church',
    summary:
      'The Bible is sacred Scripture, inspired by the Holy Spirit and entrusted to the Church. Catholics read Scripture within the living Tradition of the Church.',
    points: [
      'The Bible contains the Old Testament and the New Testament.',
      'The Catholic Old Testament includes the Deuterocanonical books.',
      'Read the passage in its literary and historical context.',
      'Pray with Scripture and allow it to shape daily decisions.',
    ],
    reference: '2 Timothy 3:16–17; CCC 101–141',
  },
  {
    id: 'eucharist',
    category: 'Sacraments',
    title: 'The Holy Eucharist',
    subtitle: 'The source and summit of Christian life',
    summary:
      'In the Eucharist, Christ is truly present under the appearances of bread and wine. The Mass makes present the one sacrifice of Christ in a sacramental manner.',
    points: [
      'The Eucharist is the Body and Blood of Christ.',
      'The Mass includes the Liturgy of the Word and the Liturgy of the Eucharist.',
      'Catholics prepare reverently to receive Holy Communion.',
      'The Eucharist unites the faithful with Christ and with one another.',
    ],
    reference: 'John 6:51–58; Luke 22:19–20; CCC 1322–1419',
  },
  {
    id: 'baptism',
    category: 'Sacraments',
    title: 'The Sacrament of Baptism',
    subtitle: 'Beginning a new life in Christ',
    summary:
      'Baptism is the first sacrament of Christian initiation. Through water and the Holy Spirit, a person is freed from sin and reborn as a child of God.',
    points: [
      'Baptism welcomes a person into the Church.',
      'It forgives original sin and personal sins.',
      'It gives new life in Christ.',
      'Baptism is received only once.',
    ],
    reference: 'Matthew 28:19; John 3:5; CCC 1213–1284',
  },
  {
    id: 'confession',
    category: 'Sacraments',
    title: 'Confession and Reconciliation',
    subtitle: 'Returning to God through His mercy',
    summary:
      'The Sacrament of Penance offers forgiveness for sins committed after Baptism. Through sincere repentance and sacramental absolution, the faithful are reconciled with God and the Church.',
    points: [
      'Examine your conscience honestly.',
      'Be sorry for your sins and resolve to avoid sin.',
      'Confess your sins to a priest.',
      'Receive absolution and complete the assigned penance.',
    ],
    reference: 'John 20:21–23; CCC 1422–1498',
  },
  {
    id: 'prayer',
    category: 'Prayer',
    title: 'How to Develop a Life of Prayer',
    subtitle: 'Growing in a personal relationship with God',
    summary:
      'Prayer is raising the heart and mind to God. It includes praise, thanksgiving, petition, intercession and quiet contemplation.',
    points: [
      'Set aside a regular time for prayer.',
      'Begin with the Sign of the Cross.',
      'Read a short passage of Scripture.',
      'Speak honestly to God and allow time for silence.',
      'End by giving thanks and asking for the grace to live faithfully.',
    ],
    reference: 'Matthew 6:5–13; CCC 2558–2865',
  },
  {
    id: 'rosary',
    category: 'Prayer',
    title: 'Understanding the Holy Rosary',
    subtitle: 'Meditating on the life of Jesus with Mary',
    summary:
      'The Rosary is a Christ-centred prayer. Through its mysteries, Catholics meditate on important events in the lives of Jesus and Mary.',
    points: [
      'Begin with the Sign of the Cross and the Apostles’ Creed.',
      'Pray the Our Father, three Hail Marys and the Glory Be.',
      'Announce each mystery and meditate on it.',
      'Pray one Our Father, ten Hail Marys and the Glory Be for each decade.',
      'Conclude with the customary closing prayers.',
    ],
    reference: 'Luke 1:26–38; Luke 2:1–20; CCC 971',
  },
  {
    id: 'saints',
    category: 'Church',
    title: 'Why Catholics Honour the Saints',
    subtitle: 'The communion of saints',
    summary:
      'Catholics honour the saints as faithful witnesses of Christ. Honour given to the saints is different from the adoration owed to God alone.',
    points: [
      'God alone is worshipped.',
      'The saints point us towards Christ through their example.',
      'Catholics may ask the saints to pray for them.',
      'Mary has a unique place as the Mother of Jesus.',
    ],
    reference: 'Hebrews 12:1; Revelation 5:8; CCC 946–962',
  },
  {
    id: 'church',
    category: 'Church',
    title: 'The Catholic Church',
    subtitle: 'One, holy, catholic and apostolic',
    summary:
      'The Church is the People of God and the Body of Christ. She continues the mission entrusted by Jesus to the Apostles.',
    points: [
      'One: the Church has one Lord, one faith and one Baptism.',
      'Holy: Christ is her source of holiness.',
      'Catholic: she is universal and sent to all people.',
      'Apostolic: she is built on the witness and mission of the Apostles.',
    ],
    reference: 'Matthew 16:18; Acts 2:42; CCC 748–870',
  },
  {
    id: 'commandments',
    category: 'Christian Life',
    title: 'The Ten Commandments',
    subtitle: 'A guide for loving God and neighbour',
    summary:
      'The Ten Commandments express fundamental duties towards God and neighbour. They guide Christians towards a life of love, justice and holiness.',
    points: [
      'Put God first and honour His name.',
      'Keep the Lord’s Day holy.',
      'Honour your father and mother.',
      'Respect human life, marriage and the property of others.',
      'Speak truthfully and avoid coveting what belongs to others.',
    ],
    reference: 'Exodus 20:1–17; CCC 2052–2557',
  },
  {
    id: 'beatitudes',
    category: 'Christian Life',
    title: 'The Beatitudes',
    subtitle: 'The way of life Jesus teaches',
    summary:
      'In the Beatitudes, Jesus describes the blessed life of those who trust God, seek righteousness, show mercy and work for peace.',
    points: [
      'Blessed are the poor in spirit.',
      'Blessed are those who mourn.',
      'Blessed are the meek.',
      'Blessed are those who hunger and thirst for righteousness.',
      'Blessed are the merciful, the pure in heart and the peacemakers.',
    ],
    reference: 'Matthew 5:1–12; CCC 1716–1729',
  },
];

const resources = [
  {
    title: 'Catechism of the Catholic Church',
    description: 'Official reference for Catholic doctrine and teaching.',
    source: 'Vatican',
    url: 'https://www.vatican.va/archive/ENG0015/_INDEX.HTM',
  },
  {
    title: 'Vatican Documents',
    description: 'Papal writings, Church documents and official publications.',
    source: 'Holy See',
    url: 'https://www.vatican.va/content/vatican/en.html',
  },
  {
    title: 'Daily Readings',
    description: 'Daily Mass readings and Scripture references.',
    source: 'USCCB',
    url: 'https://bible.usccb.org/daily-bible-reading',
  },
  {
    title: 'EWTN Catholic Programming',
    description: 'Catholic television, programmes, talks and teachings.',
    source: 'EWTN',
    url: 'https://www.ewtn.com/',
  },
  {
    title: 'Vatican News',
    description: 'News and updates from the Holy See and the universal Church.',
    source: 'Vatican News',
    url: 'https://www.vaticannews.va/',
  },
];

export default function TeachingsScreen() {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return teachings.filter((item) => {
      const matchesCategory = category === 'All' || item.category === category;
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.subtitle.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [category, search]);

  const openSource = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      // The device or browser handles unavailable links.
    }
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
          <Text style={styles.topSub}>LEARN · UNDERSTAND · LIVE</Text>
        </View>
        <Text style={styles.cross}>✝</Text>
      </View>

      <Text style={styles.eyebrow}>GROW IN KNOWLEDGE</Text>
      <Text style={styles.title}>Catholic Teachings</Text>
      <Text style={styles.intro}>
        Explore the Catholic faith, understand Scripture and discover how the
        teachings of Christ guide everyday life.
      </Text>

      <View style={styles.hero}>
        <Text style={styles.heroCross}>✝</Text>
        <Text style={styles.heroHeading}>Faith seeking understanding</Text>
        <Text style={styles.heroBody}>
          Learn the foundations of the Catholic faith and deepen your
          relationship with God through study, prayer and reflection.
        </Text>
        <Text style={styles.heroQuote}>
          “Always be ready to give an explanation to anyone who asks you for a
          reason for your hope.”
        </Text>
        <Text style={styles.heroRef}>1 Peter 3:15</Text>
      </View>

      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search Catholic teachings..."
          placeholderTextColor="#A99B98"
          style={styles.searchInput}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')}>
            <Text style={styles.clear}>✕</Text>
          </Pressable>
        )}
      </View>

      <Text style={styles.sectionTitle}>Explore by topic</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
      >
        {categories.map((item) => (
          <Pressable
            key={item}
            onPress={() => setCategory(item)}
            style={[
              styles.categoryChip,
              category === item && styles.categoryActive,
            ]}
          >
            <Text
              style={[
                styles.categoryText,
                category === item && styles.categoryTextActive,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.resultsHeader}>
        <Text style={styles.sectionTitle}>Study and reflect</Text>
        <Text style={styles.resultCount}>{filtered.length} topics</Text>
      </View>

      {filtered.map((item) => {
        const isOpen = expanded === item.id;
        return (
          <View key={item.id} style={styles.lessonCard}>
            <Pressable
              onPress={() => setExpanded(isOpen ? null : item.id)}
              style={styles.lessonHeader}
            >
              <View style={styles.lessonIcon}>
                <Text style={styles.lessonCross}>✝</Text>
              </View>
              <View style={styles.lessonInfo}>
                <Text style={styles.lessonCategory}>{item.category}</Text>
                <Text style={styles.lessonTitle}>{item.title}</Text>
                <Text style={styles.lessonSubtitle}>{item.subtitle}</Text>
              </View>
              <Text style={styles.expandIcon}>{isOpen ? '−' : '+'}</Text>
            </Pressable>

            {isOpen && (
              <View style={styles.lessonDetail}>
                <Text style={styles.detailHeading}>ABOUT THIS TEACHING</Text>
                <Text style={styles.detailBody}>{item.summary}</Text>

                <Text style={styles.detailHeading}>KEY POINTS</Text>
                {item.points.map((point, index) => (
                  <View key={index} style={styles.pointRow}>
                    <Text style={styles.pointBullet}>•</Text>
                    <Text style={styles.pointText}>{point}</Text>
                  </View>
                ))}

                <View style={styles.referenceBox}>
                  <Text style={styles.referenceLabel}>READ AND REFLECT</Text>
                  <Text style={styles.referenceText}>{item.reference}</Text>
                </View>
              </View>
            )}
          </View>
        );
      })}

      {filtered.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyCross}>✝</Text>
          <Text style={styles.emptyTitle}>No matching topic found</Text>
          <Text style={styles.emptyText}>
            Try another search term or select a different category.
          </Text>
          <Pressable
            onPress={() => {
              setSearch('');
              setCategory('All');
            }}
            style={styles.resetButton}
          >
            <Text style={styles.resetText}>Clear search</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.resourcesSection}>
        <Text style={styles.eyebrow}>TRUSTED CATHOLIC SOURCES</Text>
        <Text style={styles.sectionTitle}>Continue learning</Text>
        <Text style={styles.resourceIntro}>
          Visit these recognised Catholic sources for official documents,
          Scripture readings and additional formation.
        </Text>

        {resources.map((resource) => (
          <Pressable
            key={resource.title}
            onPress={() => openSource(resource.url)}
            style={styles.resourceCard}
          >
            <View style={styles.resourceIcon}>
              <Text style={styles.resourceCross}>↗</Text>
            </View>
            <View style={styles.resourceInfo}>
              <Text style={styles.resourceTitle}>{resource.title}</Text>
              <Text style={styles.resourceDescription}>
                {resource.description}
              </Text>
              <Text style={styles.resourceSource}>{resource.source}</Text>
            </View>
            <Text style={styles.resourceArrow}>›</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.note}>
        <Text style={styles.noteTitle}>A note about Catholic teaching</Text>
        <Text style={styles.noteText}>
          These introductory lessons are learning guides, not a replacement
          for the Catechism, Scripture or the authoritative teaching of the
          Catholic Church. Scripture references are provided for further
          reading.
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
  topSub: { color: C.muted, fontSize: 8, letterSpacing: 1.5, marginTop: 5 },
  cross: { color: C.gold, fontSize: 25 },
  eyebrow: { color: C.gold, fontSize: 10, fontWeight: '900', letterSpacing: 2, marginBottom: 8 },
  title: { color: C.burgundy, fontSize: 31, fontWeight: '900', lineHeight: 39, marginBottom: 10 },
  intro: { color: '#75676A', fontSize: 14, lineHeight: 23, marginBottom: 22 },
  hero: { backgroundColor: C.burgundy, borderRadius: 21, padding: 22, marginBottom: 20 },
  heroCross: { color: C.gold, fontSize: 30, marginBottom: 13 },
  heroHeading: { color: C.white, fontSize: 20, fontWeight: '900', marginBottom: 9 },
  heroBody: { color: '#F0DFDF', fontSize: 12, lineHeight: 20 },
  heroQuote: { color: '#E8C998', fontSize: 11, fontStyle: 'italic', lineHeight: 18, marginTop: 17 },
  heroRef: { color: '#E8C998', fontSize: 9, marginTop: 5 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 13,
    marginBottom: 24,
    height: 48,
  },
  searchIcon: { color: C.gold, fontSize: 24, marginRight: 9 },
  searchInput: { flex: 1, color: C.dark, fontSize: 12, outlineStyle: 'none' as any },
  clear: { color: C.muted, fontSize: 14, padding: 6 },
  sectionTitle: { color: C.dark, fontSize: 19, fontWeight: '900' },
  categoryList: { gap: 8, paddingVertical: 13, paddingRight: 10 },
  categoryChip: { borderWidth: 1, borderColor: C.border, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9, backgroundColor: C.white },
  categoryActive: { backgroundColor: C.burgundy, borderColor: C.burgundy },
  categoryText: { color: '#75676A', fontSize: 10, fontWeight: '800' },
  categoryTextActive: { color: C.white },
  resultsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, marginBottom: 13 },
  resultCount: { color: C.muted, fontSize: 10 },
  lessonCard: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 15, marginBottom: 10, overflow: 'hidden' },
  lessonHeader: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  lessonIcon: { width: 39, height: 39, borderRadius: 12, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  lessonCross: { color: C.gold, fontSize: 19 },
  lessonInfo: { flex: 1 },
  lessonCategory: { color: C.gold, fontSize: 9, fontWeight: '900', letterSpacing: 1, marginBottom: 4 },
  lessonTitle: { color: C.dark, fontSize: 13, fontWeight: '900' },
  lessonSubtitle: { color: C.muted, fontSize: 10, marginTop: 4 },
  expandIcon: { color: C.burgundy, fontSize: 22, paddingHorizontal: 5 },
  lessonDetail: { borderTopWidth: 1, borderTopColor: C.border, padding: 16 },
  detailHeading: { color: C.gold, fontSize: 9, fontWeight: '900', letterSpacing: 1.2, marginTop: 8, marginBottom: 7 },
  detailBody: { color: '#51464A', fontSize: 12, lineHeight: 21 },
  pointRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 7 },
  pointBullet: { color: C.gold, fontSize: 16, marginRight: 9, lineHeight: 19 },
  pointText: { flex: 1, color: '#51464A', fontSize: 11, lineHeight: 19 },
  referenceBox: { backgroundColor: C.soft, borderRadius: 10, padding: 12, marginTop: 12 },
  referenceLabel: { color: C.gold, fontSize: 8, fontWeight: '900', letterSpacing: 1, marginBottom: 5 },
  referenceText: { color: C.burgundy, fontSize: 11, fontWeight: '800', lineHeight: 17 },
  empty: { backgroundColor: C.white, borderRadius: 15, padding: 24, alignItems: 'center', marginBottom: 20 },
  emptyCross: { color: C.gold, fontSize: 28, marginBottom: 10 },
  emptyTitle: { color: C.burgundy, fontSize: 14, fontWeight: '900' },
  emptyText: { color: C.muted, fontSize: 11, textAlign: 'center', lineHeight: 18, marginTop: 7 },
  resetButton: { backgroundColor: C.burgundy, borderRadius: 9, paddingHorizontal: 17, paddingVertical: 10, marginTop: 14 },
  resetText: { color: C.white, fontSize: 10, fontWeight: '800' },
  resourcesSection: { marginTop: 29 },
  resourceIntro: { color: C.muted, fontSize: 11, lineHeight: 19, marginTop: 7, marginBottom: 13 },
  resourceCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 13, padding: 13, marginBottom: 9 },
  resourceIcon: { width: 35, height: 35, borderRadius: 11, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  resourceCross: { color: C.burgundy, fontSize: 17, fontWeight: '900' },
  resourceInfo: { flex: 1 },
  resourceTitle: { color: C.dark, fontSize: 12, fontWeight: '900' },
  resourceDescription: { color: C.muted, fontSize: 10, lineHeight: 16, marginTop: 4 },
  resourceSource: { color: C.gold, fontSize: 9, fontWeight: '800', marginTop: 5 },
  resourceArrow: { color: C.gold, fontSize: 23, paddingHorizontal: 5 },
  note: { backgroundColor: C.soft, borderRadius: 14, padding: 16, marginTop: 17 },
  noteTitle: { color: C.burgundy, fontSize: 12, fontWeight: '900', marginBottom: 6 },
  noteText: { color: '#65585B', fontSize: 10, lineHeight: 18 },
  footer: { alignItems: 'center', paddingTop: 27 },
  footerSub: { color: C.muted, fontSize: 8, letterSpacing: 1.5, marginTop: 5 },
});
