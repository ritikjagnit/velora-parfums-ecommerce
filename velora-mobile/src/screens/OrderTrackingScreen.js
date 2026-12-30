import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CheckCircle2, Package, Truck } from 'lucide-react-native';
import { COLORS, formatINR } from '../theme/tokens';
import { orderApi } from '../services/api';

const STEPS = ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'];

export default function OrderTrackingScreen({ route }) {
  const [orderNum, setOrderNum] = useState(route?.params?.orderNumber || '');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  const fetchOrder = async (num) => {
    if (!num?.trim()) return;
    setError('');
    try {
      const res = await orderApi.track(num.trim());
      setOrder(res.data);
    } catch {
      setOrder(null);
      setError('Order not found. Check your order number.');
    }
  };

  useEffect(() => {
    if (route?.params?.orderNumber) {
      fetchOrder(route.params.orderNumber);
    }
  }, [route?.params?.orderNumber]);

  const currentIdx = order ? Math.max(0, STEPS.indexOf(order.status)) : 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>LIVE DISPATCH</Text>
      <Text style={styles.heading}>Track Your Order</Text>

      <View style={styles.searchRow}>
        <TextInput
          value={orderNum}
          onChangeText={setOrderNum}
          placeholder="Order # (e.g. VLR-261230-XXXXXX)"
          style={styles.input}
        />
        <TouchableOpacity onPress={() => fetchOrder(orderNum)} style={styles.btn}>
          <Text style={styles.btnText}>Track</Text>
        </TouchableOpacity>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {order && (
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.metaLabel}>Order Number</Text>
              <Text style={styles.orderNum}>{order.orderNumber}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.metaLabel}>Total</Text>
              <Text style={styles.orderNum}>{formatINR(order.totalAmount)}</Text>
            </View>
          </View>

          <Text style={styles.dest}>Destination: {order.city}, {order.state}</Text>

          {order.status === 'CANCELLED' ? (
            <View style={styles.cancelBox}>
              <Text style={styles.cancelText}>This order has been cancelled.</Text>
            </View>
          ) : (
            <View style={styles.timeline}>
              {STEPS.map((st, idx) => {
                const done = idx <= currentIdx;
                return (
                  <View key={st} style={styles.stepRow}>
                    <View style={[styles.dot, done && styles.dotDone]}>
                      {idx === 4 ? (
                        <CheckCircle2 size={14} color={done ? COLORS.ivory : COLORS.charcoalMuted} />
                      ) : idx >= 2 ? (
                        <Truck size={14} color={done ? COLORS.ivory : COLORS.charcoalMuted} />
                      ) : (
                        <Package size={14} color={done ? COLORS.ivory : COLORS.charcoalMuted} />
                      )}
                    </View>
                    <Text style={[styles.stepLabel, done && styles.stepLabelDone]}>{st}</Text>
                  </View>
                );
              })}
            </View>
          )}

          {order.trackingNumber && (
            <View style={styles.courierBox}>
              <Text style={styles.metaLabel}>Courier ({order.courierName || 'Partner'})</Text>
              <Text style={styles.awb}>{order.trackingNumber}</Text>
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.ivory },
  content: { padding: 18, gap: 12 },
  eyebrow: { fontSize: 11, letterSpacing: 1.8, color: COLORS.burgundy, fontWeight: '700' },
  heading: { fontSize: 30, fontWeight: '500', color: COLORS.charcoal },
  searchRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  input: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  btn: { backgroundColor: COLORS.burgundy, borderRadius: 22, paddingHorizontal: 18, justifyContent: 'center' },
  btnText: { color: COLORS.ivory, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  error: { color: COLORS.burgundy, fontSize: 13 },
  card: { backgroundColor: COLORS.white, borderRadius: 20, padding: 18, borderWidth: 1, borderColor: COLORS.border, gap: 14, marginTop: 6 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between' },
  metaLabel: { fontSize: 11, color: COLORS.charcoalMuted },
  orderNum: { fontSize: 16, fontWeight: '700', color: COLORS.charcoal, marginTop: 2 },
  dest: { fontSize: 13, color: COLORS.charcoalMuted },
  timeline: { gap: 10, paddingTop: 6 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.ivorySoft, alignItems: 'center', justifyContent: 'center' },
  dotDone: { backgroundColor: COLORS.burgundy },
  stepLabel: { fontSize: 12, color: COLORS.charcoalMuted, letterSpacing: 1 },
  stepLabelDone: { color: COLORS.burgundy, fontWeight: '700' },
  courierBox: { backgroundColor: COLORS.ivorySoft, borderRadius: 14, padding: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  awb: { fontSize: 13, fontWeight: '700', color: COLORS.charcoal },
  cancelBox: { backgroundColor: COLORS.roseTint, borderRadius: 12, padding: 12 },
  cancelText: { color: COLORS.burgundy, fontWeight: '600', fontSize: 13 },
});
