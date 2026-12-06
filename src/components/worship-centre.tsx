import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  ImageBackground,
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';

type Mode = 'mass' | 'radio' | 'audio';

const C = {
  burgundy: '#641D32',
  burgundyDeep: '#35121F',
  cream: '#FAF7F2',
  gold: '#C49A58',
  dark: '#28151D',
  muted: '#81777A',
  white: '#FFFFFF',
  soft: '#F1E9DF',
  border: '#E9DED4',
};

type Source = {
  symbol: string;
  title: string;
  location: string;
  subtitle: string;
  detail: string;
  url: string;
  action: string;
};

const sources: Record<Mode, Source[]> = {
  mass: [
    {
      symbol: '✝', title: 'Catholic Television of Nigeria', location: 'Nigeria',
      subtitle: 'Catholic television, Mass celebrations and religious programmes.',
      detail: 'Official broadcaster website', url: 'https://www.ctvnigeria.com/', action: 'WATCH BROADCASTS',
    },
    {
      symbol: '✝', title: 'St. Martin Catholic Church', location: 'Lugbe, Abuja',
      subtitle: 'Parish livestream information and Facebook broadcasts.',
      detail: 'Sunday and weekday Mass information', url: 'https://www.stmartinscatholicchurchlugbe.org/live-streamed-mass/', action: 'OPEN MASS STREAM',
    },
    {
      symbol: '✝', title: 'Christ the King Catholic Church', location: 'Kubwa, Abuja',
      subtitle: 'Parish Sunday Mass livestream information.',
      detail: 'Parish website and live-stream link', url: 'https://ckcparishkubwa.com/', action: 'OPEN PARISH STREAM',
    },
    {
      symbol: '✝', title: "St. Mary's Catholic Church", location: 'Isolo, Lagos',
      subtitle: 'Live Mass page, published schedule and video archives.',
      detail: 'Parish live broadcast page', url: 'https://stmarysisolo.org/mass-streaming', action: 'WATCH MASS',
    },
    {
      symbol: 'V', title: 'Vatican News', location: 'Vatican City',
      subtitle: 'Papal celebrations, Vatican events and Church coverage.',
      detail: 'Official Vatican News channel', url: 'https://www.youtube.com/@VaticanNews', action: 'WATCH VATICAN',
    },
  ],
  radio: [
    {
      symbol: '♫', title: 'Radio Maria Nigeria', location: 'Wuse Zone 2, Abuja',
      subtitle: 'Catholic radio, prayer programmes, reflections and discussions.',
      detail: 'Official live-radio page · FM 91.3 Abuja', url: 'https://radiomaria.ng/live-radio/', action: 'OPEN LIVE RADIO',
    },
    {
      symbol: '♫', title: 'Radio Maria Nigeria', location: 'Official station website',
      subtitle: 'Programme information, podcasts and station updates.',
      detail: 'Official broadcaster website', url: 'https://radiomaria.ng/', action: 'VIEW PROGRAMMES',
    },
    {
      symbol: 'E', title: 'EWTN Radio', location: 'International',
      subtitle: 'Catholic teaching, prayer, interviews and spiritual programmes.',
      detail: 'Official EWTN listening options', url: 'https://www.ewtn.com/radio', action: 'LISTEN TO EWTN',
    },
  ],
  audio: [
    {
      symbol: '♫', title: 'Radio Maria Nigeria Podcasts', location: 'Abuja, Nigeria',
      subtitle: 'Recorded Catholic programmes and reflections.',
      detail: 'Official station website', url: 'https://radiomaria.ng/', action: 'EXPLORE AUDIO',
    },
    {
      symbol: 'E', title: 'EWTN Audio', location: 'International',
      subtitle: 'Catholic programmes, radio shows and on-demand resources.',
      detail: 'Official EWTN resources', url: 'https://www.ewtn.com/radio', action: 'EXPLORE EWTN',
    },
    {
      symbol: 'V', title: 'Vatican News Recordings', location: 'Vatican City',
      subtitle: 'Papal messages, audiences and Vatican coverage.',
      detail: 'Official Vatican News channel', url: 'https://www.youtube.com/@VaticanNews', action: 'WATCH RECORDINGS',
    },
  ],
};

