import React, { useEffect, useMemo, useState } from 'react';
import { getCommunityIntentions, getToken, prayForCommunityIntention, submitCommunityIntention } from '@/lib/catholic-life-api';
import {
  Alert,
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

type Intention = {
  id: number;
  name: string;
  category: string;
  message: string;
  date: string;
  prayers: number;
  anonymous: boolean;
};

const categories = [
  'Healing',
  'Family',
  'Employment',
  'Guidance',
  'Thanksgiving',
  'Studies',
  'Financial needs',
  'Other',
];

const filters = ['All', ...categories];

export default function IntentionsScreen() {
  const [intentions, setIntentions] = useState<Intention[]>([]);
  const [loadingIntentions, setLoadingIntentions] = useState(true);
  const [category, setCategory] = useState('All');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Other');
  const [anonymous, setAnonymous] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [prayed, setPrayed] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadIntentions = async () => {
      try {
        const result = await getCommunityIntentions();
        if (cancelled) return;

        setIntentions(result.intentions.map((item) => ({
          id: item.id,
          name: item.anonymous ? 'Anonymous' : item.name || 'A fellow Catholic',
          category: item.category,
          message: item.message,
          date: new Date(item.created_at).toLocaleDateString(),
          prayers: item.prayers,
          anonymous: item.anonymous,
        })));
      } catch (error) {
        console.error('Could not load community intentions:', error);
        if (!cancelled) {
          Alert.alert('Unable to load intentions', 'Please check your connection and try again.');
        }
      } finally {
        if (!cancelled) setLoadingIntentions(false);
      }
    };

    void loadIntentions();
    return () => { cancelled = true; };
  }, []);



  const visibleIntentions = useMemo(
    () =>
      intentions.filter(
        (item) => category === 'All' || item.category === category,
      ),
    [intentions, category],
  );

  const totalPrayers = intentions.reduce((sum, item) => sum + item.prayers, 0);

  const submitIntention = async () => {
    if (message.trim().length < 10) {
      Alert.alert(
        'Prayer request needed',
        'Please write at least 10 characters describing your intention.',
      );
      return;
    }

    try {
      if (!(await getToken())) {
        Alert.alert(
          'Sign in required',
          'Please sign in with your phone number before submitting a prayer intention.',
        );
        return;
      }

      await submitCommunityIntention({
        category: selectedCategory,
        message: message.trim(),
        anonymous,
        ...(anonymous ? {} : { name: name.trim() || 'A fellow Catholic' }),
      });

      setMessage('');
      setName('');
      setAnonymous(true);
      setShowForm(false);
      setSubmitted(true);
      Alert.alert(
        'Intention received',
        'Thank you. Your prayer intention has been submitted for review and will appear in the community feed after approval.',
      );
    } catch (error) {
      console.error('Prayer intention submission failed:', error);
      Alert.alert(
        'Submission failed',
        error instanceof Error ? error.message : 'Please try again shortly.',
      );
    }
  };

  const prayFor = async (id: number) => {
    if (prayed.includes(id)) return;

    try {
      if (!(await getToken())) {
        Alert.alert(
          'Sign in required',
          'Please sign in to record your prayer for this intention.',
        );
        return;
      }

      const result = await prayForCommunityIntention(id);

      setPrayed((previous) =>
        previous.includes(id) ? previous : [...previous, id]
      );

      setIntentions((previous) =>
        previous.map((item) =>
          item.id === id ? { ...item, prayers: result.prayers } : item
        )
      );
    } catch (error) {
      console.error('Could not record prayer:', error);
      Alert.alert(
        'Unable to record prayer',
        error instanceof Error ? error.message : 'Please try again.',
      );
    }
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

      <Text style={styles.eyebrow}>WE PRAY TOGETHER</Text>
      <Text style={styles.title}>Prayer Intentions</Text>
      <Text style={styles.intro}>
        Whatever you are going through, you do not have to pray alone. Share
        your intentions and join others in bringing their needs before God.
      </Text>

      <View style={styles.hero}>
        <Text style={styles.heroCross}>✝</Text>
        <Text style={styles.heroTitle}>A community united in prayer</Text>
        <Text style={styles.heroText}>
          Pray for one another, offer encouragement and remember that every
          sincere prayer matters.
        </Text>
        <Text style={styles.heroVerse}>
          “Pray for one another, that you may be healed.”
        </Text>
        <Text style={styles.heroReference}>James 5:16</Text>
        <Pressable
          onPress={() => {
            setSubmitted(false);
            setShowForm(true);
          }}
          style={styles.heroButton}
        >
          <Text style={styles.heroButtonText}>+ Submit a prayer request</Text>
        </Pressable>
      </View>

      {loadingIntentions && (
        <Text style={styles.intro}>Loading community prayer intentions...</Text>
      )}
      {!loadingIntentions && intentions.length === 0 && (
        <Text style={styles.intro}>
          There are no approved prayer intentions yet. You can submit an intention for review.
        </Text>
      )}
      {submitted && (
        <View style={styles.success}>
          <Text style={styles.successTitle}>Your intention has been received</Text>
          <Text style={styles.successText}>
            Thank you for sharing. Your intention is awaiting review before appearing in the community prayer feed.
          </Text>
        </View>
      )}

      {showForm && (
        <View style={styles.formCard}>
          <View style={styles.formHeader}>
            <Text style={styles.formTitle}>Share your intention</Text>
            <Pressable onPress={() => setShowForm(false)}>
              <Text style={styles.close}>✕</Text>
            </Pressable>
          </View>

          <Text style={styles.fieldLabel}>PRAYER CATEGORY</Text>
          <View style={styles.categoryGrid}>
            {categories.map((item) => (
              <Pressable
                key={item}
                onPress={() => setSelectedCategory(item)}
                style={[
                  styles.formChip,
                  selectedCategory === item && styles.formChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.formChipText,
                    selectedCategory === item && styles.formChipTextActive,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.fieldLabel}>YOUR NAME (OPTIONAL)</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            editable={!anonymous}
            placeholder="Enter your name"
            placeholderTextColor="#A99B98"
            style={[styles.input, anonymous && styles.inputDisabled]}
          />

          <Text style={styles.fieldLabel}>YOUR PRAYER REQUEST</Text>
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Write your prayer intention here..."
            placeholderTextColor="#A99B98"
            multiline
            textAlignVertical="top"
            style={styles.textarea}
            maxLength={1000}
          />
          <Text style={styles.characterCount}>{message.length}/1000</Text>

          <Pressable
            onPress={() => setAnonymous((value) => !value)}
            style={styles.anonymousRow}
          >
            <View style={[styles.checkbox, anonymous && styles.checkboxActive]}>
              {anonymous && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <View style={styles.anonymousInfo}>
              <Text style={styles.anonymousTitle}>Submit anonymously</Text>
              <Text style={styles.anonymousText}>
                Your name will not appear with this intention.
              </Text>
            </View>
          </Pressable>

          <View style={styles.privacyNote}>
            <Text style={styles.privacyTitle}>Your privacy matters</Text>
            <Text style={styles.privacyText}>
              Avoid sharing phone numbers, home addresses, passwords or
              sensitive personal information in a public prayer request.
            </Text>
          </View>

          <Pressable onPress={submitIntention} style={styles.submitButton}>
            <Text style={styles.submitButtonText}>Submit prayer intention</Text>
          </Pressable>
          <Pressable onPress={() => setShowForm(false)} style={styles.cancelButton}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{intentions.length}</Text>
          <Text style={styles.statLabel}>INTENTIONS SHOWN</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{totalPrayers}</Text>
          <Text style={styles.statLabel}>PRAYERS OFFERED</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Pray for others</Text>
          <Text style={styles.sectionSub}>
            Every intention deserves compassion.
          </Text>
        </View>
        <Pressable
          onPress={() => {
            setSubmitted(false);
            setShowForm(true);
          }}
          style={styles.smallAdd}
        >
          <Text style={styles.smallAddText}>+ Add</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {filters.map((item) => (
          <Pressable
            key={item}
            onPress={() => setCategory(item)}
            style={[
              styles.filterChip,
              category === item && styles.filterActive,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                category === item && styles.filterTextActive,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {visibleIntentions.map((item) => {
        const hasPrayed = prayed.includes(item.id);

        return (
          <View key={item.id} style={styles.intentionCard}>
            <View style={styles.intentionHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {item.anonymous ? '✝' : '♡'}
                </Text>
              </View>
              <View style={styles.personInfo}>
                <Text style={styles.personName}>{item.name}</Text>
                <Text style={styles.dateText}>{item.date}</Text>
              </View>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>{item.category}</Text>
              </View>
            </View>

            <Text style={styles.intentionMessage}>{item.message}</Text>

            <View style={styles.intentionFooter}>
              <Text style={styles.prayerCount}>
                {item.prayers} {item.prayers === 1 ? 'person' : 'people'} prayed
              </Text>
              <Pressable
                onPress={() => prayFor(item.id)}
                disabled={hasPrayed}
                style={[
                  styles.prayButton,
                  hasPrayed && styles.prayedButton,
                ]}
              >
                <Text
                  style={[
                    styles.prayButtonText,
                    hasPrayed && styles.prayedButtonText,
                  ]}
                >
                  {hasPrayed ? '✓ Prayed' : '♡ I prayed'}
                </Text>
              </Pressable>
            </View>
          </View>
        );
      })}

      {visibleIntentions.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyCross}>✝</Text>
          <Text style={styles.emptyTitle}>No intentions in this category yet</Text>
          <Text style={styles.emptyText}>
            You can be the first to share a prayer request.
          </Text>
          <Pressable
            onPress={() => setShowForm(true)}
            style={styles.emptyButton}
          >
            <Text style={styles.emptyButtonText}>Share an intention</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.scriptureCard}>
        <Text style={styles.scriptureCross}>✝</Text>
        <Text style={styles.scriptureQuote}>
          “For where two or three are gathered together in my name, there am I
          in the midst of them.”
        </Text>
        <Text style={styles.scriptureReference}>MATTHEW 18:20</Text>
      </View>

      <View style={styles.guidance}>
        <Text style={styles.guidanceTitle}>A gentle reminder</Text>
        <Text style={styles.guidanceText}>
          Prayer intentions are not a substitute for emergency assistance,
          medical care or professional support. If someone is in immediate
          danger, contact the appropriate local emergency service.
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.cross}>✝</Text>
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
  hero: { backgroundColor: C.burgundy, borderRadius: 21, padding: 22, marginBottom: 17 },
  heroCross: { color: C.gold, fontSize: 31, marginBottom: 12 },
  heroTitle: { color: C.white, fontSize: 20, fontWeight: '900', marginBottom: 9 },
  heroText: { color: '#F0DFDF', fontSize: 12, lineHeight: 20 },
  heroVerse: { color: '#E8C998', fontSize: 11, fontStyle: 'italic', marginTop: 15 },
  heroReference: { color: '#E8C998', fontSize: 9, marginTop: 5 },
  heroButton: { backgroundColor: C.gold, borderRadius: 10, padding: 13, alignItems: 'center', marginTop: 19 },
  heroButtonText: { color: C.dark, fontSize: 11, fontWeight: '900' },
  success: { backgroundColor: '#E8F0E8', borderRadius: 12, padding: 14, marginBottom: 15 },
  successTitle: { color: '#355B3D', fontSize: 12, fontWeight: '900' },
  successText: { color: '#47664E', fontSize: 10, lineHeight: 17, marginTop: 4 },
  formCard: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 17, padding: 17, marginBottom: 18 },
  formHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  formTitle: { color: C.burgundy, fontSize: 17, fontWeight: '900' },
  close: { color: C.muted, fontSize: 17, padding: 5 },
  fieldLabel: { color: C.gold, fontSize: 9, fontWeight: '900', letterSpacing: 1.1, marginTop: 12, marginBottom: 8 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  formChip: { borderWidth: 1, borderColor: C.border, borderRadius: 20, paddingHorizontal: 11, paddingVertical: 8 },
  formChipActive: { backgroundColor: C.burgundy, borderColor: C.burgundy },
  formChipText: { color: '#75676A', fontSize: 9, fontWeight: '700' },
  formChipTextActive: { color: C.white },
  input: { borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 12, color: C.dark, fontSize: 12, backgroundColor: C.white },
  inputDisabled: { backgroundColor: '#F5F1ED', color: C.muted },
  textarea: { minHeight: 120, borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 12, color: C.dark, fontSize: 12, lineHeight: 19 },
  characterCount: { color: C.muted, fontSize: 9, textAlign: 'right', marginTop: 5 },
  anonymousRow: { flexDirection: 'row', alignItems: 'center', marginTop: 17, paddingVertical: 8 },
  checkbox: { width: 19, height: 19, borderWidth: 1, borderColor: C.gold, borderRadius: 5, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  checkboxActive: { backgroundColor: C.burgundy, borderColor: C.burgundy },
  checkmark: { color: C.white, fontSize: 12, fontWeight: '900' },
  anonymousInfo: { flex: 1 },
  anonymousTitle: { color: C.dark, fontSize: 11, fontWeight: '900' },
  anonymousText: { color: C.muted, fontSize: 9, marginTop: 3 },
  privacyNote: { backgroundColor: C.soft, borderRadius: 9, padding: 11, marginTop: 10 },
  privacyTitle: { color: C.burgundy, fontSize: 10, fontWeight: '900', marginBottom: 4 },
  privacyText: { color: '#65585B', fontSize: 9, lineHeight: 16 },
  submitButton: { backgroundColor: C.burgundy, borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 16 },
  submitButtonText: { color: C.white, fontSize: 11, fontWeight: '900' },
  cancelButton: { alignItems: 'center', padding: 11, marginTop: 3 },
  cancelText: { color: C.muted, fontSize: 10, fontWeight: '800' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 27 },
  statCard: { flex: 1, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 13, padding: 15 },
  statNumber: { color: C.burgundy, fontSize: 24, fontWeight: '900' },
  statLabel: { color: C.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1, marginTop: 5 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { color: C.dark, fontSize: 19, fontWeight: '900' },
  sectionSub: { color: C.muted, fontSize: 10, marginTop: 5 },
  smallAdd: { backgroundColor: C.burgundy, borderRadius: 9, paddingHorizontal: 14, paddingVertical: 9 },
  smallAddText: { color: C.white, fontSize: 10, fontWeight: '900' },
  filters: { gap: 7, paddingVertical: 14, paddingRight: 12 },
  filterChip: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8 },
  filterActive: { backgroundColor: C.burgundy, borderColor: C.burgundy },
  filterText: { color: '#75676A', fontSize: 9, fontWeight: '800' },
  filterTextActive: { color: C.white },
  intentionCard: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 15, padding: 15, marginBottom: 11 },
  intentionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 13 },
  avatar: { width: 35, height: 35, borderRadius: 18, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  avatarText: { color: C.gold, fontSize: 17 },
  personInfo: { flex: 1 },
  personName: { color: C.dark, fontSize: 11, fontWeight: '900' },
  dateText: { color: C.muted, fontSize: 9, marginTop: 4 },
  categoryBadge: { backgroundColor: C.soft, borderRadius: 20, paddingHorizontal: 9, paddingVertical: 6 },
  categoryBadgeText: { color: C.burgundy, fontSize: 8, fontWeight: '900' },
  intentionMessage: { color: '#51464A', fontSize: 12, lineHeight: 21 },
  intentionFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: C.border, marginTop: 13, paddingTop: 12 },
  prayerCount: { color: C.muted, fontSize: 9 },
  prayButton: { borderWidth: 1, borderColor: C.burgundy, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8 },
  prayedButton: { backgroundColor: C.soft, borderColor: C.soft },
  prayButtonText: { color: C.burgundy, fontSize: 9, fontWeight: '900' },
  prayedButtonText: { color: '#47664E' },
  empty: { backgroundColor: C.white, borderRadius: 15, padding: 24, alignItems: 'center' },
  emptyCross: { color: C.gold, fontSize: 28, marginBottom: 10 },
  emptyTitle: { color: C.burgundy, fontSize: 13, fontWeight: '900', textAlign: 'center' },
  emptyText: { color: C.muted, fontSize: 10, textAlign: 'center', marginTop: 7 },
  emptyButton: { backgroundColor: C.burgundy, borderRadius: 9, padding: 11, marginTop: 13 },
  emptyButtonText: { color: C.white, fontSize: 10, fontWeight: '900' },
  scriptureCard: { backgroundColor: C.burgundy, borderRadius: 17, padding: 20, marginTop: 22, alignItems: 'center' },
  scriptureCross: { color: C.gold, fontSize: 26, marginBottom: 10 },
  scriptureQuote: { color: C.white, fontSize: 12, lineHeight: 21, textAlign: 'center', fontStyle: 'italic' },
  scriptureReference: { color: '#E8C998', fontSize: 9, fontWeight: '900', letterSpacing: 1.2, marginTop: 12 },
  guidance: { backgroundColor: C.soft, borderRadius: 13, padding: 15, marginTop: 17 },
  guidanceTitle: { color: C.burgundy, fontSize: 11, fontWeight: '900', marginBottom: 6 },
  guidanceText: { color: '#65585B', fontSize: 9, lineHeight: 17 },
  footer: { alignItems: 'center', paddingTop: 27 },
});
