import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Search } from 'lucide-react-native';
import { COLORS } from '../theme/tokens';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '../data/catalog';
import { productApi } from '../services/api';
import ProductCard from '../components/ProductCard';

export default function ShopScreen({ navigation, route }) {
  const initialCat = route?.params?.categorySlug || 'all';
  const [selectedCat, setSelectedCat] = useState(initialCat);
  const [query, setQuery] = useState('');
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);

  useEffect(() => {
    if (route?.params?.categorySlug) setSelectedCat(route.params.categorySlug);
  }, [route?.params?.categorySlug]);

  useEffect(() => {
    productApi.getCategories().then((r) => {
      if (r.data?.length) setCategories(r.data);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    productApi
      .getAll({ category: selectedCat, size: 24 })
      .then((r) => {
        if (r.data?.content?.length) setProducts(r.data.content);
        else throw new Error('empty');
      })
      .catch(() => {
        setProducts(
          selectedCat === 'all'
            ? FALLBACK_PRODUCTS
            : FALLBACK_PRODUCTS.filter((p) => p.categorySlug === selectedCat)
        );
      });
  }, [selectedCat]);

  const filtered = query.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.shortTagline?.toLowerCase().includes(query.toLowerCase())
      )
    : products;

  return (
    <View style={styles.container}>
      <View style={styles.searchWrap}>
        <Search size={16} color={COLORS.charcoalMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search oud, rose, santal, saffron attar..."
          placeholderTextColor={COLORS.charcoalMuted}
          style={styles.searchInput}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillsRow} contentContainerStyle={styles.pillsContent}>
        <TouchableOpacity
          onPress={() => setSelectedCat('all')}
          style={[styles.pill, selectedCat === 'all' && styles.pillActive]}
        >
          <Text style={[styles.pillText, selectedCat === 'all' && styles.pillTextActive]}>All</Text>
        </TouchableOpacity>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.slug}
            onPress={() => setSelectedCat(cat.slug)}
            style={[styles.pill, selectedCat === cat.slug && styles.pillActive]}
          >
            <Text style={[styles.pillText, selectedCat === cat.slug && styles.pillTextActive]}>{cat.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.gridWrap} showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          {filtered.map((p) => (
            <View key={p.id} style={styles.gridItem}>
              <ProductCard
                product={p}
                onPress={() => navigation.navigate('ProductDetail', { slug: p.slug, product: p })}
              />
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.ivory },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    margin: 16,
    marginBottom: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.charcoal },
  pillsRow: { maxHeight: 46 },
  pillsContent: { paddingHorizontal: 16, gap: 8, alignItems: 'center' },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pillActive: { backgroundColor: COLORS.burgundy, borderColor: COLORS.burgundy },
  pillText: { fontSize: 12, color: COLORS.charcoal, fontWeight: '500' },
  pillTextActive: { color: COLORS.ivory },
  gridWrap: { padding: 16, paddingBottom: 32 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  gridItem: { width: '48%' },
});
