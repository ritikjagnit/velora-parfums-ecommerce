import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Heart, ShoppingBag } from 'lucide-react-native';
import { COLORS, formatINR, getPrimaryImage } from '../theme/tokens';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product, onPress }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const saved = isInWishlist(product.id);
  const price = product.discountedPrice || product.price;

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress} style={styles.card}>
      <View style={styles.imageWrap}>
        <Image source={{ uri: getPrimaryImage(product) }} style={styles.image} resizeMode="cover" />
        <TouchableOpacity onPress={() => toggleWishlist(product)} style={styles.heartBtn}>
          <Heart size={16} color={COLORS.burgundy} fill={saved ? COLORS.burgundy : 'none'} />
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        <Text style={styles.category} numberOfLines={1}>{product.categoryName}</Text>
        <Text style={styles.title} numberOfLines={1}>{product.name}</Text>
        <Text style={styles.tagline} numberOfLines={1}>{product.shortTagline}</Text>

        <View style={styles.footer}>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatINR(price)}</Text>
            {product.discountedPrice && Number(product.discountedPrice) < Number(product.price) && (
              <Text style={styles.strike}>{formatINR(product.price)}</Text>
            )}
          </View>
          <TouchableOpacity
            onPress={() => addToCart(product, product.packSize, 1)}
            style={styles.addBtn}
          >
            <ShoppingBag size={14} color={COLORS.ivory} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  imageWrap: {
    aspectRatio: 4 / 5,
    backgroundColor: COLORS.ivorySoft,
    position: 'relative',
  },
  image: { width: '100%', height: '100%' },
  heartBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(247, 244, 239, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: 12 },
  category: { fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase', color: COLORS.charcoalMuted },
  title: { fontSize: 15, fontWeight: '600', color: COLORS.charcoal, marginTop: 3 },
  tagline: { fontSize: 11, color: COLORS.charcoalMuted, marginTop: 2 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  price: { fontSize: 14, fontWeight: '700', color: COLORS.charcoal },
  strike: { fontSize: 11, color: COLORS.charcoalMuted, textDecorationLine: 'line-through' },
  addBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.burgundy,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
