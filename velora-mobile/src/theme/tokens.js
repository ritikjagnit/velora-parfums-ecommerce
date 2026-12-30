export const COLORS = {
  ivory: '#F7F4EF',
  ivorySoft: '#EFECE6',
  burgundy: '#4A1424',
  burgundyDeep: '#350D19',
  roseMuted: '#C7939A',
  roseTint: '#F4EAEB',
  charcoal: '#1E1B1C',
  charcoalMuted: '#5C5457',
  champagne: '#D9C3A3',
  champagneSoft: '#F3ECE0',
  white: '#FFFFFF',
  border: 'rgba(30, 27, 28, 0.1)',
};

export function formatINR(amount) {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString('en-IN')}`;
}

export function getPrimaryImage(product) {
  if (!product?.images?.length) {
    return 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80';
  }
  const primary = product.images.find((i) => i.isPrimary);
  return (primary || product.images[0]).imageUrl;
}