const pageInfo = {
  mass: {
    eyebrow: 'THE HOLY EUCHARIST', title: 'Live Mass & Celebrations',
    description: 'Find Catholic Mass broadcasts from Abuja, Lagos, other parts of Nigeria and the universal Church.',
    feature: 'GATHER IN PRAYER', featureText: 'Follow parish and Catholic broadcaster pages for scheduled Masses, special celebrations and recordings.',
    section: 'Catholic Mass broadcasts', note: 'A listing means the source publishes livestream information. It does not mean the church is broadcasting live right now. Broadcast times can change; check the parish page before joining.',
  },
  radio: {
    eyebrow: 'FAITH IN EVERY MOMENT', title: 'Catholic Radio Nigeria',
    description: 'Listen to Catholic radio and discover prayer, teaching, music and conversations from Abuja and beyond.',
    feature: 'LISTEN WITH THE CHURCH', featureText: 'Start with Radio Maria Nigeria in Abuja. Its official live-radio page provides access to the station player when the stream is available.',
    section: 'Catholic radio stations', note: 'The Radio Maria page currently lists an audio player, but stream availability can change. The app opens the station’s official player rather than claiming an unverified live status.',
  },
  audio: {
    eyebrow: 'LISTEN AND REFLECT', title: 'Catholic Audio',
    description: 'Discover Catholic programmes, recorded reflections, Bible audio and spiritual resources.',
    feature: 'TAKE THE WORD WITH YOU', featureText: 'Explore recordings and audio resources from recognised Catholic broadcasters.',
    section: 'Audio and recorded programmes', note: 'Content opens on the broadcaster’s own platform. Availability and access conditions may vary.',
  },
};

