import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { apiRequest, getToken } from '@/lib/catholic-api';

const C = {
  burgundy: '#641D32',
  cream: '#FAF7F2',
  gold: '#C49A58',
  dark: '#28151D',
  muted: '#82757A',
  white: '#FFFFFF',
  border: '#E9DFDA',
  soft: '#F3EAE5',
};

type Preferences = {
  daily_reminder: boolean;
  morning_prayer: boolean;
  evening_prayer: boolean;
  community_updates: boolean;
  language: 'en' | 'fr' | 'es';
};

const DEFAULTS: Preferences = {
  daily_reminder: true,
  morning_prayer: true,
  evening_prayer: true,
  community_updates: false,
  language: 'en',
};

const preferenceRows: {
  key: keyof Pick<
    Preferences,
    'daily_reminder' | 'morning_prayer' | 'evening_prayer' | 'community_updates'
  >;
  title: string;
  description: string;
}[] = [
  {
    key: 'daily_reminder',
    title: 'Daily reminders',
    description: 'Receive a reminder to spend time with God each day.',
  },
  {
    key: 'morning_prayer',
    title: 'Morning prayer',
    description: 'Keep your morning prayer routine close.',
  },
  {
    key: 'evening_prayer',
    title: 'Evening prayer',
    description: 'Receive a reminder for evening prayer.',
  },
  {
    key: 'community_updates',
    title: 'Community updates',
    description: 'Parish events and community announcements.',
  },
];

