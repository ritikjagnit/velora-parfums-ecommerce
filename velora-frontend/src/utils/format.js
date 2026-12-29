export function formatINR(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function calcDiscountPercent(price, discountedPrice) {
  if (!price || !discountedPrice || Number(discountedPrice) >= Number(price)) return 0;
  return Math.round(((Number(price) - Number(discountedPrice)) / Number(price)) * 100);
}

export function getPrimaryImage(product) {
  if (!product?.images?.length) {
    return '/images/hero-velora.jpg';
  }
  const primary = product.images.find((i) => i.isPrimary);
  return (primary || product.images[0]).imageUrl;
}

export function getSecondaryImage(product) {
  if (!product?.images || product.images.length < 2) return getPrimaryImage(product);
  const secondary = product.images.find((i) => !i.isPrimary);
  return (secondary || product.images[1]).imageUrl;
}

export function addRecentlyViewed(product) {
  if (!product?.slug) return;
  try {
    const existing = JSON.parse(localStorage.getItem('velora_recently_viewed') || '[]');
    const filtered = existing.filter((p) => p.slug !== product.slug);
    const updated = [product, ...filtered].slice(0, 6);
    localStorage.setItem('velora_recently_viewed', JSON.stringify(updated));
  } catch {
    // ignore storage quota errors
  }
}

export function getRecentlyViewed(excludeSlug) {
  try {
    const list = JSON.parse(localStorage.getItem('velora_recently_viewed') || '[]');
    return excludeSlug ? list.filter((p) => p.slug !== excludeSlug) : list;
  } catch {
    return [];
  }
}
