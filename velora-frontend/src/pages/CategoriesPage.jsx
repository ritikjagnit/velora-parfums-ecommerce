import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { productApi } from '../services/api';
import { FALLBACK_CATEGORIES } from '../data/catalogData';
import { PageTransition, StaggerContainer, StaggerItem } from '../animations/MotionPrimitives';

export default function CategoriesPage() {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);

  useEffect(() => {
    productApi.getCategories().then((res) => {
      if (res.data?.length) setCategories(res.data);
    }).catch(() => {});
  }, []);

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="max-w-2xl mb-14">
          <span className="text-xs tracking-[0.22em] uppercase text-burgundy font-semibold">Olfactory Families</span>
          <h1 className="font-editorial text-4xl sm:text-6xl mt-2">Explore by Scent</h1>
          <p className="text-charcoal-muted mt-3 leading-relaxed">
            Every VELORA fragrance is macerated in small batches for depth, balance, and 12+ hour longevity.
          </p>
        </div>

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.map((cat) => (
            <StaggerItem key={cat.slug}>
              <Link
                to={`/categories/${cat.slug}`}
                className="group block bg-white rounded-3xl overflow-hidden border border-charcoal/10 shadow-card hover:-translate-y-1.5 transition-transform duration-300"
              >
                <div className="aspect-[4/3] overflow-hidden bg-ivory-soft">
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="p-7">
                  <h2 className="font-editorial text-3xl text-charcoal group-hover:text-burgundy transition-colors">
                    {cat.name}
                  </h2>
                  <p className="text-sm text-charcoal-muted mt-2 leading-relaxed">{cat.description}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-xs tracking-[0.15em] uppercase text-burgundy font-semibold">
                    Explore {cat.name} <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </PageTransition>
  );
}