export default function WorshipCentre({ mode }: { mode: Mode }) {
  const info = pageInfo[mode];
  const items = sources[mode];

  const openSource = async (url: string) => {
    try {
      await WebBrowser.openBrowserAsync(url, {
        presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
        toolbarColor: C.burgundy,
        controlsColor: C.burgundy,
      });
    } catch {
      Alert.alert('Unable to open broadcast', 'Please check your internet connection and try again.');
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.topLine}>
        <View><Text style={styles.brand}>CATHOLIC LIFE</Text><Text style={styles.brandSub}>FAITH · PRAYER · COMMUNION</Text></View>
        <Text style={styles.brandMark}>✝</Text>
      </View>

      <View style={styles.heading}>
        <Text style={styles.eyebrow}>{info.eyebrow}</Text>
        <Text style={styles.title}>{info.title}</Text>
        <Text style={styles.description}>{info.description}</Text>
      </View>

      <ImageBackground
        source={mode === 'mass' ? require('../../assets/images/catholic-mass-feature.png') : require('../../assets/images/catholic-basilica-hero.png')}
        style={styles.featureImage}
        imageStyle={styles.featureImageStyle}
        resizeMode="cover"
      >
        <View style={styles.imageShade} />
        <View style={styles.featureContent}>
          <View style={styles.livePill}><View style={styles.liveDot} /><Text style={styles.liveText}>{mode === 'mass' ? 'BROADCAST DIRECTORY' : mode === 'radio' ? 'ABUJA · NIGERIA' : 'CATHOLIC AUDIO'}</Text></View>
          <Text style={styles.featureLabel}>{info.feature}</Text>
          <Text style={styles.featureText}>{info.featureText}</Text>
          {mode === 'radio' ? <Pressable onPress={() => openSource('https://radiomaria.ng/live-radio/')} style={styles.featureButton}><Text style={styles.featureButtonText}>OPEN RADIO MARIA PLAYER  →</Text></Pressable> : null}
        </View>
      </ImageBackground>

      <View style={styles.sectionHeading}>
        <View><Text style={styles.sectionTitle}>{info.section}</Text><Text style={styles.sectionSubtitle}>Churches and official Catholic broadcasters</Text></View>
        <Text style={styles.count}>{items.length} SOURCES</Text>
      </View>

      {items.map((item) => (
        <View style={styles.sourceCard} key={item.title + item.location}>
          <View style={styles.sourceTop}>
            <View style={styles.sourceIcon}><Text style={styles.sourceSymbol}>{item.symbol}</Text></View>
            <View style={styles.sourceText}>
              <Text style={styles.sourceTitle}>{item.title}</Text>
              <Text style={styles.location}>{item.location}</Text>
              <Text style={styles.sourceSubtitle}>{item.subtitle}</Text>
            </View>
          </View>
          <View style={styles.sourceBottom}>
            <Text style={styles.sourceDetail}>{item.detail}</Text>
            <Pressable onPress={() => openSource(item.url)} style={({ pressed }) => [styles.openButton, pressed && styles.pressed]}>
              <Text style={styles.openButtonText}>{item.action}  ↗</Text>
            </Pressable>
          </View>
        </View>
      ))}

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>Broadcast availability</Text>
        <Text style={styles.infoText}>{info.note}</Text>
      </View>

      <View style={styles.footer}><Text style={styles.footerCross}>✝</Text><Text style={styles.footerText}>CATHOLIC LIFE</Text><Text style={styles.footerSubtext}>FAITH · PRAYER · COMMUNITY</Text></View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.cream },
  container: { paddingHorizontal: 22, paddingTop: 26, paddingBottom: 150, width: '100%', maxWidth: 900, alignSelf: 'center' },
  topLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 26 },
  brand: { color: C.burgundy, fontSize: 12, fontWeight: '900', letterSpacing: 2.5 },
  brandSub: { color: C.muted, fontSize: 8, letterSpacing: 1.4, marginTop: 5 },
  brandMark: { color: C.gold, fontSize: 25 },
  heading: { marginBottom: 21 },
  eyebrow: { color: C.gold, fontSize: 10, fontWeight: '900', letterSpacing: 2, marginBottom: 9 },
  title: { color: C.burgundy, fontSize: 32, fontWeight: '900', letterSpacing: -0.8, marginBottom: 9 },
  description: { color: '#75676A', fontSize: 14, lineHeight: 22, maxWidth: 650 },
  featureImage: { minHeight: 260, borderRadius: 22, overflow: 'hidden', justifyContent: 'flex-end', marginBottom: 30, backgroundColor: C.burgundyDeep },
  featureImageStyle: { borderRadius: 22 },
  imageShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(28, 8, 17, 0.56)' },
  featureContent: { padding: 23, maxWidth: 650 },
  livePill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 11, paddingVertical: 7, borderRadius: 30, marginBottom: 15 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#E8B65F' },
  liveText: { color: '#FFF8EE', fontSize: 9, fontWeight: '900', letterSpacing: 1.2 },
  featureLabel: { color: '#F0C982', fontSize: 10, fontWeight: '900', letterSpacing: 1.8, marginBottom: 8 },
  featureText: { color: '#FFFFFF', fontSize: 14, lineHeight: 22, maxWidth: 570 },
  featureButton: { alignSelf: 'flex-start', backgroundColor: C.gold, paddingHorizontal: 15, paddingVertical: 12, borderRadius: 10, marginTop: 15 },
  featureButtonText: { color: C.dark, fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { color: C.dark, fontSize: 19, fontWeight: '900' },
  sectionSubtitle: { color: C.muted, fontSize: 11, marginTop: 5 },
  count: { color: C.gold, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  sourceCard: { backgroundColor: C.white, borderRadius: 18, borderWidth: 1, borderColor: C.border, padding: 18, marginBottom: 12 },
  sourceTop: { flexDirection: 'row', alignItems: 'center' },
  sourceIcon: { width: 48, height: 48, borderRadius: 15, backgroundColor: C.soft, justifyContent: 'center', alignItems: 'center', marginRight: 13 },
  sourceSymbol: { color: C.burgundy, fontSize: 22, fontWeight: '800' },
  sourceText: { flex: 1 },
  sourceTitle: { color: C.dark, fontSize: 14, fontWeight: '900', marginBottom: 3 },
  location: { color: C.burgundy, fontSize: 10, fontWeight: '800', marginBottom: 5 },
  sourceSubtitle: { color: C.muted, fontSize: 11, lineHeight: 17 },
  sourceBottom: { borderTopWidth: 1, borderTopColor: '#F0E9E2', marginTop: 14, paddingTop: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
  sourceDetail: { color: C.muted, fontSize: 10, flexShrink: 1 },
  openButton: { backgroundColor: C.burgundy, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 9 },
  openButtonText: { color: C.white, fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  pressed: { opacity: 0.72 },
  infoBox: { backgroundColor: C.soft, borderRadius: 16, padding: 17, marginTop: 12, marginBottom: 25 },
  infoTitle: { color: C.burgundy, fontSize: 13, fontWeight: '800', marginBottom: 6 },
  infoText: { color: '#65585B', fontSize: 11, lineHeight: 18 },
  footer: { alignItems: 'center', paddingTop: 10 },
  footerCross: { color: C.gold, fontSize: 23, marginBottom: 7 },
  footerText: { color: C.burgundy, fontSize: 11, fontWeight: '900', letterSpacing: 2 },
  footerSubtext: { color: C.muted, fontSize: 8, letterSpacing: 1.5, marginTop: 5 },
});
