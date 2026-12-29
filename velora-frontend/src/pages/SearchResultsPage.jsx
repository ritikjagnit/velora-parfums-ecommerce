import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productApi } from '../services/api';
import { FALLBACK_PRODUCTS } from '../data/catalogData';
import ProductCard from '../components/ProductCard';
import { PageTransition } from '../animations/MotionPrimitives';

export default function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const [input, setInput] = useState(q);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setInput(q);
    setLoading(true);
    productApi
      .search(q, 0, 24)
      .then((res) => setResults(res.data?.content || []))
      .catch(() => {
        const term = q.toLowerCase();
        setResults(
          FALLBACK_PRODUCTS.filter(
            (p) =>
              p.name.toLowerCase().includes(term) ||
              p.categoryName.toLowerCase().includes(term) ||
              p.shortTagline.toLowerCase().includes(term)
          )
        );
      })
      .finally(() => setLoading(false));
  }, [q]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams({ q: input.trim() });
  };

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="max-w-2xl mb-10">
          <span className="text-xs tracking-[0.2em] uppercase text-burgundy font-semibold">Search</span>
          <h1 className="font-editorial text-4xl sm:text-5xl mt-2">
            {q ? `Results for “${q}”` : 'Search VELORA'}
          </h1>
          <form onSubmit={handleSearch} className="mt-6 flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Search oud, rose, santal, saffron attar..."
              className="flex-1 bg-white border border-charcoal/15 rounded-full px-5 py-3 text-sm focus:outline-none focus:border-burgundy"
            />
            <button
              type="submit"
              className="px-7 py-3 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-widest hover:bg-burgundy-deep transition-colors"
            >
              Search
            </button>
          </form>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-[4/5] rounded-3xl skeleton-shimmer" />
            ))}
          </div>
        ) : results.length === 0 ? (
          <p className="text-charcoal-muted py-12">No matching fragrances found. Try searching for "Oud", "Rose", "Santal", or "Attar".</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {results.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
