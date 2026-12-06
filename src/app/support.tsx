import React, { useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const C = { burgundy: '#641D32', cream: '#FAF7F2', gold: '#C49A58', dark: '#28151D', muted: '#82757A', white: '#FFFFFF', border: '#E9DFDA', soft: '#F5EEE9' };
const API_BASE = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');
const amounts = ['1000', '2500', '5000', '10000'];

export default function SupportScreen() {
  const [amount, setAmount] = useState('2500');
  const [currency, setCurrency] = useState<'NGN' | 'USD'>('NGN');
  const [frequency, setFrequency] = useState<'once' | 'monthly'>('once');
  const [provider, setProvider] = useState<'paystack' | 'flutterwave' | 'monnify'>('flutterwave');
  const [purpose, setPurpose] = useState<'operations' | 'programmes' | 'charitable_assistance'>('operations');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [reference, setReference] = useState('');
  const [cancelEmail, setCancelEmail] = useState('');
  const [busy, setBusy] = useState(false);

  const startContribution = async () => {
    const value = Number(amount);
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Email required', 'Enter a valid email address for your receipt and subscription notices.');
      return;
    }
    if (!Number.isFinite(value) || value <= 0) {
      Alert.alert('Invalid amount', 'Enter a contribution amount greater than zero.');
      return;
    }
    if (provider === 'monnify' && frequency === 'monthly') {
      Alert.alert('Monthly giving unavailable', 'Monnify currently supports one-time contributions in this app. Choose Paystack or Flutterwave for monthly card contributions.');
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(`${API_BASE}/api/payments/initialize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), name: name.trim(), amount: value, currency, frequency, provider, purpose })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not start checkout.');
      setReference(data.reference);
      await Linking.openURL(data.checkout_url);
      Alert.alert('Checkout opened', 'Complete your contribution on the secure payment provider page. Keep your reference for your records.');
    } catch (error: any) {
      Alert.alert('Contribution unavailable', error?.message || 'Please try again later.');
    } finally {
      setBusy(false);
    }
  };

  const checkPaymentStatus = async () => {
    if (!reference.trim()) {
      Alert.alert('Reference required', 'Enter or keep the reference returned when checkout started.');
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(`${API_BASE}/api/payments/verify/${encodeURIComponent(reference.trim())}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not check this contribution.');
      Alert.alert('Contribution status', `Status: ${data.status || 'pending'}\nReference: ${data.reference || reference}`);
    } catch (error: any) {
      Alert.alert('Status unavailable', error?.message || 'Please try again later.');
    } finally {
      setBusy(false);
    }
  };

  const cancelMonthly = async () => {
    if (!reference.trim() || !cancelEmail.trim()) {
      Alert.alert('Details required', 'Enter the contribution reference and the email used for the monthly contribution.');
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(`${API_BASE}/api/payments/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference: reference.trim(), email: cancelEmail.trim() })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Cancellation could not be completed.');
      Alert.alert('Cancellation request', data.message || 'Your monthly contribution cancellation request was sent.');
    } catch (error: any) {
      Alert.alert('Could not cancel', error?.message || 'Please contact support.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.container}>
      <Text style={s.eyebrow}>CATHOLIC LIFE</Text>
      <Text style={s.heading}>Support Catholic Life</Text>
      <Text style={s.subtitle}>Help us maintain Catholic Life, run faith programmes and assist people in need. Contributions are voluntary. Core app features remain free.</Text>

      <View style={s.hero}>
        <Text style={s.cross}>✝</Text>
        <Text style={s.heroTitle}>A community supported by generosity</Text>
        <Text style={s.heroText}>Choose whether your contribution supports platform operations, Catholic programmes or charitable assistance. Monthly giving is optional and can be cancelled.</Text>
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>MAKE A VOLUNTARY CONTRIBUTION</Text>
        <Text style={s.body}>Choose your currency, amount and payment method. Your payment details are entered only on the provider's secure checkout page.</Text>
        <Text style={s.fieldLabel}>Currency</Text>
        <View style={s.frequencyRow}>
          {(['NGN', 'USD'] as const).map(value => <TouchableOpacity key={value} onPress={() => { setCurrency(value); setAmount(value === 'NGN' ? '2500' : '10'); }} style={[s.frequencyChip, currency === value && s.frequencyChipActive]}><Text style={[s.frequencyText, currency === value && s.frequencyTextActive]}>{value}</Text></TouchableOpacity>)}
        </View>
        <View style={s.amounts}>
          {(currency === 'NGN' ? amounts : ['5', '10', '25', '50']).map(value => (
            <TouchableOpacity key={value} onPress={() => setAmount(value)} style={[s.amountChip, amount === value && s.amountChipActive]}>
              <Text style={[s.amountText, amount === value && s.amountTextActive]}>{currency === 'NGN' ? '₦' : '$'}{Number(value).toLocaleString(currency === 'NGN' ? 'en-NG' : 'en-US')}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={s.fieldLabel}>Other amount ({currency})</Text>
        <TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="Enter amount" placeholderTextColor="#A99DA0" style={s.input} />
        <Text style={s.fieldLabel}>Your name (optional)</Text>
        <TextInput value={name} onChangeText={setName} placeholder="Full name" placeholderTextColor="#A99DA0" style={s.input} />
        <Text style={s.fieldLabel}>Email address</Text>
        <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" placeholderTextColor="#A99DA0" style={s.input} />
        <Text style={s.fieldLabel}>What would you like to support?</Text>
        <View style={s.choiceList}>
          {([
            ['operations', 'Catholic Life operations'],
            ['programmes', 'Catholic programmes'],
            ['charitable_assistance', 'Charitable assistance']
          ] as const).map(([value, label]) => <TouchableOpacity key={value} onPress={() => setPurpose(value)} style={[s.choice, purpose === value && s.choiceActive]}><Text style={[s.choiceText, purpose === value && s.choiceTextActive]}>{label}</Text></TouchableOpacity>)}
        </View>
        <Text style={s.fieldLabel}>Contribution frequency</Text>
        <View style={s.frequencyRow}>
          {(['once', 'monthly'] as const).map(value => <TouchableOpacity key={value} onPress={() => { setFrequency(value); if (value === 'monthly' && provider === 'monnify') setProvider('flutterwave'); }} style={[s.frequencyChip, frequency === value && s.frequencyChipActive]}><Text style={[s.frequencyText, frequency === value && s.frequencyTextActive]}>{value === 'once' ? 'One-time' : 'Monthly'}</Text></TouchableOpacity>)}
        </View>
        <Text style={s.fieldLabel}>Payment provider</Text>
        <View style={s.frequencyRow}>
          {(['flutterwave', 'paystack', 'monnify'] as const).map(value => <TouchableOpacity key={value} onPress={() => setProvider(value)} style={[s.frequencyChip, provider === value && s.frequencyChipActive]}><Text style={[s.frequencyText, provider === value && s.frequencyTextActive]}>{value === 'paystack' ? 'Paystack' : value === 'flutterwave' ? 'Flutterwave' : 'Monnify'}</Text></TouchableOpacity>)}
        </View>
        <Text style={s.smallNote}>
          Flutterwave checkout can offer cards, OPay, bank transfer, USSD, NQR, eNaira and bank-account payment for eligible NGN accounts. Paystack displays the channels enabled on your merchant dashboard. Monnify checkout can offer cards, bank transfer, USSD and Pay with Moniepoint where enabled. The options shown at checkout depend on your provider account and approvals.
        </Text>
        <TouchableOpacity onPress={startContribution} disabled={busy} style={[s.primaryButton, busy && s.disabled]}>
          <Text style={s.primaryButtonText}>{busy ? 'PLEASE WAIT...' : 'CONTINUE TO SECURE CHECKOUT'}</Text>
        </TouchableOpacity>
        {reference ? <Text selectable style={s.smallNote}>Your contribution reference: {reference}</Text> : null}
        <TouchableOpacity onPress={checkPaymentStatus} disabled={busy} style={s.statusButton}><Text style={s.statusButtonText}>CHECK PAYMENT STATUS</Text></TouchableOpacity>
        <Text style={s.smallNote}>Monthly contributions renew automatically after your first successful payment. Monthly giving is available only through Paystack or Flutterwave card checkout. Do not proceed until Catholic Life's payment account and fundraising activity are approved.</Text>
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>MANAGE MONTHLY CONTRIBUTIONS</Text>
        <Text style={s.cardTitle}>Cancel a monthly contribution</Text>
        <Text style={s.body}>Enter the reference from your checkout and the same email address used to make the contribution. Cancellation is sent to the payment provider.</Text>
        <Text style={s.fieldLabel}>Contribution reference</Text>
        <TextInput value={reference} onChangeText={setReference} autoCapitalize="none" placeholder="CLPS-..., CLFW-... or CLMN-..." placeholderTextColor="#A99DA0" style={s.input} />
        <Text style={s.fieldLabel}>Donor email</Text>
        <TextInput value={cancelEmail} onChangeText={setCancelEmail} autoCapitalize="none" keyboardType="email-address" placeholder="Email used for the contribution" placeholderTextColor="#A99DA0" style={s.input} />
        <TouchableOpacity onPress={cancelMonthly} disabled={busy} style={[s.secondaryButton, busy && s.disabled]}><Text style={s.secondaryButtonText}>CANCEL MONTHLY CONTRIBUTION</Text></TouchableOpacity>
      </View>

      <View style={s.card}>
        <Text style={s.sectionTitle}>TRANSPARENCY AND ACCOUNTABILITY</Text>
        <Text style={s.body}>Contributions are intended for Catholic Life platform operations, Catholic programmes and charitable assistance. Catholic Life must publish its official receiving and contact information before live fundraising begins. Do not treat contributions as tax-deductible unless that status has been formally confirmed.</Text>
      </View>
      <Text style={s.footer}>Thank you for supporting faith, prayer and community.</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.cream },
  container: { paddingHorizontal: 20, paddingTop: 28, paddingBottom: 150, width: '100%', maxWidth: 850, alignSelf: 'center' },
  eyebrow: { color: C.gold, fontSize: 9, fontWeight: '900', letterSpacing: 2 },
  heading: { color: C.burgundy, fontSize: 29, fontWeight: '900', marginTop: 8 },
  subtitle: { color: C.muted, fontSize: 11, lineHeight: 18, marginTop: 8, marginBottom: 18 },
  hero: { backgroundColor: C.burgundy, borderRadius: 18, padding: 21, marginBottom: 16 },
  cross: { color: C.gold, fontSize: 25 },
  heroTitle: { color: C.white, fontSize: 17, fontWeight: '900', marginTop: 8 },
  heroText: { color: '#F0DFDF', fontSize: 10, lineHeight: 17, marginTop: 7 },
  card: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 19, marginBottom: 15 },
  sectionTitle: { color: C.gold, fontSize: 9, fontWeight: '900', letterSpacing: 1.2, marginBottom: 10 },
  cardTitle: { color: C.dark, fontSize: 13, fontWeight: '900', marginBottom: 7 },
  body: { color: C.muted, fontSize: 10, lineHeight: 17, marginTop: 5 },
  amounts: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 15 },
  amountChip: { borderWidth: 1, borderColor: C.border, borderRadius: 10, paddingHorizontal: 13, paddingVertical: 10 },
  amountChipActive: { backgroundColor: C.burgundy, borderColor: C.burgundy },
  amountText: { color: C.dark, fontSize: 10, fontWeight: '800' },
  amountTextActive: { color: C.white },
  fieldLabel: { color: C.dark, fontSize: 10, fontWeight: '800', marginTop: 15, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: C.border, borderRadius: 10, backgroundColor: C.white, color: C.dark, paddingHorizontal: 12, paddingVertical: 12, fontSize: 12 },
  frequencyRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  frequencyChip: { borderWidth: 1, borderColor: C.border, borderRadius: 10, paddingHorizontal: 15, paddingVertical: 10 },
  frequencyChipActive: { backgroundColor: C.soft, borderColor: C.burgundy },
  frequencyText: { color: C.muted, fontSize: 10, fontWeight: '800' },
  frequencyTextActive: { color: C.burgundy },
  primaryButton: { backgroundColor: C.burgundy, borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 17 },
  primaryButtonText: { color: C.white, fontSize: 9, fontWeight: '900', letterSpacing: 0.7 },
  smallNote: { color: C.muted, fontSize: 9, lineHeight: 15, marginTop: 9 },
  choiceList: { gap: 7, marginTop: 5 },
  choice: { borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 11 },
  choiceActive: { backgroundColor: C.soft, borderColor: C.burgundy },
  choiceText: { color: C.muted, fontSize: 10, fontWeight: '700' },
  choiceTextActive: { color: C.burgundy },
  statusButton: { alignSelf: 'flex-start', paddingVertical: 9, paddingHorizontal: 2, marginTop: 5 },
  statusButtonText: { color: C.burgundy, fontSize: 9, fontWeight: '900' },
  secondaryButton: { borderWidth: 1, borderColor: C.burgundy, borderRadius: 10, padding: 13, alignItems: 'center', marginTop: 14 },
  secondaryButtonText: { color: C.burgundy, fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  disabled: { opacity: 0.55 },
  infoTag: { alignSelf: 'flex-start', backgroundColor: C.soft, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7, marginTop: 13 },
  infoTagText: { color: C.burgundy, fontSize: 8, fontWeight: '900', letterSpacing: 0.5 },
  transparency: { backgroundColor: '#F1E9E3', borderRadius: 14, padding: 17, marginTop: 1 },
  footer: { color: C.muted, textAlign: 'center', fontSize: 9, lineHeight: 16, marginTop: 20, marginBottom: 10 },
});
