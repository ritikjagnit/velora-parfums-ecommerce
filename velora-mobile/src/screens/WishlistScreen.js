import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme/tokens';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/ProductCard';

export default function WishlistScreen({ navigation }) {
  const { wishlist } = useWishlist();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {wishlist.length === 0 ? (
        <Text style={styles.empty}>No saved fragrances yet.</Text>
      ) : (
        <View style={styles.grid}>
          {wishlist.map((p) => (
            <View key={p.id} style={styles.gridItem}>
              <ProductCard
                product={p}
                onPress={() => navigation.navigate('ProductDetail', { slug: p.slug, product: p })}
              />
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.ivory },
  content: { padding: 16 },
  empty: { textAlign: 'center', marginTop: 40, color: COLORS.charcoalMuted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  gridItem: { width: '48%' },
});
