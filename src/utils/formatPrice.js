// Format price helper: 150000 -> "150.000₫"
export const formatPrice = (price) => {
  if (typeof price !== 'number') return '0₫';
  return price.toLocaleString('vi-VN') + '₫';
};
