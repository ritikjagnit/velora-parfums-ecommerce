import { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Minus, Plus, Trash2, ArrowRight } from 'lucide-react-native';
import { COLORS, formatINR } from '../theme/tokens';
import { useCart } from '../context/CartContext';

export default function CartScreen({ navigation }) {
  const { cart, updateQuantity, removeItem, applyCoupon } = useCart();
  const [coupon, setCoupon] = useState('');

  const handleCoupon = async () => {
    if (!coupon.trim()) return;
    try {
      await applyCoupon(coupon.trim());
      setCoupon('');
      Alert.alert('Applied', 'Promo code applied to your bag.');
    } catch (e) {
      Alert.alert('Invalid Code', e.response?.data?.message || e.message);
    }
  };

  if (!cart.items?.length) {
    return (
      <View style={styles.emptyWrap}>
        <Text style={styles.emptyTitle}>Your Bag is Empty</Text>
        <Text style={styles.emptySub}>Explore our 30% Extrait de Parfum and pure artisanal attars.</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Shop')} style={styles.shopBtn}>
          <Text style={styles.shopBtnText}>Browse Fragrances</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {cart.items.map((item) => (
        <View key={item.id} style={styles.itemCard}>
          <Image source={{ uri: item.productImage }} style={styles.itemImg} />
          <View style={styles.itemBody}>
            <View style={styles.rowBetween}>
              <Text style={styles.itemTitle} numberOfLines={1}>{item.productName}</Text>
              <TouchableOpacity onPress={() => removeItem(item.id)}>
                <Trash2 size={16} color={COLORS.charcoalMuted} />
              </TouchableOpacity>
            </View>
            <Text style={styles.itemPack}>{item.packSize}</Text>
            <View style={[styles.rowBetween, { marginTop: 10 }]}>
              <View style={styles.qtyRow}>
                <TouchableOpacity onPress={() => updateQuantity(item.id, item.quantity - 1)} style={styles.qtyBtn}>
                  <Minus size={14} color={COLORS.charcoal} />
                </TouchableOpacity>
                <Text style={styles.qtyVal}>{item.quantity}</Text>
                <TouchableOpacity onPress={() => updateQuantity(item.id, item.quantity + 1)} style={styles.qtyBtn}>
                  <Plus size={14} color={COLORS.charcoal} />
                </TouchableOpacity>
              </View>
              <Text style={styles.itemPrice}>{formatINR(item.lineTotal || item.unitPrice * item.quantity)}</Text>
            </View>
          </View>
        </View>
      ))}

      <View style={styles.couponRow}>
        <TextInput
          value={coupon}
          onChangeText={setCoupon}
          placeholder="Promo code (e.g. VELORA10)"
          style={styles.couponInput}
        />
        <TouchableOpacity onPress={handleCoupon} style={styles.couponBtn}>
          <Text style={styles.couponBtnText}>Apply</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.summary}>
        <View style={styles.sumRow}>
          <Text style={styles.sumLabel}>Subtotal</Text>
          <Text style={styles.sumVal}>{formatINR(cart.subtotal)}</Text>
        </View>
        {Number(cart.discountAmount) > 0 && (
          <View style={styles.sumRow}>
            <Text style={[styles.sumLabel, { color: COLORS.burgundy }]}>Discount</Text>
            <Text style={[styles.sumVal, { color: COLORS.burgundy }]}>-{formatINR(cart.discountAmount)}</Text>
          </View>
        )}
        <View style={styles.sumRow}>
          <Text style={styles.sumLabel}>Shipping</Text>
          <Text style={styles.sumVal}>{Number(cart.shippingAmount) === 0 ? 'Free' : formatINR(cart.shippingAmount)}</Text>
        </View>
        <View style={[styles.sumRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalVal}>{formatINR(cart.totalAmount)}</Text>
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('Checkout')} style={styles.checkoutBtn}>
          <Text style={styles.checkoutText}>Proceed to Checkout</Text>
          <ArrowRight size={15} color={COLORS.ivory} />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.ivory },
  content: { padding: 16, gap: 12, paddingBottom: 34 },
  emptyWrap: { flex: 1, backgroundColor: COLORS.ivory, alignItems: 'center', justifyContent: 'center', padding: 28 },
  emptyTitle: { fontSize: 26, fontWeight: '500', color: COLORS.charcoal },
  emptySub: { fontSize: 13, color: COLORS.charcoalMuted, textAlign: 'center', marginTop: 6 },
  shopBtn: { marginTop: 18, backgroundColor: COLORS.burgundy, paddingHorizontal: 24, paddingVertical: 13, borderRadius: 26 },
  shopBtnText: { color: COLORS.ivory, fontSize: 12, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  itemImg: { width: 76, height: 92, borderRadius: 12, backgroundColor: COLORS.ivorySoft },
  itemBody: { flex: 1, justifyContent: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemTitle: { fontSize: 14, fontWeight: '600', color: COLORS.charcoal, flex: 1, paddingRight: 8 },
  itemPack: { fontSize: 12, color: COLORS.charcoalMuted, marginTop: 2 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, borderRadius: 18 },
  qtyBtn: { padding: 6 },
  qtyVal: { paddingHorizontal: 8, fontSize: 13, fontWeight: '600' },
  itemPrice: { fontSize: 14, fontWeight: '700', color: COLORS.charcoal },
  couponRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  couponInput: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  couponBtn: { backgroundColor: COLORS.charcoal, borderRadius: 22, paddingHorizontal: 18, justifyContent: 'center' },
  couponBtnText: { color: COLORS.ivory, fontSize: 12, fontWeight: '600', textTransform: 'uppercase' },
  summary: { backgroundColor: COLORS.white, borderRadius: 20, padding: 18, borderWidth: 1, borderColor: COLORS.border, gap: 8, marginTop: 6 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  sumLabel: { fontSize: 13, color: COLORS.charcoalMuted },
  sumVal: { fontSize: 13, fontWeight: '600' },
  totalRow: { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10, marginTop: 4 },
  totalLabel: { fontSize: 16, fontWeight: '700' },
  totalVal: { fontSize: 16, fontWeight: '700', color: COLORS.burgundy },
  checkoutBtn: {
    marginTop: 12,
    backgroundColor: COLORS.burgundy,
    paddingVertical: 14,
    borderRadius: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  checkoutText: { color: COLORS.ivory, fontSize: 12, fontWeight: '700', letterSpacing: 1.3, textTransform: 'uppercase' },
});
