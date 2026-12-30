import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Heart, Minus, Plus, ShoppingBag, Truck } from 'lucide-react-native';
import { COLORS, formatINR, getPrimaryImage } from '../theme/tokens';
import { FALLBACK_PRODUCTS } from '../data/catalog';
import { customerApi, productApi } from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function ProductDetailScreen({ route, navigation }) {
  const { slug, product: initialProduct } = route.params;
  const [product, setProduct] = useState(
    initialProduct || FALLBACK_PRODUCTS.find((p) => p.slug === slug) || FALLBACK_PRODUCTS[0]
  );
  const [selectedSize, setSelectedSize] = useState(product.packSize || '50ml');
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('');
  const [pinMsg, setPinMsg] = useState('');

  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  useEffect(() => {
    productApi
      .getBySlug(slug)
      .then((res) => {
        if (res.data) {
          setProduct(res.data);
          const vars = res.data.variantsJson ? JSON.parse(res.data.variantsJson) : [res.data.packSize];
          setSelectedSize(vars[0] || res.data.packSize);
        }
      })
      .catch(() => {});
  }, [slug]);

  const variants = product.variantsJson ? JSON.parse(product.variantsJson) : [product.packSize];
  const specs = product.specificationsJson ? JSON.parse(product.specificationsJson) : {};
  const saved = isInWishlist(product.id);
  const displayPrice = product.discountedPrice || product.price;

  const handleCheckPin = async () => {
    try {
      const res = await customerApi.checkPincode(pincode);
      setPinMsg(`Express delivery in ${res.data.estimatedDays}. 2ml sample & COD available.`);
    } catch {
      setPinMsg('Enter a valid 6-digit Indian PIN code.');
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.imageBox}>
        <Image source={{ uri: getPrimaryImage(product) }} style={styles.image} resizeMode="cover" />
        <TouchableOpacity onPress={() => toggleWishlist(product)} style={styles.heartBtn}>
          <Heart size={20} color={COLORS.burgundy} fill={saved ? COLORS.burgundy : 'none'} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.eyebrow}>{product.categoryName}</Text>
        <Text style={styles.title}>{product.name}</Text>
        <Text style={styles.tagline}>{product.shortTagline}</Text>

        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatINR(displayPrice)}</Text>
          {product.discountedPrice && Number(product.discountedPrice) < Number(product.price) && (
            <Text style={styles.strike}>{formatINR(product.price)}</Text>
          )}
        </View>

        <Text style={styles.desc}>{product.description}</Text>

        <Text style={styles.label}>Select Size / Edition</Text>
        <View style={styles.variantsRow}>
          {variants.map((v) => (
            <TouchableOpacity
              key={v}
              onPress={() => setSelectedSize(v)}
              style={[styles.variantChip, selectedSize === v && styles.variantActive]}
            >
              <Text style={[styles.variantText, selectedSize === v && styles.variantTextActive]}>{v}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.actionsRow}>
          <View style={styles.qtyBox}>
            <TouchableOpacity onPress={() => setQuantity((q) => Math.max(1, q - 1))} style={styles.qtyBtn}>
              <Minus size={16} color={COLORS.charcoal} />
            </TouchableOpacity>
            <Text style={styles.qtyText}>{quantity}</Text>
            <TouchableOpacity onPress={() => setQuantity((q) => q + 1)} style={styles.qtyBtn}>
              <Plus size={16} color={COLORS.charcoal} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => addToCart(product, selectedSize, quantity)}
            style={styles.addBagBtn}
          >
            <ShoppingBag size={16} color={COLORS.ivory} />
            <Text style={styles.addBagText}>Add to Bag</Text>
          </TouchableOpacity>
        </View>

        {/* PIN Code Checker */}
        <View style={styles.pinCard}>
          <View style={styles.pinHeader}>
            <Truck size={15} color={COLORS.burgundy} />
            <Text style={styles.pinTitle}>Check Express Delivery</Text>
          </View>
          <View style={styles.pinRow}>
            <TextInput
              value={pincode}
              onChangeText={setPincode}
              keyboardType="numeric"
              maxLength={6}
              placeholder="6-digit PIN code"
              style={styles.pinInput}
            />
            <TouchableOpacity onPress={handleCheckPin} style={styles.pinBtn}>
              <Text style={styles.pinBtnText}>Check</Text>
            </TouchableOpacity>
          </View>
          {pinMsg ? <Text style={styles.pinMsg}>{pinMsg}</Text> : null}
        </View>

        {/* Fragrance Notes & Specs */}
        {Object.keys(specs).length > 0 && (
          <View style={styles.specsBox}>
            <Text style={styles.specsHeading}>Fragrance Notes &amp; Specs</Text>
            {Object.entries(specs).map(([k, v]) => (
              <View key={k} style={styles.specRow}>
                <Text style={styles.specKey}>{k}</Text>
                <Text style={styles.specVal}>{v}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.ivory },
  imageBox: { aspectRatio: 4 / 4.2, backgroundColor: COLORS.ivorySoft, position: 'relative' },
  image: { width: '100%', height: '100%' },
  heartBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(247,244,239,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: 20, paddingBottom: 38 },
  eyebrow: { fontSize: 11, letterSpacing: 1.6, textTransform: 'uppercase', color: COLORS.burgundy, fontWeight: '700' },
  title: { fontSize: 28, fontWeight: '500', color: COLORS.charcoal, marginTop: 4 },
  tagline: { fontSize: 14, color: COLORS.charcoalMuted, marginTop: 4 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 12 },
  price: { fontSize: 22, fontWeight: '700', color: COLORS.charcoal },
  strike: { fontSize: 15, color: COLORS.charcoalMuted, textDecorationLine: 'line-through' },
  desc: { fontSize: 14, color: COLORS.charcoalMuted, lineHeight: 21, marginTop: 12 },
  label: { fontSize: 11, letterSpacing: 1.4, textTransform: 'uppercase', fontWeight: '700', marginTop: 20, marginBottom: 8 },
  variantsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  variantChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  variantActive: { backgroundColor: COLORS.burgundy, borderColor: COLORS.burgundy },
  variantText: { fontSize: 12, fontWeight: '600', color: COLORS.charcoal },
  variantTextActive: { color: COLORS.ivory },
  actionsRow: { flexDirection: 'row', gap: 12, marginTop: 20, alignItems: 'center' },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 6,
  },
  qtyBtn: { padding: 10 },
  qtyText: { paddingHorizontal: 10, fontSize: 14, fontWeight: '700' },
  addBagBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.burgundy,
    paddingVertical: 14,
    borderRadius: 28,
  },
  addBagText: { color: COLORS.ivory, fontSize: 12, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase' },
  pinCard: {
    marginTop: 22,
    padding: 14,
    borderRadius: 18,
    backgroundColor: COLORS.ivorySoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  pinHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pinTitle: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  pinRow: { flexDirection: 'row', gap: 8 },
  pinInput: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pinBtn: { backgroundColor: COLORS.charcoal, borderRadius: 20, paddingHorizontal: 16, justifyContent: 'center' },
  pinBtnText: { color: COLORS.ivory, fontSize: 11, fontWeight: '600', textTransform: 'uppercase' },
  pinMsg: { fontSize: 12, color: COLORS.burgundy },
  specsBox: { marginTop: 22, backgroundColor: COLORS.white, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: COLORS.border },
  specsHeading: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  specRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderTopWidth: 1, borderTopColor: COLORS.border, gap: 12 },
  specKey: { fontSize: 12, color: COLORS.charcoalMuted },
  specVal: { fontSize: 12, fontWeight: '600', color: COLORS.charcoal, flexShrink: 1, textAlign: 'right' },
});
