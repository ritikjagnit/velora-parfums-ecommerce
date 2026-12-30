import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowRight, Sparkles, ShieldCheck } from 'lucide-react-native';
import { COLORS, formatINR } from '../theme/tokens';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '../data/catalog';
import { productApi } from '../services/api';
import ProductCard from '../components/ProductCard';

export default function HomeScreen({ navigation }) {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [featured, setFeatured] = useState(FALLBACK_PRODUCTS.filter((p) => p.isFeatured));

  useEffect(() => {
    Promise.all([productApi.getCategories(), productApi.getFeatured()])
      .then(([cRes, fRes]) => {
        if (cRes.data?.length) setCategories(cRes.data);
        if (fRes.data?.length) setFeatured(fRes.data);
      })
      .catch(() => {});
  }, []);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero Banner */}
      <LinearGradient colors={['#14090D', COLORS.burgundyDeep]} style={styles.hero}>
        <View style={styles.badge}>
          <Sparkles size={12} color={COLORS.champagne} />
          <Text style={styles.badgeText}>VELORA PARFUMS · EXTRAIT &amp; ATTARS</Text>
        </View>

        <Text style={styles.heroTitle}>Scent,{'\n'}Unforgettable Presence.</Text>
        <Text style={styles.heroSub}>
          30% Extrait de Parfum &amp; pure alcohol-free attars crafted for 12+ hour longevity.
        </Text>

        <View style={styles.heroActions}>
          <TouchableOpacity
            onPress={() => navigation.navigate('Shop')}
            style={styles.primaryBtn}
          >
            <Text style={styles.primaryBtnText}>Explore Fragrances</Text>
            <ArrowRight size={14} color={COLORS.charcoal} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('ProductDetail', { slug: 'velora-atelier-discovery-set' })}
            style={styles.secondaryBtn}
          >
            <Text style={styles.secondaryBtnText}>Discovery Set</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Olfactory Collections */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionEyebrow}>OLFACTORY FAMILIES</Text>
          <Text style={styles.sectionTitle}>Curated by Scent Note</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.slug}
              onPress={() => navigation.navigate('Shop', { categorySlug: cat.slug })}
              style={styles.catCard}
            >
              <Image source={{ uri: cat.imageUrl }} style={styles.catImg} />
              <LinearGradient colors={['transparent', 'rgba(20,9,13,0.85)']} style={styles.catOverlay} />
              <Text style={styles.catName}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Featured Fragrances */}
      <View style={styles.section}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.sectionEyebrow}>SIGNATURE EDITS</Text>
            <Text style={styles.sectionTitle}>Most Loved</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Shop')}>
            <Text style={styles.linkText}>View All →</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.grid}>
          {featured.slice(0, 6).map((item) => (
            <View key={item.id} style={styles.gridItem}>
              <ProductCard
                product={item}
                onPress={() => navigation.navigate('ProductDetail', { slug: item.slug, product: item })}
              />
            </View>
          ))}
        </View>
      </View>

      {/* 2ml Tester Promise */}
      <View style={styles.promiseCard}>
        <ShieldCheck size={22} color={COLORS.burgundy} />
        <Text style={styles.promiseTitle}>Try the 2ml Vial Before Unsealing</Text>
        <Text style={styles.promiseText}>
          Every full-bottle order includes a complimentary 2ml tester vial. Wear it on skin first before opening your sealed flacon.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.ivory },
  hero: { padding: 24, paddingTop: 28, paddingBottom: 34, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(217,195,163,0.35)',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  badgeText: { color: COLORS.champagne, fontSize: 10, letterSpacing: 1.5, fontWeight: '600' },
  heroTitle: { color: COLORS.ivory, fontSize: 36, fontWeight: '300', marginTop: 18, lineHeight: 42 },
  heroSub: { color: 'rgba(247,244,239,0.78)', fontSize: 14, marginTop: 12, lineHeight: 20 },
  heroActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 22 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.champagne,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 28,
  },
  primaryBtnText: { color: COLORS.charcoal, fontSize: 12, fontWeight: '700', letterSpacing: 1.1, textTransform: 'uppercase' },
  secondaryBtn: {
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(247,244,239,0.35)',
  },
  secondaryBtnText: { color: COLORS.ivory, fontSize: 12, letterSpacing: 1.1, textTransform: 'uppercase' },
  section: { paddingTop: 26, paddingHorizontal: 18 },
  sectionHeader: { marginBottom: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 14 },
  sectionEyebrow: { fontSize: 10, letterSpacing: 1.8, color: COLORS.burgundy, fontWeight: '700' },
  sectionTitle: { fontSize: 26, fontWeight: '500', color: COLORS.charcoal, marginTop: 2 },
  linkText: { fontSize: 12, color: COLORS.burgundy, fontWeight: '600' },
  catScroll: { gap: 12, paddingRight: 18 },
  catCard: { width: 150, height: 185, borderRadius: 20, overflow: 'hidden', position: 'relative' },
  catImg: { width: '100%', height: '100%' },
  catOverlay: { ...StyleSheet.absoluteFillObject },
  catName: { position: 'absolute', bottom: 12, left: 12, right: 12, color: COLORS.ivory, fontSize: 16, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  gridItem: { width: '48%' },
  promiseCard: {
    margin: 18,
    marginTop: 26,
    marginBottom: 34,
    padding: 20,
    borderRadius: 22,
    backgroundColor: COLORS.champagneSoft,
    borderWidth: 1,
    borderColor: 'rgba(191,163,124,0.35)',
    gap: 8,
  },
  promiseTitle: { fontSize: 18, fontWeight: '600', color: COLORS.charcoal },
  promiseText: { fontSize: 13, color: COLORS.charcoalMuted, lineHeight: 19 },
});
