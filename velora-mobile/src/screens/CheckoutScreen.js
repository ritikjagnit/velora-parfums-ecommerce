import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CheckCircle2 } from 'lucide-react-native';
import { COLORS, formatINR } from '../theme/tokens';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderApi } from '../services/api';

export default function CheckoutScreen({ navigation }) {
  const { cart, refreshCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [form, setForm] = useState({
    recipientName: user?.fullName || '',
    phone: user?.phone || '',
    shippingLine1: '',
    city: '',
    state: '',
    pincode: '',
    paymentMethod: 'COD',
  });

  if (!isAuthenticated) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Sign In Required</Text>
        <Text style={styles.sub}>Please sign in on the Account tab to place your order.</Text>
        <TouchableOpacity onPress={() => navigation.navigate('AccountTab')} style={styles.btn}>
          <Text style={styles.btnText}>Go to Account</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (placedOrder) {
    return (
      <View style={styles.center}>
        <CheckCircle2 size={54} color="#15803d" />
        <Text style={[styles.title, { marginTop: 14 }]}>Order Confirmed</Text>
        <Text style={styles.sub}>Order #{placedOrder.orderNumber} · {formatINR(placedOrder.totalAmount)}</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('OrderTracking', { orderNumber: placedOrder.orderNumber })}
          style={styles.btn}
        >
          <Text style={styles.btnText}>Track Order</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Main')} style={{ marginTop: 14 }}>
          <Text style={{ color: COLORS.burgundy, fontWeight: '600', fontSize: 13 }}>Continue Shopping</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handlePlaceOrder = async () => {
    if (!form.recipientName || !form.phone || !form.shippingLine1 || !form.city || !form.state || !/^[0-9]{6}$/.test(form.pincode)) {
      Alert.alert('Check Details', 'Please fill all delivery fields with a valid 6-digit PIN code.');
      return;
    }
    setSubmitting(true);
    try {
      const key = `vlr-mob-${Date.now()}`;
      const res = await orderApi.create({ ...form, couponCode: cart.couponCode || null }, key);
      await refreshCart();
      setPlacedOrder(res.data);
    } catch (e) {
      Alert.alert('Order Failed', e.response?.data?.message || 'Could not place order. Ensure backend is reachable.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Delivery Address</Text>

      <TextInput placeholder="Recipient Name" value={form.recipientName} onChangeText={(v) => setForm({ ...form, recipientName: v })} style={styles.input} />
      <TextInput placeholder="Mobile Number" keyboardType="phone-pad" value={form.phone} onChangeText={(v) => setForm({ ...form, phone: v })} style={styles.input} />
      <TextInput placeholder="Address Line 1" value={form.shippingLine1} onChangeText={(v) => setForm({ ...form, shippingLine1: v })} style={styles.input} />

      <View style={styles.row}>
        <TextInput placeholder="City" value={form.city} onChangeText={(v) => setForm({ ...form, city: v })} style={[styles.input, { flex: 1 }]} />
        <TextInput placeholder="State" value={form.state} onChangeText={(v) => setForm({ ...form, state: v })} style={[styles.input, { flex: 1 }]} />
      </View>
      <TextInput placeholder="6-Digit PIN Code" keyboardType="numeric" maxLength={6} value={form.pincode} onChangeText={(v) => setForm({ ...form, pincode: v })} style={styles.input} />

      <Text style={[styles.heading, { marginTop: 12 }]}>Payment Method</Text>
      <View style={styles.row}>
        {['COD', 'RAZORPAY'].map((m) => (
          <TouchableOpacity
            key={m}
            onPress={() => setForm({ ...form, paymentMethod: m })}
            style={[styles.payChip, form.paymentMethod === m && styles.payActive]}
          >
            <Text style={[styles.payText, form.paymentMethod === m && styles.payTextActive]}>
              {m === 'COD' ? 'Cash on Delivery' : 'Razorpay'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity disabled={submitting} onPress={handlePlaceOrder} style={styles.submitBtn}>
        <Text style={styles.btnText}>
          {submitting ? 'Placing Order...' : `Confirm Order · ${formatINR(cart.totalAmount)}`}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.ivory },
  content: { padding: 18, gap: 10, paddingBottom: 40 },
  center: { flex: 1, backgroundColor: COLORS.ivory, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { fontSize: 26, fontWeight: '600', color: COLORS.charcoal },
  sub: { fontSize: 13, color: COLORS.charcoalMuted, textAlign: 'center', marginTop: 6 },
  heading: { fontSize: 20, fontWeight: '600', color: COLORS.charcoal, marginBottom: 4 },
  input: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  row: { flexDirection: 'row', gap: 10 },
  payChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  payActive: { backgroundColor: COLORS.burgundy, borderColor: COLORS.burgundy },
  payText: { fontSize: 13, fontWeight: '600', color: COLORS.charcoal },
  payTextActive: { color: COLORS.ivory },
  submitBtn: { marginTop: 18, backgroundColor: COLORS.burgundy, paddingVertical: 15, borderRadius: 28, alignItems: 'center' },
  btn: { marginTop: 18, backgroundColor: COLORS.burgundy, paddingHorizontal: 24, paddingVertical: 13, borderRadius: 26 },
  btnText: { color: COLORS.ivory, fontSize: 12, fontWeight: '700', letterSpacing: 1.3, textTransform: 'uppercase' },
});
