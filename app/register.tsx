// Powered by OnSpace.AI
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAlert } from '@/template';
import { useAuth } from '../hooks/useAuth';
import { Button, Input } from '../components';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '../constants/theme';

export default function RegisterScreen() {
  const { register } = useAuth();
  const { showAlert } = useAlert();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!email.trim() || !email.includes('@')) e.email = 'Enter a valid email';
    if (!password || password.length < 6) e.password = 'Minimum 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    const result = await register(name.trim(), email.trim(), password, referralCode.trim() || undefined);
    setLoading(false);
    if (result.success) {
      showAlert(
        'Welcome to TaskEarn!',
        referralCode.trim() ? 'Account created! You and your referrer each earned $0.50 bonus.' : 'Your account has been created. Start completing tasks to earn!',
        [{ text: 'Get Started', onPress: () => router.replace('/(tabs)') }]
      );
    } else {
      showAlert('Registration Failed', result.error || 'Could not create account');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.flex}
    >
      <StatusBar style="dark" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.container, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join thousands earning with TaskEarn</Text>
        </View>

        <View style={styles.bonusCard}>
          <Text style={styles.bonusText}>Have a referral code? Enter it below and both you and your referrer earn $0.50!</Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Full Name"
            placeholder="Your full name"
            value={name}
            onChangeText={t => { setName(t); setErrors(e => ({ ...e, name: undefined })); }}
            leftIcon="person"
            error={errors.name}
            autoCapitalize="words"
          />
          <Input
            label="Email Address"
            placeholder="you@email.com"
            value={email}
            onChangeText={t => { setEmail(t); setErrors(e => ({ ...e, email: undefined })); }}
            keyboardType="email-address"
            autoCapitalize="none"
            leftIcon="email"
            error={errors.email}
          />
          <Input
            label="Password"
            placeholder="At least 6 characters"
            value={password}
            onChangeText={t => { setPassword(t); setErrors(e => ({ ...e, password: undefined })); }}
            secureTextEntry
            leftIcon="lock"
            error={errors.password}
          />
          <Input
            label="Referral Code (Optional)"
            placeholder="e.g. ALEX2024"
            value={referralCode}
            onChangeText={setReferralCode}
            leftIcon="card-giftcard"
            autoCapitalize="characters"
          />
          <Button label="Create Account" onPress={handleRegister} loading={loading} fullWidth />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.link}>Sign In</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  container: { paddingHorizontal: Spacing.lg, gap: Spacing.xl },
  header: { gap: 6 },
  title: { fontSize: FontSize.xxxl, fontWeight: FontWeight.extrabold, color: Colors.textPrimary },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary },
  bonusCard: {
    backgroundColor: Colors.primaryLight, borderRadius: BorderRadius.md,
    padding: Spacing.md, borderWidth: 1, borderColor: Colors.primary + '40',
  },
  bonusText: { fontSize: FontSize.sm, color: Colors.primaryDark, lineHeight: 20 },
  form: { gap: Spacing.md },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  footerText: { color: Colors.textSecondary, fontSize: FontSize.md },
  link: { color: Colors.primary, fontWeight: FontWeight.semibold, fontSize: FontSize.md },
});
