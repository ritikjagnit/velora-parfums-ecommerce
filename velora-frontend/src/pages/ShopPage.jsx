import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { productApi } from '../services/api';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '../data/catalogData';
import ProductCard from '../components/ProductCard';
import { PageTransition, StaggerContainer, StaggerItem } from '../animations/MotionPrimitives';

export default function ShopPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [selectedCat, setSelectedCat] = useState(slug || searchParams.get('category') || 'all');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'featured');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSelectedCat(slug || searchParams.get('category') || 'all');
  }, [slug, searchParams]);

  useEffect(() => {
    productApi.getCategories().then((res) => {
      if (res.data?.length) setCategories(res.data);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    productApi
      .getAll({ category: selectedCat, sort: sortBy, page: 0, size: 24 })
      .then((res) => {
        if (res.data?.content?.length) {
          setProducts(res.data.content);
        } else {
          throw new Error('empty');
        }
      })
      .catch(() => {
        let list = selectedCat === 'all'
          ? [...FALLBACK_PRODUCTS]
          : FALLBACK_PRODUCTS.filter((p) => p.categorySlug === selectedCat);
        if (sortBy === 'price_asc') list.sort((a, b) => (a.discountedPrice || a.price) - (b.discountedPrice || b.price));
        if (sortBy === 'price_desc') list.sort((a, b) => (b.discountedPrice || b.price) - (a.discountedPrice || a.price));
        setProducts(list);
      })
      .finally(() => setLoading(false));
  }, [selectedCat, sortBy]);

  const activeCategoryObj = categories.find((c) => c.slug === selectedCat);

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {/* Header */}
        <div className="pb-10 border-b border-charcoal/10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-xs tracking-[0.22em] uppercase text-burgundy font-semibold">
              {activeCategoryObj ? 'Collection' : 'All Essentials'}
            </span>
            <h1 className="font-editorial text-4xl sm:text-5xl mt-2">
              {activeCategoryObj ? activeCategoryObj.name : 'Shop All'}
            </h1>
            <p className="text-sm text-charcoal-muted mt-2 max-w-xl">
              {activeCategoryObj
                ? activeCategoryObj.description
                : 'Small-batch Extrait de Parfum, luxury fragrances, and pure artisanal attars crafted for lasting presence.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-xs uppercase tracking-wider text-charcoal-muted">Sort</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white border border-charcoal/15 rounded-full px-4 py-2 text-xs focus:outline-none focus:border-burgundy"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="py-6 flex items-center gap-2.5 overflow-x-auto no-scrollbar">
          <button
            onClick={() => {
              setSelectedCat('all');
              setSearchParams({});
            }}
            className={`px-5 py-2 rounded-full text-xs tracking-[0.12em] uppercase whitespace-nowrap transition-colors ${
              selectedCat === 'all'
                ? 'bg-burgundy text-ivory'
                : 'bg-white border border-charcoal/15 text-charcoal hover:border-burgundy'
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => {
                setSelectedCat(cat.slug);
                setSearchParams({ category: cat.slug });
              }}
              className={`px-5 py-2 rounded-full text-xs tracking-[0.12em] uppercase whitespace-nowrap transition-colors ${
                selectedCat === cat.slug
                  ? 'bg-burgundy text-ivory'
                  : 'bg-white border border-charcoal/15 text-charcoal hover:border-burgundy'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="space-y-3">
                <div className="aspect-[4/5] rounded-3xl skeleton-shimmer" />
                <div className="h-4 w-2/3 rounded skeleton-shimmer" />
                <div className="h-4 w-1/3 rounded skeleton-shimmer" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-editorial text-3xl">No products found in this collection</p>
            <p className="text-sm text-charcoal-muted mt-2">Try selecting another category or clearing filters.</p>
          </div>
        ) : (
          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-4">
            {products.map((p) => (
              <StaggerItem key={p.id}>
                <ProductCard product={p} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </div>
    </PageTransition>
  );
}
