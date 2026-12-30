import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, formatINR } from '../theme/tokens';
import { orderApi } from '../services/api';

export default function OrdersScreen({ navigation }) {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    orderApi.getMyOrders().then((r) => setOrders(r.data || [])).catch(() => {});
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {orders.length === 0 ? (
        <Text style={styles.empty}>No orders found yet.</Text>
      ) : (
        orders.map((o) => (
          <TouchableOpacity
            key={o.id}
            onPress={() => navigation.navigate('OrderTracking', { orderNumber: o.orderNumber })}
            style={styles.card}
          >
            <View style={styles.row}>
              <Text style={styles.orderNum}>{o.orderNumber}</Text>
              <Text style={styles.badge}>{o.status}</Text>
            </View>
            <Text style={styles.meta}>Total: {formatINR(o.totalAmount)} · {o.paymentMethod}</Text>
            <Text style={styles.trackLink}>Tap to track live status →</Text>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.ivory },
  content: { padding: 16, gap: 12 },
  empty: { textAlign: 'center', marginTop: 40, color: COLORS.charcoalMuted },
  card: { backgroundColor: COLORS.white, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.border },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderNum: { fontSize: 15, fontWeight: '700', color: COLORS.charcoal },
  badge: { fontSize: 11, fontWeight: '700', color: COLORS.burgundy, backgroundColor: COLORS.roseTint, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  meta: { fontSize: 13, color: COLORS.charcoalMuted, marginTop: 6 },
  trackLink: { fontSize: 12, color: COLORS.burgundy, fontWeight: '600', marginTop: 8 },
});
