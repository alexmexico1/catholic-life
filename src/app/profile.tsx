import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Switch, TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { Link, router } from 'expo-router';
import {
  apiRequest, saveToken, getToken, clearToken,
} from '../lib/catholic-api';

const C = {
  burgundy: '#641D32',
  cream: '#FAF7F2',
  gold: '#C49A58',
  dark: '#28151D',
  muted: '#82757A',
  white: '#FFFFFF',
  border: '#E9DFDA',
};

type User = {
  id: number;
  phone: string;
  full_name: string | null;
  email: string | null;
  country: string | null;
};

type Preferences = {
  daily_reminder: boolean;
  morning_prayer: boolean;
  evening_prayer: boolean;
  community_updates: boolean;
  language: string;
};

const defaultPreferences: Preferences = {
  daily_reminder: true,
  morning_prayer: true,
  evening_prayer: true,
  community_updates: false,
  language: 'en',
};

export default function ProfileScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [phone, setPhone] = useState('+234');
  const [code, setCode] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [preferences, setPreferences] =
    useState<Preferences>(defaultPreferences);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [codeSent, setCodeSent] = useState(false);
  const [loadError, setLoadError] = useState('');

  const loadPreferences = async () => {
    const result = await apiRequest<{ preferences: Preferences }>(
      '/api/me/preferences'
    );
    setPreferences(result.preferences);
  };

  const loadAccount = async () => {
    const result = await apiRequest<{ user: User }>('/api/me');
    setUser(result.user);
    setName(result.user.full_name || '');
    setEmail(result.user.email || '');
    setCountry(result.user.country || 'Nigeria');
    await loadPreferences();
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const token = await getToken();
        if (!token) {
          router.replace('/login');
          return;
        }
        await loadAccount();
      } catch (error: any) {
        if (error?.status === 401) {
          await clearToken();
          if (active) router.replace('/login');
        } else if (active) {
          setLoadError('Your account service could not be reached. Check your connection and try again. Your saved sign-in has been kept.');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const requestCode = async () => {
    const cleanPhone = phone.trim();

    if (!/^\+[1-9]\d{7,14}$/.test(cleanPhone)) {
      Alert.alert(
        'Check your phone number',
        'Enter the full international number, including country code. Example: +2348012345678.'
      );
      return;
    }

    setBusy(true);
    try {
      const result = await apiRequest<{ message: string }>(
        '/api/auth/request-otp',
        {
          method: 'POST',
          body: JSON.stringify({ phone: cleanPhone }),
        },
        false
      );

      setCodeSent(true);
      Alert.alert(
        'Verification requested',
        result.message +
          '\n\nIf the backend is in development mode, the code will appear in the API server Terminal.'
      );
    } catch (error: any) {
      Alert.alert('Unable to send code', error.message);
    } finally {
      setBusy(false);
    }
  };

  const verifyCode = async () => {
    if (!/^\d{6}$/.test(code.trim())) {
      Alert.alert('Invalid code', 'Enter the six-digit verification code.');
      return;
    }

    setBusy(true);
    try {
      const result = await apiRequest<{
        token: string;
        user: User;
      }>(
        '/api/auth/verify-otp',
        {
          method: 'POST',
          body: JSON.stringify({
            phone: phone.trim(),
            code: code.trim(),
          }),
        },
        false
      );

      await saveToken(result.token);
      setUser(result.user);
      setName(result.user.full_name || '');
      setEmail(result.user.email || '');
      setCountry(result.user.country || 'Nigeria');
      setCode('');
      setCodeSent(false);
      await loadPreferences();

      Alert.alert('Welcome to Catholic Life', 'Your phone number is verified and your account is ready.');
    } catch (error: any) {
      Alert.alert('Verification failed', error.message);
    } finally {
      setBusy(false);
    }
  };

  const saveProfile = async () => {
    if (!user) {
      Alert.alert('Sign in required', 'Verify your phone number before saving your profile.');
      return;
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Check your email', 'Enter a valid email address.');
      return;
    }

    setBusy(true);
    try {
      const result = await apiRequest<{ user: User }>('/api/me', {
        method: 'PATCH',
        body: JSON.stringify({
          full_name: name.trim(),
          email: email.trim(),
          country: country.trim(),
        }),
      });

      setUser(result.user);
      Alert.alert('Profile saved', 'Your information has been securely saved to your Catholic Life account.');
    } catch (error: any) {
      Alert.alert('Could not save profile', error.message);
    } finally {
      setBusy(false);
    }
  };

  const updatePreference = async (
    key: keyof Preferences,
    value: boolean | string
  ) => {
    const previous = preferences;
    const updated = { ...preferences, [key]: value };
    setPreferences(updated);

    if (!user) {
      Alert.alert('Sign in required', 'Sign in to save your preferences to your account.');
      setPreferences(previous);
      return;
    }

    try {
      const result = await apiRequest<{ preferences: Preferences }>(
        '/api/me/preferences',
        {
          method: 'PATCH',
          body: JSON.stringify({ [key]: value }),
        }
      );
      setPreferences(result.preferences);
    } catch (error: any) {
      setPreferences(previous);
      Alert.alert('Preference not saved', error.message);
    }
  };

  const signOut = async () => {
    await clearToken();
    setUser(null);
    setName('');
    setEmail('');
    setCountry('Nigeria');
    setPreferences(defaultPreferences);
    setCodeSent(false);
    setCode('');
    router.replace('/login');
  };

  const sections = [
    { icon: '✝', title: 'My prayers', subtitle: 'Your saved prayers and intentions', href: '/intentions' },
    { icon: '📖', title: 'Bible and readings', subtitle: 'Continue reading Scripture', href: '/bible' },
    { icon: '🗓', title: 'Liturgical calendar', subtitle: 'Saints, feasts and celebrations', href: '/calendar' },
    { icon: '🎧', title: 'Mass and worship', subtitle: 'Catholic broadcasts and radio', href: '/mass' },
    { icon: '📚', title: 'Catholic teachings', subtitle: 'Learn more about the faith', href: '/teachings' },
    { icon: '🌹', title: 'Novenas and devotions', subtitle: 'Continue your devotional journey', href: '/novenas' },
  ];

  const preferenceRows = [
    {
      key: 'daily_reminder' as const,
      title: 'Daily faith reminder',
      description: 'Receive a daily reminder to pray and reflect',
    },
    {
      key: 'morning_prayer' as const,
      title: 'Morning prayer',
      description: 'A reminder to begin your day with God',
    },
    {
      key: 'evening_prayer' as const,
      title: 'Evening prayer',
      description: 'A reminder for evening reflection',
    },
    {
      key: 'community_updates' as const,
      title: 'Community updates',
      description: 'Parish events and community announcements',
    },
  ];

  if (loading) {
    return (
      <View style={s.loading}>
        <ActivityIndicator color={C.burgundy} size="large" />
        <Text style={s.loadingText}>Loading your Catholic Life account…</Text>
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={s.loading}>
        <Text style={s.heading}>Account temporarily unavailable</Text>
        <Text style={[s.loadingText, { textAlign: 'center', maxWidth: 320, lineHeight: 20 }]}>{loadError}</Text>
        <TouchableOpacity style={[s.primaryButton, { marginTop: 20, minWidth: 190 }]} onPress={() => { setLoadError(''); setLoading(true); loadAccount().catch((error: any) => { if (error?.status === 401) { clearToken().then(() => router.replace('/login')); } else { setLoadError('Your account service could not be reached. Check your connection and try again. Your saved sign-in has been kept.'); } }).finally(() => setLoading(false)); }}>
          <Text style={s.primaryButtonText}>TRY AGAIN</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.container}>
      <View style={s.header}>
        <Text style={s.eyebrow}>YOUR CATHOLIC LIFE</Text>
        <Text style={s.heading}>My Profile</Text>
        <Text style={s.subtitle}>Manage your account and faith experience.</Text>
      </View>

      <View style={s.profileCard}>
        <View style={s.avatar}><Text style={s.avatarText}>✝</Text></View>
        <Text style={s.profileTitle}>
          {user ? `Welcome${name ? `, ${name}` : ''}` : 'Welcome to Catholic Life'}
        </Text>
        <Text style={s.profileText}>
          {user ? user.phone : 'Create your account with your mobile phone number.'}
        </Text>
        <View style={s.statusTag}>
          <Text style={s.statusText}>
            {user ? 'VERIFIED ACCOUNT' : 'ACCOUNT REGISTRATION'}
          </Text>
        </View>
      </View>

      {!user && (
        <View style={s.card}>
          <Text style={s.sectionTitle}>PHONE NUMBER VERIFICATION</Text>
          <Text style={s.fieldLabel}>Mobile number with country code</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="+2348012345678"
            placeholderTextColor="#A99DA0"
            keyboardType="phone-pad"
            autoCapitalize="none"
            style={s.input}
          />

          {!codeSent ? (
            <TouchableOpacity
              style={[s.primaryButton, busy && s.disabled]}
              disabled={busy}
              onPress={requestCode}
            >
              {busy ? <ActivityIndicator color="#FFFFFF" /> :
                <Text style={s.primaryButtonText}>SEND VERIFICATION CODE</Text>}
            </TouchableOpacity>
          ) : (
            <>
              <Text style={s.fieldLabel}>Six-digit verification code</Text>
              <TextInput
                value={code}
                onChangeText={setCode}
                placeholder="Enter verification code"
                placeholderTextColor="#A99DA0"
                keyboardType="number-pad"
                maxLength={6}
                style={s.input}
              />
              <TouchableOpacity
                style={[s.primaryButton, busy && s.disabled]}
                disabled={busy}
                onPress={verifyCode}
              >
                {busy ? <ActivityIndicator color="#FFFFFF" /> :
                  <Text style={s.primaryButtonText}>VERIFY PHONE NUMBER</Text>}
              </TouchableOpacity>
              <TouchableOpacity onPress={requestCode} disabled={busy} style={s.secondaryButton}>
                <Text style={s.secondaryButtonText}>Request another code</Text>
              </TouchableOpacity>
            </>
          )}
          <Text style={s.helper}>
            Your phone number is verified before an account is created. Verification codes expire after five minutes. Development codes are printed in the API server Terminal until an SMS provider is configured.
          </Text>
        </View>
      )}

      {user && (
        <View style={s.card}>
          <Text style={s.sectionTitle}>ACCOUNT SECURITY</Text>
          <Text style={s.accountPhone}>Verified phone: {user.phone}</Text>
          <TouchableOpacity onPress={signOut} style={s.secondaryButton}>
            <Text style={s.secondaryButtonText}>SIGN OUT OF THIS DEVICE</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={s.card}>
        <Text style={s.sectionTitle}>PERSONAL INFORMATION</Text>
        <Text style={s.fieldLabel}>Full name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Enter your full name"
          placeholderTextColor="#A99DA0"
          style={s.input}
        />
        <Text style={s.fieldLabel}>Email address</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email address"
          placeholderTextColor="#A99DA0"
          keyboardType="email-address"
          autoCapitalize="none"
          style={s.input}
        />
        <Text style={s.fieldLabel}>Country</Text>
        <TextInput
          value={country}
          onChangeText={setCountry}
          placeholder="Your country"
          style={s.input}
        />
        <Text style={s.helper}>
          {user
            ? 'Your profile information is saved to your Catholic Life account.'
            : 'Sign in with your verified phone number to save your personal information securely.'}
        </Text>
        <TouchableOpacity
          style={[s.primaryButton, (!user || busy) && s.disabled]}
          onPress={saveProfile}
          disabled={!user || busy}
        >
          <Text style={s.primaryButtonText}>SAVE PROFILE</Text>
        </TouchableOpacity>
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>COMMUNITY AND MEMBERSHIP</Text>
        <Link href="/community">
          <TouchableOpacity style={s.supportRow}>
            <Text style={s.supportText}>Explore Catholic Community</Text>
            <Text style={s.arrow}>›</Text>
          </TouchableOpacity>
        </Link>
        <Link href="/support">
          <TouchableOpacity style={s.supportRow}>
            <Text style={s.supportText}>Support Catholic Life</Text>
            <Text style={s.arrow}>›</Text>
          </TouchableOpacity>
        </Link>
        <Text style={s.helper}>Catholic Life is free to use. Donations and organisational support are entirely voluntary.</Text>
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>MY CATHOLIC LIFE</Text>
        {sections.map((item, index) => (
          <Link key={item.title} href={item.href as any}>
            <TouchableOpacity style={[
              s.linkRow,
              index === sections.length - 1 && { borderBottomWidth: 0 },
            ]}>
              <Text style={s.linkIcon}>{item.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.linkTitle}>{item.title}</Text>
                <Text style={s.linkSubtitle}>{item.subtitle}</Text>
              </View>
              <Text style={s.arrow}>›</Text>
            </TouchableOpacity>
          </Link>
        ))}
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>NOTIFICATION PREFERENCES</Text>
        {preferenceRows.map(item => (
          <View key={item.key} style={s.switchRow}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={s.linkTitle}>{item.title}</Text>
              <Text style={s.linkSubtitle}>{item.description}</Text>
            </View>
            <Switch
              value={preferences[item.key]}
              onValueChange={value => updatePreference(item.key, value)}
              trackColor={{ false: '#D8CECA', true: '#B98B91' }}
              thumbColor={preferences[item.key] ? C.burgundy : '#FFFFFF'}
            />
          </View>
        ))}
        <Text style={s.helper}>
          Your choices are saved to your account when signed in. Actual scheduled notifications still require device notification permissions and notification scheduling integration.
        </Text>
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>APP PREFERENCES</Text>
        <Text style={s.fieldLabel}>Language</Text>
        <View style={s.choiceRow}>
          {[
            { label: 'English', value: 'en' },
            { label: 'French', value: 'fr' },
            { label: 'Spanish', value: 'es' },
          ].map(item => (
            <TouchableOpacity
              key={item.value}
              onPress={() => updatePreference('language', item.value)}
              style={[
                s.choice,
                preferences.language === item.value && s.choiceActive,
              ]}
            >
              <Text style={[
                s.choiceText,
                preferences.language === item.value && s.choiceTextActive,
              ]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={s.fieldLabel}>Country or regional calendar</Text>
        <Text style={s.helper}>
          Your country will eventually determine the applicable national and diocesan liturgical calendar. The current calendar integration is not yet fully localised.
        </Text>
        <Text style={s.countryValue}>{country || 'Not selected'}</Text>
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>PRIVACY AND SUPPORT</Text>
        <Link href="/settings">
          <TouchableOpacity style={s.supportRow}>
            <Text style={s.supportText}>Privacy, security and app settings</Text>
            <Text style={s.arrow}>›</Text>
          </TouchableOpacity>
        </Link>
        <Link href="/news">
          <TouchableOpacity style={s.supportRow}>
            <Text style={s.supportText}>Catholic news and updates</Text>
            <Text style={s.arrow}>›</Text>
          </TouchableOpacity>
        </Link>
        <Text style={s.helper}>
          Your account is protected by phone verification and a signed session token. Account deletion and full privacy controls still need to be implemented.
        </Text>
      </View>

      <View style={s.footer}>
        <Text style={s.footerCross}>✝</Text>
        <Text style={s.footerTitle}>CATHOLIC LIFE</Text>
        <Text style={s.footerText}>Faith. Prayer. Community.</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.cream },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.cream },
  loadingText: { color: C.muted, fontSize: 12, marginTop: 12 },
  container: { paddingHorizontal: 22, paddingTop: 30, paddingBottom: 155, width: '100%', maxWidth: 920, alignSelf: 'center' },
  header: { marginBottom: 22 },
  eyebrow: { color: C.gold, fontSize: 9, fontWeight: '900', letterSpacing: 2 },
  heading: { color: C.burgundy, fontSize: 34, fontWeight: '900', marginTop: 9, letterSpacing: -0.8 },
  subtitle: { color: C.muted, fontSize: 11, marginTop: 7 },
  profileCard: { backgroundColor: C.burgundy, borderRadius: 23, padding: 28, alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: '#7B3A4E' },
  avatar: { width: 67, height: 67, borderRadius: 34, backgroundColor: '#82495B', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.gold },
  avatarText: { color: C.gold, fontSize: 31 },
  profileTitle: { color: C.white, fontSize: 16, fontWeight: '900', marginTop: 13, textAlign: 'center' },
  profileText: { color: '#F0DFDF', fontSize: 10, marginTop: 6, textAlign: 'center' },
  statusTag: { borderWidth: 1, borderColor: '#B98B91', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 6, marginTop: 14 },
  statusText: { color: '#E8C998', fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  card: { backgroundColor: C.white, borderRadius: 19, borderWidth: 1, borderColor: C.border, padding: 21, marginBottom: 17, shadowColor: '#28151D', shadowOpacity: 0.03, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  sectionTitle: { color: C.gold, fontSize: 9, fontWeight: '900', letterSpacing: 1.5, marginBottom: 15 },
  fieldLabel: { color: C.dark, fontSize: 10, fontWeight: '800', marginTop: 10, marginBottom: 7 },
  input: { borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 14, color: C.dark, fontSize: 11, backgroundColor: '#FFFEFC' },
  helper: { color: C.muted, fontSize: 9, lineHeight: 16, marginTop: 10 },
  primaryButton: { backgroundColor: C.burgundy, padding: 13, borderRadius: 12, alignItems: 'center', marginTop: 15, minHeight: 42, justifyContent: 'center' },
  primaryButtonText: { color: C.white, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  disabled: { opacity: 0.5 },
  secondaryButton: { borderWidth: 1, borderColor: C.border, padding: 12, borderRadius: 9, alignItems: 'center', marginTop: 12 },
  secondaryButtonText: { color: C.burgundy, fontSize: 9, fontWeight: '900', letterSpacing: 0.7 },
  accountPhone: { color: C.dark, fontSize: 11, fontWeight: '800' },
  linkRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border },
  linkIcon: { width: 38, fontSize: 19 },
  linkTitle: { color: C.dark, fontSize: 11, fontWeight: '900' },
  linkSubtitle: { color: C.muted, fontSize: 9, marginTop: 4 },
  arrow: { color: C.gold, fontSize: 24, paddingHorizontal: 5 },
  switchRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border },
  choiceRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  choice: { borderWidth: 1, borderColor: C.border, borderRadius: 8, paddingVertical: 9, paddingHorizontal: 13 },
  choiceActive: { backgroundColor: C.burgundy, borderColor: C.burgundy },
  choiceText: { color: C.muted, fontSize: 9, fontWeight: '800' },
  choiceTextActive: { color: C.white },
  countryValue: { color: C.burgundy, fontSize: 11, fontWeight: '900', marginTop: 8 },
  supportRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border },
  supportText: { color: C.dark, fontSize: 10, fontWeight: '800' },
  footer: { alignItems: 'center', paddingTop: 22 },
  footerCross: { color: C.gold, fontSize: 25 },
  footerTitle: { color: C.burgundy, fontSize: 10, fontWeight: '900', letterSpacing: 2, marginTop: 7 },
  footerText: { color: C.muted, fontSize: 8, marginTop: 5, letterSpacing: 1 },
});
