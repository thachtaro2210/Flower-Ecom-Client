import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star } from 'lucide-react';
import { formatPrice } from '../../utils/formatPrice.js';
import { useCart } from '../../contexts/CartContext.jsx';
import styles from './ProductCard.module.css';

const ProductCard = ({ product }) => {
  const { addItem } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault(); // Prevent navigating to detail link
    addItem({
      product: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: 1,
    });
  };

  const discountAmount = product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <Link to={`/products/${product.slug}`} className={styles.card}>
      <div className={styles.imageContainer}>
        <img
          src={product.image || 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?q=80&w=600'}
          alt={product.name}
          className={styles.image}
          loading="lazy"
        />
        {discountAmount > 0 && (
          <span className={styles.discountBadge}>-{discountAmount}%</span>
        )}
      </div>

      <div className={styles.info}>
        <span className={styles.category}>{product.category?.name || 'Hoa Tươi'}</span>
        <h3 className={styles.name}>{product.name}</h3>
        
        {product.numReviews > 0 ? (
          <div className={styles.rating}>
            <Star size={14} fill="currentColor" />
            <span>{product.avgRating}</span>
            <span className={styles.ratingCount}>({product.numReviews})</span>
          </div>
        ) : (
          <div className={styles.rating} style={{ color: 'var(--subtle)' }}>
            <Star size={14} />
            <span className={styles.ratingCount}>Chưa có đánh giá</span>
          </div>
        )}

        <div className={styles.pricing}>
          <span className={styles.price}>{formatPrice(product.price)}</span>
          {product.originalPrice > product.price && (
            <span className={styles.originalPrice}>{formatPrice(product.originalPrice)}</span>
          )}
        </div>

        <button onClick={handleAddToCart} className={styles.btn}>
          <ShoppingCart size={16} />
          <span>Thêm Vào Giỏ</span>
        </button>
      </div>
    </Link>
  );
};

export default React.memo(ProductCard);
