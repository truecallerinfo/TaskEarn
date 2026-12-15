// Powered by OnSpace.AI
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, KeyboardAvoidingView, Platform,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAlert } from '@/template';
import { useAuth } from '../hooks/useAuth';
import { useWallet } from '../hooks/useWallet';
import { useNotifications } from '../hooks/useNotifications';
import { Button, Input } from '../components';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius, Shadow } from '../constants/theme';
import { WITHDRAWAL_METHODS, APP_CONFIG } from '../constants/config';

export default function WithdrawScreen() {
  const { user, updateUser } = useAuth();
  const { requestWithdrawal } = useWallet();
  const { addNotification } = useNotifications();
  const { showAlert } = useAlert();

  const [selectedMethod, setSelectedMethod] = useState('');
  const [account, setAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  if (!user) return null;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!selectedMethod) e.method = 'Please select a withdrawal method';
    if (!account.trim()) e.account = 'Please enter your account details';
    const amt = parseFloat(amount);
    if (!amount || isNaN(amt)) e.amount = 'Enter a valid amount';
    else if (amt < APP_CONFIG.minWithdrawal) e.amount = `Minimum withdrawal is $${APP_CONFIG.minWithdrawal}`;
    else if (amt > user.balance) e.amount = `Insufficient balance (available: $${user.balance.toFixed(2)})`;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleWithdraw = async () => {
    if (!validate()) return;
    setLoading(true);
    const amt = parseFloat(amount);
    const result = await requestWithdrawal(user.id, user.name, amt, selectedMethod, account.trim());
    if (!result.success) {
      setLoading(false);
      showAlert('Withdrawal Failed', result.error || 'Could not process withdrawal');
      return;
    }
    await updateUser({ balance: user.balance - amt });
    await addNotification({
      userId: user.id,
      title: 'Withdrawal Requested',
      message: `Your $${amt.toFixed(2)} withdrawal via ${selectedMethod} is being processed. Allow 1–3 business days.`,
      type: 'info',
    });
    setLoading(false);
    showAlert('Withdrawal Submitted!', `$${amt.toFixed(2)} via ${selectedMethod} is being processed. You will be notified once completed.`, [
      { text: 'OK' },
    ]);
    setAmount('');
    setAccount('');
    setSelectedMethod('');
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Balance */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceAmt}>${user.balance.toFixed(2)}</Text>
          <Text style={styles.pendingNote}>Pending: ${user.pendingBalance.toFixed(2)} (not withdrawable yet)</Text>
        </View>

        {/* Method Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Withdrawal Method</Text>
          {errors.method ? <Text style={styles.errorText}>{errors.method}</Text> : null}
          <View style={styles.methodGrid}>
            {WITHDRAWAL_METHODS.map(m => (
              <Pressable
                key={m.id}
                onPress={() => { setSelectedMethod(m.id); setErrors(e => ({ ...e, method: undefined })); }}
                style={[styles.methodCard, selectedMethod === m.id && { borderColor: Colors.primary, borderWidth: 2 }]}
              >
                <MaterialIcons name={m.icon as any} size={28} color={selectedMethod === m.id ? Colors.primary : m.color} />
                <Text style={[styles.methodLabel, selectedMethod === m.id && { color: Colors.primary }]}>{m.label}</Text>
                {selectedMethod === m.id ? <MaterialIcons name="check-circle" size={16} color={Colors.primary} /> : null}
              </Pressable>
            ))}
          </View>
        </View>

        {/* Account Input */}
        {selectedMethod ? (
          <View style={styles.section}>
            <Input
              label={selectedMethod === 'paypal' ? 'PayPal Email Address' : 'Mobile Number'}
              placeholder={selectedMethod === 'paypal' ? 'your@paypal.com' : '01XXXXXXXXX'}
              value={account}
              onChangeText={t => { setAccount(t); setErrors(e => ({ ...e, account: undefined })); }}
              keyboardType={selectedMethod === 'paypal' ? 'email-address' : 'phone-pad'}
              leftIcon={selectedMethod === 'paypal' ? 'email' : 'phone'}
              error={errors.account}
              autoCapitalize="none"
            />
          </View>
        ) : null}

        {/* Amount */}
        <View style={styles.section}>
          <Input
            label={`Amount (Min: $${APP_CONFIG.minWithdrawal})`}
            placeholder="0.00"
            value={amount}
            onChangeText={t => { setAmount(t); setErrors(e => ({ ...e, amount: undefined })); }}
            keyboardType="decimal-pad"
            leftIcon="attach-money"
            error={errors.amount}
          />
          <View style={styles.quickAmounts}>
            {[5, 10, 25, 50].map(q => (
              <Pressable
                key={q}
                onPress={() => { setAmount(String(Math.min(q, user.balance))); setErrors(e => ({ ...e, amount: undefined })); }}
                style={styles.quickAmt}
              >
                <Text style={styles.quickAmtText}>${q}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Info */}
        <View style={styles.infoCard}>
          <MaterialIcons name="info-outline" size={18} color={Colors.info} />
          <Text style={styles.infoText}>
            Withdrawals are reviewed within 1–3 business days. Minimum: $5.00. Your balance is deducted immediately upon request.
          </Text>
        </View>

        <Button label="Request Withdrawal" onPress={handleWithdraw} loading={loading} fullWidth size="lg" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  content: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: 40 },
  balanceCard: { backgroundColor: Colors.primary, borderRadius: BorderRadius.xl, padding: Spacing.xl, alignItems: 'center', gap: 6 },
  balanceLabel: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.8)', fontWeight: FontWeight.medium },
  balanceAmt: { fontSize: 40, fontWeight: FontWeight.extrabold, color: '#fff' },
  pendingNote: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.7)' },
  section: { gap: Spacing.sm },
  sectionTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  methodGrid: { flexDirection: 'row', gap: Spacing.md },
  methodCard: { flex: 1, backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, alignItems: 'center', gap: 6, ...Shadow.sm, borderWidth: 1, borderColor: Colors.border },
  methodLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  quickAmounts: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' },
  quickAmt: { backgroundColor: Colors.primaryLight, borderRadius: BorderRadius.md, paddingVertical: 8, paddingHorizontal: Spacing.md },
  quickAmtText: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.primaryDark },
  infoCard: { flexDirection: 'row', gap: Spacing.sm, backgroundColor: Colors.secondaryLight, borderRadius: BorderRadius.md, padding: Spacing.md, alignItems: 'flex-start' },
  infoText: { flex: 1, fontSize: FontSize.sm, color: Colors.secondaryDark, lineHeight: 20 },
  errorText: { fontSize: FontSize.xs, color: Colors.error },
});