export default function SettingsScreen() {
  const router = useRouter();
  const [preferences, setPreferences] = useState<Preferences>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [signedIn, setSignedIn] = useState(false);

  const loadPreferences = useCallback(async () => {
    try {
      const token = await getToken();
      setSignedIn(Boolean(token));

      if (!token) {
        setPreferences(DEFAULTS);
        return;
      }

      const result = await apiRequest<{ preferences: Partial<Preferences> }>(
        '/api/me/preferences'
      );

      setPreferences({
        ...DEFAULTS,
        ...(result.preferences || {}),
      });
    } catch (error: any) {
      Alert.alert(
        'Could not load preferences',
        error?.message || 'Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPreferences();
  }, [loadPreferences]);

  const updatePreference = async (
    key: keyof Preferences,
    value: boolean | 'en' | 'fr' | 'es'
  ) => {
    if (!signedIn) {
      Alert.alert(
        'Sign in required',
        'Please sign in from your Profile to save preferences to your account.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Profile', onPress: () => router.push('/profile') },
        ]
      );
      return;
    }

    const previous = preferences;
    setPreferences(current => ({ ...current, [key]: value }));
    setSaving(key);

    try {
      const result = await apiRequest<{ preferences: Partial<Preferences> }>(
        '/api/me/preferences',
        {
          method: 'PATCH',
          body: JSON.stringify({ [key]: value }),
        }
      );

      setPreferences(current => ({
        ...current,
        ...(result.preferences || {}),
      }));
    } catch (error: any) {
      setPreferences(previous);
      Alert.alert(
        'Preference not saved',
        error?.message || 'Please check your connection and try again.'
      );
    } finally {
      setSaving(null);
    }
  };

  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={s.container}
      showsVerticalScrollIndicator={false}
    >
      <Text style={s.eyebrow}>CATHOLIC LIFE</Text>
      <Text style={s.heading}>Settings</Text>
      <Text style={s.subtitle}>
        Manage your account preferences and Catholic Life experience.
      </Text>

      <View style={s.card}>
        <Text style={s.sectionTitle}>NOTIFICATION PREFERENCES</Text>

        {loading ? (
          <ActivityIndicator color={C.burgundy} style={{ padding: 20 }} />
        ) : (
          preferenceRows.map(item => (
            <View key={item.key} style={s.row}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={s.rowTitle}>{item.title}</Text>
                <Text style={s.rowDescription}>{item.description}</Text>
              </View>

              {saving === item.key ? (
                <ActivityIndicator color={C.burgundy} />
              ) : (
                <Switch
                  value={preferences[item.key]}
                  onValueChange={value => updatePreference(item.key, value)}
                  trackColor={{ false: '#D8CECA', true: '#B98B91' }}
                  thumbColor={
                    preferences[item.key] ? C.burgundy : C.white
                  }
                />
              )}
            </View>
          ))
        )}

        <Text style={s.note}>
          Your choices are saved to your account when signed in. Actual
          scheduled notifications still require device notification
          permissions and notification scheduling integration.
        </Text>
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>LANGUAGE</Text>
        <Text style={s.rowDescription}>
          Choose your preferred app language.
        </Text>

        <View style={s.choiceRow}>
          {[
            { label: 'English', value: 'en' as const },
            { label: 'French', value: 'fr' as const },
            { label: 'Spanish', value: 'es' as const },
          ].map(item => (
            <TouchableOpacity
              key={item.value}
              disabled={saving === 'language'}
              onPress={() => updatePreference('language', item.value)}
              style={[
                s.choice,
                preferences.language === item.value && s.choiceActive,
              ]}
            >
              <Text
                style={[
                  s.choiceText,
                  preferences.language === item.value && s.choiceTextActive,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {saving === 'language' && (
          <ActivityIndicator color={C.burgundy} style={{ marginTop: 12 }} />
        )}
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>COMMUNITY AND SUPPORT</Text>
        <TouchableOpacity style={s.action} onPress={() => router.push('/community')}>
          <Text style={s.actionText}>Catholic Community</Text><Text style={s.arrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.action} onPress={() => router.push('/support')}>
          <Text style={s.actionText}>Support Catholic Life</Text><Text style={s.arrow}>›</Text>
        </TouchableOpacity>
        <Text style={s.note}>Catholic Life is free to use. Contributions are voluntary and never required.</Text>
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>ACCOUNT AND SECURITY</Text>
        <TouchableOpacity
          style={s.action}
          onPress={() => router.push('/profile')}
        >
          <Text style={s.actionText}>Profile and phone verification</Text>
          <Text style={s.arrow}>›</Text>
        </TouchableOpacity>
        <Text style={s.note}>
          Account security and device-management features are not yet
          available in this preview.
        </Text>
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>PRIVACY AND SUPPORT</Text>
        <Text style={s.rowTitle}>Your account data</Text>
        <Text style={s.note}>
          Privacy requests, account deletion and support services require
          secure backend workflows that are still being developed.
        </Text>
        <Text style={s.version}>CATHOLIC LIFE · PREVIEW BUILD 1.0</Text>
      </View>

      <TouchableOpacity
        style={s.back}
        onPress={() => router.push('/profile')}
      >
        <Text style={s.backText}>BACK TO PROFILE</Text>
      </TouchableOpacity>

      <View style={s.footer}>
        <Text style={s.cross}>✝</Text>
        <Text style={s.footerText}>FAITH. PRAYER. COMMUNITY.</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.cream },
  container: {
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 155,
    width: '100%',
    maxWidth: 850,
    alignSelf: 'center',
  },
  eyebrow: {
    color: C.gold,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
  },
  heading: {
    color: C.burgundy,
    fontSize: 29,
    fontWeight: '900',
    marginTop: 8,
  },
  subtitle: {
    color: C.muted,
    fontSize: 11,
    marginTop: 7,
    marginBottom: 22,
    lineHeight: 18,
  },
  card: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
    padding: 21,
    marginBottom: 17,
  },
  sectionTitle: {
    color: C.gold,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  rowTitle: {
    color: C.dark,
    fontSize: 11,
    fontWeight: '900',
  },
  rowDescription: {
    color: C.muted,
    fontSize: 9,
    marginTop: 4,
    lineHeight: 15,
  },
  note: {
    color: C.muted,
    fontSize: 9,
    lineHeight: 16,
    marginTop: 12,
  },
  choiceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginTop: 15,
  },
  choice: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 9,
    paddingHorizontal: 15,
    paddingVertical: 11,
  },
  choiceActive: {
    backgroundColor: C.burgundy,
    borderColor: C.burgundy,
  },
  choiceText: {
    color: C.dark,
    fontSize: 10,
    fontWeight: '800',
  },
  choiceTextActive: { color: C.white },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  actionText: {
    color: C.dark,
    fontSize: 10,
    fontWeight: '800',
  },
  arrow: { color: C.gold, fontSize: 23 },
  version: {
    color: C.muted,
    fontSize: 8,
    letterSpacing: 1,
    marginTop: 17,
  },
  back: {
    backgroundColor: C.burgundy,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
  },
  backText: {
    color: C.white,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  footer: { alignItems: 'center', paddingTop: 25 },
  cross: { color: C.gold, fontSize: 25 },
  footerText: {
    color: C.muted,
    fontSize: 8,
    letterSpacing: 1.5,
    marginTop: 7,
  },
});
