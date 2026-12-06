import { Link } from 'expo-router';
import {
  ImageBackground,
  Linking,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const C = {
  burgundy: '#641D32',
  burgundyDeep: '#35121F',
  ink: '#28151D',
  gold: '#C49A58',
  goldPale: '#F2E5CF',
  cream: '#FAF7F2',
  paper: '#FFFFFF',
  muted: '#81777A',
  border: '#EDE5E0',
  blush: '#F4ECE7',
};

const dateLabel = new Date().toLocaleDateString('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

const devotions = [
  { icon: '☀', period: 'MORNING', title: 'Morning Prayer', subtitle: 'Begin the day with God', route: '/prayers?period=morning' as const },
  { icon: '◉', period: 'MIDDAY', title: 'Angelus', subtitle: 'Pause for the Incarnation', route: '/prayers?period=afternoon' as const },
  { icon: '☾', period: 'EVENING', title: 'Evening Prayer', subtitle: 'Give thanks for today', route: '/prayers?period=evening' as const },
  { icon: '✦', period: 'NIGHT', title: 'Night Prayer', subtitle: 'Rest in the peace of Christ', route: '/prayers?period=night' as const },
];

const quickLinks = [
  { icon: '✝', title: 'Holy Mass', detail: 'Live and recorded celebrations', route: '/mass' as const },
  { icon: '▤', title: 'Daily Readings', detail: 'Scripture for the liturgical day', route: '/bible' as const },
  { icon: '☼', title: 'Holy Rosary', detail: 'Pray the mysteries of the Rosary', route: '/rosary' as const },
  { icon: '♫', title: 'Catholic Radio', detail: 'Listen to Catholic broadcasters', route: '/radio' as const },
  { icon: '♧', title: 'Saints', detail: 'Lives, feast days and witness', route: '/saints' as const },
  { icon: '♡', title: 'Prayer Intentions', detail: 'Pray with the community', route: '/intentions' as const },
];

function SectionHeading({ eyebrow, title, action, href }: { eyebrow: string; title: string; action?: string; href?: '/explore' | '/prayers' | '/calendar' | '/news' }) {
  return (
    <View style={styles.sectionHeading}>
      <View style={styles.sectionHeadingText}>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {action && href ? <Link href={href} style={styles.viewAll}>{action}  ›</Link> : null}
    </View>
  );
}

export default function HomeScreen() {
  const openVatican = () => Linking.openURL('https://www.vatican.va/');
  const openVaticanNews = () => Linking.openURL('https://www.vaticannews.va/');

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>CATHOLIC LIFE</Text>
            <Text style={styles.tagline}>FAITH · PRAYER · COMMUNION</Text>
          </View>
          <Link href="/profile" asChild>
            <Pressable style={styles.profileButton} accessibilityLabel="Open your profile">
              <Text style={styles.profileCross}>✝</Text>
            </Pressable>
          </Link>
        </View>

        <View style={styles.dateRow}>
          <View style={styles.dateMark} />
          <Text style={styles.date}>{dateLabel}</Text>
          <Text style={styles.dateNote}>UNITED IN PRAYER</Text>
        </View>

        <ImageBackground
          source={require('../../assets/images/catholic-basilica-hero.png')}
          style={styles.hero}
          imageStyle={styles.heroImage}
          resizeMode="cover"
        >
          <View pointerEvents="none" style={styles.heroShade} />
          <View style={styles.heroContent}>
            <View style={styles.heroPill}><Text style={styles.heroPillText}>THE UNIVERSAL CATHOLIC CHURCH</Text></View>
            <Text style={styles.heroTitle}>One faith. One Church. A world united in Christ.</Text>
            <Text style={styles.heroText}>Your daily companion for prayer, Sacred Scripture, worship and the life of the Catholic Church.</Text>
            <Link href="/calendar" asChild>
              <Pressable style={styles.heroButton}>
                <Text style={styles.heroButtonText}>EXPLORE THE LITURGICAL YEAR</Text>
                <Text style={styles.heroButtonArrow}>→</Text>
              </Pressable>
            </Link>
            <Text style={styles.heroCaption}>IN COMMUNION WITH THE CHURCH THROUGHOUT THE WORLD</Text>
          </View>
        </ImageBackground>

        <View style={styles.welcomeStrip}>
          <Text style={styles.welcomeCross}>✝</Text>
          <View style={styles.welcomeCopy}>
            <Text style={styles.welcomeTitle}>Welcome to Catholic Life</Text>
            <Text style={styles.welcomeText}>A place to grow in faith and remain connected to the universal Church.</Text>
          </View>
        </View>

        <Link href="/support" asChild>
          <Pressable style={styles.supportFeature} accessibilityRole="button" accessibilityLabel="Support Catholic Life">
            <View style={styles.supportFeatureTop}>
              <View style={styles.supportFeatureIcon}><Text style={styles.supportFeatureCross}>✝</Text></View>
              <Text style={styles.supportFeatureEyebrow}>HELP SUSTAIN THIS MISSION</Text>
            </View>
            <Text style={styles.supportFeatureTitle}>Keep Catholic Life growing.</Text>
            <Text style={styles.supportFeatureText}>Your voluntary contribution helps maintain the app, improve its services and support Catholic programmes. Catholic Life remains free to use.</Text>
            <View style={styles.supportFeatureActionRow}>
              <Text style={styles.supportFeatureAction}>SUPPORT CATHOLIC LIFE</Text>
              <Text style={styles.supportFeatureArrow}>→</Text>
            </View>
          </Pressable>
        </Link>

        <SectionHeading eyebrow="A RHYTHM OF PRAYER" title="Pray throughout the day" action="All prayers" href="/prayers" />
        <View style={styles.devotionGrid}>
          {devotions.map((item) => (
            <Link key={item.period} href={item.route} asChild>
              <Pressable style={styles.devotionCard}>
                <View style={styles.devotionIconWrap}><Text style={styles.devotionIcon}>{item.icon}</Text></View>
                <Text style={styles.devotionPeriod}>{item.period}</Text>
                <Text style={styles.devotionTitle}>{item.title}</Text>
                <Text style={styles.devotionSubtitle}>{item.subtitle}</Text>
                <Text style={styles.cardAction}>PRAY NOW  →</Text>
              </Pressable>
            </Link>
          ))}
        </View>

        <SectionHeading eyebrow="THE SACRAMENTAL LIFE" title="At the heart of our faith" />
        <Link href="/mass" asChild>
          <Pressable style={styles.massFeature}>
            <View style={styles.massFeatureTop}>
              <View style={styles.massIcon}><Text style={styles.massIconText}>✝</Text></View>
              <Text style={styles.massEyebrow}>THE HOLY EUCHARIST</Text>
            </View>
            <Text style={styles.massTitle}>Come to the table of the Lord.</Text>
            <Text style={styles.massDescription}>Find Catholic Mass broadcasts and recorded celebrations from communities around the world.</Text>
            <View style={styles.massActionRow}><Text style={styles.massAction}>DISCOVER MASS</Text><Text style={styles.massArrow}>→</Text></View>
          </Pressable>
        </Link>

        <SectionHeading eyebrow="YOUR CATHOLIC DAILY LIFE" title="Explore the faith" action="View all" href="/explore" />
        <View style={styles.quickGrid}>
          {quickLinks.map((item) => (
            <Link key={item.title} href={item.route} asChild>
              <Pressable style={styles.quickCard}>
                <View style={styles.quickIconWrap}><Text style={styles.quickIcon}>{item.icon}</Text></View>
                <Text style={styles.quickTitle}>{item.title}</Text>
                <Text style={styles.quickDetail}>{item.detail}</Text>
                <Text style={styles.quickArrow}>Explore  →</Text>
              </Pressable>
            </Link>
          ))}
        </View>

        <View style={styles.vaticanSection}>
          <View style={styles.vaticanTopline}>
            <Text style={styles.vaticanEyebrow}>THE HOLY SEE · VATICAN CITY</Text>
            <Text style={styles.vaticanCross}>✝</Text>
          </View>
          <Text style={styles.vaticanTitle}>In communion with Rome</Text>
          <Text style={styles.vaticanText}>Keep close to the Holy Father and the universal Church through official Vatican communications, papal documents and Church news.</Text>
          <View style={styles.vaticanActions}>
            <Pressable style={styles.vaticanPrimary} onPress={openVatican}>
              <Text style={styles.vaticanPrimaryText}>THE HOLY SEE  ↗</Text>
            </Pressable>
            <Pressable style={styles.vaticanSecondary} onPress={openVaticanNews}>
              <Text style={styles.vaticanSecondaryText}>VATICAN NEWS  ↗</Text>
            </Pressable>
          </View>
          <Text style={styles.vaticanNote}>Links open official Vatican websites. Papal news and images should be sourced from authorised publishers.</Text>
        </View>

        <SectionHeading eyebrow="THE CHURCH IN THE WORLD" title="Stay connected" action="Catholic news" href="/news" />
        <View style={styles.connectionRow}>
          <Link href="/events" asChild>
            <Pressable style={styles.connectionCard}>
              <Text style={styles.connectionIcon}>⌖</Text>
              <Text style={styles.connectionTitle}>Church events</Text>
              <Text style={styles.connectionText}>Discover Catholic gatherings and celebrations.</Text>
              <Text style={styles.cardAction}>VIEW EVENTS  →</Text>
            </Pressable>
          </Link>
          <Link href="/stations" asChild>
            <Pressable style={styles.connectionCard}>
              <Text style={styles.connectionIcon}>◎</Text>
              <Text style={styles.connectionTitle}>Find a parish</Text>
              <Text style={styles.connectionText}>Explore Catholic communities and worship locations.</Text>
              <Text style={styles.cardAction}>EXPLORE  →</Text>
            </Pressable>
          </Link>
        </View>

        <Link href="/calendar" asChild>
          <Pressable style={styles.calendarCard}>
            <View style={styles.calendarSymbolWrap}><Text style={styles.calendarSymbol}>▦</Text></View>
            <View style={styles.calendarCopy}>
              <Text style={styles.calendarEyebrow}>THE LITURGICAL YEAR</Text>
              <Text style={styles.calendarTitle}>Walk with the Church through every season.</Text>
              <Text style={styles.calendarDescription}>Explore solemnities, feasts, memorials and the seasons of the Catholic calendar.</Text>
              <Text style={styles.calendarAction}>OPEN THE CALENDAR  →</Text>
            </View>
          </Pressable>
        </Link>

        <View style={styles.footer}>
          <Text style={styles.footerCross}>✝</Text>
          <Text style={styles.footerBrand}>CATHOLIC LIFE</Text>
          <Text style={styles.footerText}>Faith · Prayer · Communion</Text>
          <Text style={styles.footerText}>Growing together in Christ.</Text>
          <Text style={styles.footerFine}>A digital companion for Catholics everywhere.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.cream },
  container: { paddingHorizontal: 22, paddingTop: 16, paddingBottom: 170, width: '100%', maxWidth: 900, alignSelf: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  brand: { color: C.burgundy, fontSize: 17, fontWeight: '900', letterSpacing: 2.2 },
  tagline: { color: C.muted, fontSize: 8, letterSpacing: 1.7, marginTop: 5, fontWeight: '700' },
  profileButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.blush, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.border },
  profileCross: { color: C.burgundy, fontSize: 22 },
  dateRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 17 },
  dateMark: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.gold, marginRight: 9 },
  date: { color: C.muted, fontSize: 12, fontWeight: '600' },
  dateNote: { marginLeft: 'auto', color: C.burgundy, fontSize: 8, fontWeight: '900', letterSpacing: 1.1 },
  hero: { minHeight: 410, borderRadius: 25, overflow: 'hidden', backgroundColor: C.burgundyDeep, marginBottom: 20, justifyContent: 'center' },
  heroImage: { borderRadius: 25 },
  heroShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(24, 7, 16, 0.64)' },
  heroContent: { paddingHorizontal: 27, paddingVertical: 32, alignItems: 'flex-start' },
  heroPill: { borderWidth: 1, borderColor: 'rgba(242,229,207,0.55)', backgroundColor: 'rgba(30,10,18,0.25)', borderRadius: 30, paddingHorizontal: 12, paddingVertical: 7 },
  heroPillText: { color: '#F2DDBB', fontSize: 8, fontWeight: '900', letterSpacing: 1.7 },
  heroTitle: { color: '#FFFFFF', fontSize: 35, fontWeight: '900', lineHeight: 42, letterSpacing: -0.8, marginTop: 20, maxWidth: 560 },
  heroText: { color: '#F4EDE9', fontSize: 14, lineHeight: 22, marginTop: 14, maxWidth: 520 },
  heroButton: { backgroundColor: C.gold, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 15, flexDirection: 'row', alignItems: 'center', marginTop: 24 },
  heroButtonText: { color: C.ink, fontSize: 9, fontWeight: '900', letterSpacing: 0.9 },
  heroButtonArrow: { color: C.ink, fontSize: 17, marginLeft: 18 },
  heroCaption: { color: '#E9D2B1', fontSize: 8, fontWeight: '800', letterSpacing: 1.3, marginTop: 22 },
  welcomeStrip: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.blush, borderRadius: 15, padding: 16, marginBottom: 31, borderWidth: 1, borderColor: C.border },
  welcomeCross: { color: C.gold, fontSize: 27, marginRight: 14 },
  welcomeCopy: { flex: 1 },
  welcomeTitle: { color: C.ink, fontSize: 13, fontWeight: '900' },
  welcomeText: { color: C.muted, fontSize: 11, lineHeight: 17, marginTop: 4 },
  supportFeature: { backgroundColor: '#F0E7DD', borderRadius: 18, padding: 20, marginBottom: 32, borderWidth: 1, borderColor: '#E3D3C3' },
  supportFeatureTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  supportFeatureIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  supportFeatureCross: { color: C.gold, fontSize: 20 },
  supportFeatureEyebrow: { color: C.burgundy, fontSize: 8, fontWeight: '900', letterSpacing: 1.4 },
  supportFeatureTitle: { color: C.ink, fontSize: 21, fontWeight: '900', marginTop: 14 },
  supportFeatureText: { color: '#6F6263', fontSize: 12, lineHeight: 19, marginTop: 7 },
  supportFeatureActionRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16 },
  supportFeatureAction: { color: C.burgundy, fontSize: 9, fontWeight: '900', letterSpacing: 0.8 },
  supportFeatureArrow: { color: C.burgundy, fontSize: 17, marginLeft: 12 },
  sectionHeading: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 16, marginTop: 7 },
  sectionHeadingText: { flex: 1 },
  eyebrow: { color: C.gold, fontSize: 8, fontWeight: '900', letterSpacing: 1.6 },
  sectionTitle: { color: C.ink, fontSize: 21, fontWeight: '900', marginTop: 6, letterSpacing: -0.35 },
  viewAll: { color: C.burgundy, fontSize: 11, fontWeight: '900', paddingBottom: 3 },
  devotionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 11, marginBottom: 34 },
  devotionCard: { width: '48%', flexGrow: 1, flexBasis: 145, minHeight: 180, backgroundColor: C.paper, borderWidth: 1, borderColor: C.border, borderRadius: 17, padding: 15 },
  devotionIconWrap: { width: 39, height: 39, borderRadius: 13, backgroundColor: '#F7F0E7', alignItems: 'center', justifyContent: 'center', marginBottom: 13 },
  devotionIcon: { color: C.gold, fontSize: 22 },
  devotionPeriod: { color: C.gold, fontSize: 8, fontWeight: '900', letterSpacing: 1.4 },
  devotionTitle: { color: C.ink, fontSize: 14, fontWeight: '900', marginTop: 6 },
  devotionSubtitle: { color: C.muted, fontSize: 10, lineHeight: 16, marginTop: 5 },
  cardAction: { color: C.burgundy, fontSize: 8, fontWeight: '900', letterSpacing: 0.8, marginTop: 'auto', paddingTop: 13 },
  massFeature: { backgroundColor: C.burgundyDeep, borderRadius: 19, padding: 22, marginBottom: 34 },
  massFeatureTop: { flexDirection: 'row', alignItems: 'center' },
  massIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(242,229,207,0.14)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  massIconText: { color: '#E9CFA7', fontSize: 23 },
  massEyebrow: { color: '#E9CFA7', fontSize: 8, fontWeight: '900', letterSpacing: 1.5 },
  massTitle: { color: '#FFFFFF', fontSize: 23, lineHeight: 29, fontWeight: '900', marginTop: 19, maxWidth: 440 },
  massDescription: { color: '#E9DDE0', fontSize: 12, lineHeight: 19, marginTop: 8, maxWidth: 510 },
  massActionRow: { flexDirection: 'row', alignItems: 'center', marginTop: 20 },
  massAction: { color: '#E9CFA7', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  massArrow: { color: '#E9CFA7', fontSize: 17, marginLeft: 12 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 11, marginBottom: 34 },
  quickCard: { width: '48%', flexGrow: 1, flexBasis: 145, minHeight: 155, backgroundColor: C.paper, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 15 },
  quickIconWrap: { width: 37, height: 37, borderRadius: 12, backgroundColor: '#F7F0E7', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  quickIcon: { color: C.gold, fontSize: 21 },
  quickTitle: { color: C.ink, fontSize: 13, fontWeight: '900' },
  quickDetail: { color: C.muted, fontSize: 10, lineHeight: 15, marginTop: 5 },
  quickArrow: { color: C.burgundy, fontSize: 9, fontWeight: '900', marginTop: 'auto', paddingTop: 12 },
  vaticanSection: { backgroundColor: '#F0E7DD', borderRadius: 19, padding: 21, marginBottom: 34, borderWidth: 1, borderColor: '#E8DCCF' },
  vaticanTopline: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  vaticanEyebrow: { color: C.burgundy, fontSize: 8, fontWeight: '900', letterSpacing: 1.4 },
  vaticanCross: { color: C.gold, fontSize: 22 },
  vaticanTitle: { color: C.ink, fontSize: 22, fontWeight: '900', marginTop: 13 },
  vaticanText: { color: '#6F6263', fontSize: 12, lineHeight: 19, marginTop: 8, maxWidth: 600 },
  vaticanActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 17 },
  vaticanPrimary: { backgroundColor: C.burgundy, borderRadius: 9, paddingHorizontal: 14, paddingVertical: 12 },
  vaticanPrimaryText: { color: '#FFFFFF', fontSize: 9, fontWeight: '900', letterSpacing: 0.8 },
  vaticanSecondary: { borderWidth: 1, borderColor: '#CBB8A8', borderRadius: 9, paddingHorizontal: 14, paddingVertical: 12 },
  vaticanSecondaryText: { color: C.burgundy, fontSize: 9, fontWeight: '900', letterSpacing: 0.8 },
  vaticanNote: { color: '#8B7C7B', fontSize: 9, lineHeight: 14, marginTop: 13 },
  connectionRow: { flexDirection: 'row', gap: 11, marginBottom: 29 },
  connectionCard: { flex: 1, minHeight: 172, backgroundColor: C.paper, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 15 },
  connectionIcon: { color: C.gold, fontSize: 24, marginBottom: 12 },
  connectionTitle: { color: C.ink, fontSize: 13, fontWeight: '900' },
  connectionText: { color: C.muted, fontSize: 10, lineHeight: 16, marginTop: 6 },
  calendarCard: { backgroundColor: C.blush, borderRadius: 18, padding: 19, flexDirection: 'row', alignItems: 'flex-start', borderWidth: 1, borderColor: C.border },
  calendarSymbolWrap: { width: 43, height: 43, borderRadius: 13, backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  calendarSymbol: { color: C.burgundy, fontSize: 22 },
  calendarCopy: { flex: 1 },
  calendarEyebrow: { color: C.gold, fontSize: 8, fontWeight: '900', letterSpacing: 1.5 },
  calendarTitle: { color: C.ink, fontSize: 17, lineHeight: 23, fontWeight: '900', marginTop: 8 },
  calendarDescription: { color: C.muted, fontSize: 11, lineHeight: 17, marginTop: 7 },
  calendarAction: { color: C.burgundy, fontSize: 9, fontWeight: '900', letterSpacing: 0.7, marginTop: 14 },
  footer: { alignItems: 'center', paddingTop: 35, paddingBottom: 18 },
  footerCross: { color: C.gold, fontSize: 22, marginBottom: 8 },
  footerBrand: { color: C.burgundy, fontSize: 12, fontWeight: '900', letterSpacing: 2 },
  footerText: { color: C.muted, fontSize: 10, marginTop: 6 },
  footerFine: { color: '#A59A98', fontSize: 9, marginTop: 12 },
});
