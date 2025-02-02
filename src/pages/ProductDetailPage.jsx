import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Star, Plus, Minus, MessageSquare, AlertCircle } from 'lucide-react';
import { useApi } from '../hooks/useApi.js';
import * as productApi from '../api/productApi.js';
import { formatPrice } from '../utils/formatPrice.js';
import { useCart } from '../contexts/CartContext.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import Loader from '../components/common/Loader.jsx';

const ProductDetailPage = () => {
  const { slug } = useParams();
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();

  const [qty, setQty] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const productApiHook = useApi(productApi.getProductBySlug);
  const reviewsApiHook = useApi(productApi.getReviews);

  const fetchDetails = () => {
    productApiHook.execute(slug).then((prod) => {
      if (prod && prod.product) {
        reviewsApiHook.execute(prod.product._id);
      }
    });
  };

  useEffect(() => {
    fetchDetails();
  }, [slug]);

  const product = productApiHook.data?.product;
  const reviews = reviewsApiHook.data?.reviews || [];

  const handleQtyChange = (type) => {
    if (type === 'inc') {
      setQty((q) => (product && q < product.stock ? q + 1 : q));
    } else {
      setQty((q) => Math.max(1, q - 1));
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    addItem({
      product: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty,
    });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');

    if (!reviewComment.trim()) {
      setReviewError('Vui lòng nhập nhận xét của bạn');
      return;
    }

    try {
      await productApi.createReview({
        product: product._id,
        rating: reviewRating,
        comment: reviewComment,
      });
      setReviewSuccess('Đăng đánh giá của bạn thành công!');
      setReviewComment('');
      setReviewRating(5);
      // Refresh review list & product average rating
      fetchDetails();
    } catch (err) {
      setReviewError(err.response?.data?.message || err.message || 'Đăng đánh giá thất bại');
    }
  };

  if (productApiHook.loading) return <Loader />;
  if (!product) return <div style={styles.notFound}>Không tìm thấy sản phẩm.</div>;

  return (
    <div style={styles.container}>
      {/* Product Detail Top Section */}
      <section style={styles.detailGrid}>
        <div style={styles.imageContainer}>
          <img
            src={product.image || 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?q=80&w=800'}
            alt={product.name}
            style={styles.image}
          />
        </div>

        <div style={styles.infoColumn}>
          <div style={styles.breadcrumbs}>
            <Link to="/" style={styles.crumb}>Trang chủ</Link>
            <span>/</span>
            <Link to="/products" style={styles.crumb}>Sản phẩm</Link>
            <span>/</span>
            <span style={{ color: 'var(--muted)' }}>{product.name}</span>
          </div>

          <h1 style={styles.name}>{product.name}</h1>

          {/* Rating Summary */}
          <div style={styles.ratingSummary}>
            <div style={styles.ratingStars}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  size={16}
                  fill={s <= Math.round(product.avgRating) ? 'var(--accent)' : 'none'}
                  color={s <= Math.round(product.avgRating) ? 'var(--accent)' : 'var(--subtle)'}
                />
              ))}
            </div>
            <span style={styles.ratingText}>
              {product.avgRating} ({product.numReviews} nhận xét)
            </span>
          </div>

          {/* Pricing */}
          <div style={styles.pricing}>
            <span style={styles.price}>{formatPrice(product.price)}</span>
            {product.originalPrice > product.price && (
              <span style={styles.originalPrice}>{formatPrice(product.originalPrice)}</span>
            )}
          </div>

          {/* Description */}
          <p style={styles.desc}>{product.description}</p>

          {/* Stock Availability */}
          <div style={styles.metaRow}>
            <span style={styles.metaLabel}>Trạng thái:</span>
            <span style={product.stock > 0 ? styles.inStock : styles.outOfStock}>
              {product.stock > 0 ? `Còn hàng (Còn ${product.stock} sản phẩm)` : 'Hết hàng'}
            </span>
          </div>

          {/* Actions: Quantity Selector & Add to Cart */}
          {product.stock > 0 && (
            <div style={styles.actionRow}>
              <div style={styles.qtySelector}>
                <button onClick={() => handleQtyChange('dec')} style={styles.qtyBtn}>
                  <Minus size={16} />
                </button>
                <span style={styles.qtyText}>{qty}</span>
                <button onClick={() => handleQtyChange('inc')} style={styles.qtyBtn}>
                  <Plus size={16} />
                </button>
              </div>

              <button onClick={handleAddToCart} style={styles.cartBtn}>
                <ShoppingCart size={18} />
                <span>Thêm Vào Giỏ Hàng</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Review Section */}
      <section style={styles.reviewSection}>
        <h3 style={styles.sectionTitle}>
          <MessageSquare size={20} />
          <span>Đánh Giá Từ Khách Hàng ({reviews.length})</span>
        </h3>

        <div style={styles.reviewLayout}>
          {/* List of Reviews */}
          <div style={styles.reviewsList}>
            {reviews.length === 0 ? (
              <p style={{ color: 'var(--muted)' }}>Chưa có nhận xét nào cho sản phẩm này. Hãy là người đầu tiên!</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev._id} style={styles.reviewCard}>
                  <div style={styles.reviewHeader}>
                    <span style={styles.reviewerName}>{rev.user?.name || 'Khách hàng'}</span>
                    <div style={styles.reviewerStars}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          size={12}
                          fill={s <= rev.rating ? 'var(--accent)' : 'none'}
                          color={s <= rev.rating ? 'var(--accent)' : 'var(--subtle)'}
                        />
                      ))}
                    </div>
                  </div>
                  <span style={styles.reviewDate}>
                    {new Date(rev.createdAt).toLocaleDateString('vi-VN')}
                  </span>
                  <p style={styles.reviewComment}>{rev.comment}</p>
                </div>
              ))
            )}
          </div>

          {/* Write a Review Form */}
          <div style={styles.reviewFormContainer}>
            <h4 style={styles.formTitle}>Viết Nhận Xét</h4>
            {isAuthenticated ? (
              <form onSubmit={handleReviewSubmit} style={styles.form}>
                {reviewError && <p style={styles.errorText}><AlertCircle size={14} />{reviewError}</p>}
                {reviewSuccess && <p style={styles.successText}>{reviewSuccess}</p>}

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Đánh giá của bạn:</label>
                  <div style={styles.starSelect}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setReviewRating(s)}
                        style={styles.starBtn}
                      >
                        <Star
                          size={24}
                          fill={s <= reviewRating ? 'var(--accent)' : 'none'}
                          color={s <= reviewRating ? 'var(--accent)' : 'var(--subtle)'}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Nội dung đánh giá:</label>
                  <textarea
                    rows="4"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm hoa này..."
                    style={styles.textarea}
                  ></textarea>
                </div>

                <button type="submit" style={styles.submitReviewBtn}>Gửi đánh giá</button>
              </form>
            ) : (
              <div style={styles.loginPrompt}>
                <p>Vui lòng đăng nhập để viết nhận xét của bạn.</p>
                <Link to="/login" style={styles.loginLink}>Đăng Nhập Ngay</Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '3.5rem',
  },
  detailGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
    gap: '3rem',
    alignItems: 'start',
  },
  imageContainer: {
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    border: '1px solid var(--border)',
    boxShadow: 'var(--shadow-md)',
    aspectRatio: '1/1',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  infoColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.2rem',
  },
  breadcrumbs: {
    display: 'flex',
    gap: '0.5rem',
    fontSize: '0.85rem',
    color: 'var(--subtle)',
  },
  crumb: {
    color: 'var(--muted)',
    hover: { color: 'var(--primary)' },
  },
  name: {
    fontSize: '2.2rem',
    fontWeight: '700',
    color: 'var(--fg)',
    lineHeight: '1.2',
  },
  ratingSummary: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  ratingStars: {
    display: 'flex',
  },
  ratingText: {
    fontSize: '0.9rem',
    color: 'var(--muted)',
  },
  pricing: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '1rem',
  },
  price: {
    fontFamily: 'var(--font-mono)',
    fontSize: '1.8rem',
    color: 'var(--primary)',
    fontWeight: '700',
  },
  originalPrice: {
    fontFamily: 'var(--font-mono)',
    fontSize: '1.2rem',
    color: 'var(--subtle)',
    textDecoration: 'line-through',
  },
  desc: {
    color: 'var(--muted)',
    fontSize: '1rem',
    lineHeight: '1.7',
  },
  metaRow: {
    display: 'flex',
    gap: '0.5rem',
    fontSize: '0.95rem',
  },
  metaLabel: {
    fontWeight: '600',
  },
  inStock: {
    color: 'var(--success)',
    fontWeight: '600',
  },
  outOfStock: {
    color: 'var(--danger)',
    fontWeight: '600',
  },
  actionRow: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'center',
    marginTop: '1rem',
  },
  qtySelector: {
    display: 'flex',
    alignItems: 'center',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
  },
  qtyBtn: {
    background: 'none',
    border: 'none',
    padding: '0.6rem 0.8rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color var(--transition-fast)',
  },
  qtyText: {
    padding: '0 1rem',
    fontWeight: '600',
    minWidth: '40px',
    textAlign: 'center',
  },
  cartBtn: {
    flexGrow: 1,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    backgroundColor: 'var(--primary)',
    color: 'var(--on-control)',
    border: 'none',
    padding: '0.8rem',
    borderRadius: 'var(--radius-md)',
    fontWeight: '600',
    transition: 'background-color var(--transition-fast)',
  },
  reviewSection: {
    borderTop: '1px solid var(--border)',
    paddingTop: '2.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  sectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '1.4rem',
  },
  reviewLayout: {
    display: 'grid',
    gridTemplateColumns: '1fr 350px',
    gap: '3rem',
    alignItems: 'start',
  },
  reviewsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  reviewCard: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '1.2rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  },
  reviewHeader: {
    display: 'flex',
    justifyContent: 'space-between',
  },
  reviewerName: {
    fontWeight: '600',
  },
  reviewerStars: {
    display: 'flex',
  },
  reviewDate: {
    fontSize: '0.8rem',
    color: 'var(--subtle)',
  },
  reviewComment: {
    fontSize: '0.95rem',
    color: 'var(--muted)',
  },
  reviewFormContainer: {
    background: 'var(--surface-muted)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '1.5rem',
  },
  formTitle: {
    marginBottom: '1rem',
  },
  formGroup: {
    marginBottom: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  formLabel: {
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  starSelect: {
    display: 'flex',
    gap: '0.25rem',
  },
  starBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
  },
  textarea: {
    padding: '0.75rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    backgroundColor: 'var(--surface)',
    color: 'var(--fg)',
    resize: 'vertical',
  },
  submitReviewBtn: {
    width: '100%',
    padding: '0.7rem',
    backgroundColor: 'var(--primary)',
    color: 'var(--on-control)',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    fontWeight: '600',
  },
  successText: {
    color: 'var(--success)',
    fontSize: '0.85rem',
    marginBottom: '1rem',
  },
  loginPrompt: {
    textAlign: 'center',
    padding: '1rem 0',
  },
  loginLink: {
    display: 'inline-block',
    marginTop: '0.5rem',
    color: 'var(--primary)',
    fontWeight: '600',
  },
  notFound: {
    textAlign: 'center',
    padding: '5rem 0',
    color: 'var(--muted)',
  },
};

export default ProductDetailPage;
