import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Truck, ShieldCheck, Heart } from 'lucide-react';
import { useApi } from '../hooks/useApi.js';
import * as productApi from '../api/productApi.js';
import * as categoryApi from '../api/categoryApi.js';
import ProductCard from '../components/product/ProductCard.jsx';
import Loader from '../components/common/Loader.jsx';

const HomePage = () => {
  const categoriesApi = useApi(categoryApi.getCategories);
  const productsApi = useApi(productApi.getProducts);

  useEffect(() => {
    categoriesApi.execute();
    // Fetch products with sort=popular & limit=4 for featured section
    productsApi.execute({ sort: 'popular', limit: 4 });
  }, []);

  const categories = categoriesApi.data?.categories || [];
  const products = productsApi.data?.products || [];

  return (
    <div style={styles.container}>
      {/* Hero Banner Section */}
      <section style={styles.hero}>
        <div style={styles.heroContent}>
          <div style={styles.badge}>
            <Sparkles size={14} />
            <span>Thế giới hoa tươi ngập tràn sắc ấm</span>
          </div>
          <h1 style={styles.heroTitle}>
            Mang Hương Sắc Ấm Áp <br />
            <span style={styles.highlight}>Đến Mọi Không Gian</span>
          </h1>
          <p style={styles.heroSubtitle}>
            Các thiết kế hoa nghệ thuật mang phối màu đất ấm áp sang trọng. Tinh tế, bền lâu và trao gửi trọn vẹn yêu thương.
          </p>
          <div style={styles.heroActions}>
            <Link to="/products" style={styles.primaryBtn}>
              <span>Khám phá ngay</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
        <div style={styles.heroImageContainer}>
          <img
            src="https://images.unsplash.com/photo-1526047932273-341f2a7631f9?q=80&w=800"
            alt="Flower Ecom Banner"
            style={styles.heroImage}
          />
        </div>
      </section>

      {/* Services Trust Badges */}
      <section style={styles.features}>
        <div style={styles.featureCard}>
          <Truck size={24} style={styles.featureIcon} />
          <div>
            <h4 style={styles.featureTitle}>Giao hoa hỏa tốc</h4>
            <p style={styles.featureText}>Giao hoa nhanh trong 2 giờ khu vực nội thành</p>
          </div>
        </div>
        <div style={styles.featureCard}>
          <ShieldCheck size={24} style={styles.featureIcon} />
          <div>
            <h4 style={styles.featureTitle}>Bảo đảm độ tươi</h4>
            <p style={styles.featureText}>Cam kết hoa tươi nguyên bản ít nhất 3 ngày</p>
          </div>
        </div>
        <div style={styles.featureCard}>
          <Heart size={24} style={styles.featureIcon} />
          <div>
            <h4 style={styles.featureTitle}>Thiết kế cá nhân hóa</h4>
            <p style={styles.featureText}>Cắm hoa theo mong muốn và thông điệp riêng</p>
          </div>
        </div>
      </section>

      {/* Categories Grid Section */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Danh Mục Hoa Nổi Bật</h2>
          <p style={styles.sectionSub}>Tìm hoa phù hợp với sở thích của bạn</p>
        </div>
        {categoriesApi.loading ? (
          <Loader />
        ) : (
          <div style={styles.categoryGrid}>
            {categories.slice(0, 4).map((cat) => (
              <Link
                key={cat._id}
                to={`/products?category=${cat._id}`}
                style={styles.categoryCard}
              >
                <img
                  src={cat.image || 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?q=80&w=400'}
                  alt={cat.name}
                  style={styles.categoryImg}
                />
                <div style={styles.categoryOverlay}>
                  <h3 style={styles.categoryName}>{cat.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products Grid */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Sản Phẩm Bán Chạy</h2>
          <p style={styles.sectionSub}>Gợi ý những mẫu hoa được khách hàng yêu thích nhất</p>
        </div>
        {productsApi.loading ? (
          <Loader />
        ) : (
          <div style={styles.productGrid}>
            {products.map((prod) => (
              <ProductCard key={prod._id} product={prod} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4rem',
  },
  hero: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '2rem',
    alignItems: 'center',
    background: 'var(--surface-muted)',
    padding: '3rem var(--spacing-xl)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--border)',
    transition: 'background-color var(--transition-normal), border-color var(--transition-normal)',
  },
  heroContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    alignSelf: 'flex-start',
    backgroundColor: 'var(--primary-soft)',
    color: 'var(--primary)',
    padding: '0.4rem 1rem',
    borderRadius: 'var(--radius-full)',
    fontSize: '0.85rem',
    fontWeight: '600',
  },
  heroTitle: {
    fontSize: '2.5rem',
    fontWeight: '700',
    color: 'var(--fg)',
    lineHeight: '1.2',
  },
  highlight: {
    color: 'var(--primary)',
  },
  heroSubtitle: {
    color: 'var(--muted)',
    fontSize: '1.1rem',
    maxWidth: '500px',
  },
  heroActions: {
    marginTop: '1rem',
  },
  primaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: 'var(--primary)',
    color: 'var(--on-control)',
    padding: '0.8rem 1.8rem',
    borderRadius: 'var(--radius-md)',
    fontWeight: '600',
    boxShadow: 'var(--shadow-md)',
    transition: 'background-color var(--transition-fast)',
  },
  heroImageContainer: {
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    boxShadow: 'var(--shadow-lg)',
    aspectRatio: '4/3',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  features: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '2rem',
  },
  featureCard: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'flex-start',
    background: 'var(--surface)',
    padding: '1.5rem',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--border)',
    boxShadow: 'var(--shadow-sm)',
    transition: 'background-color var(--transition-normal), border-color var(--transition-normal)',
  },
  featureIcon: {
    color: 'var(--primary)',
    flexShrink: 0,
  },
  featureTitle: {
    fontSize: '1rem',
    fontWeight: '600',
    marginBottom: '0.25rem',
  },
  featureText: {
    fontSize: '0.85rem',
    color: 'var(--muted)',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  sectionHeader: {
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: '1.8rem',
    fontWeight: '700',
    color: 'var(--fg)',
  },
  sectionSub: {
    color: 'var(--muted)',
    fontSize: '0.95rem',
  },
  categoryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1.5rem',
  },
  categoryCard: {
    position: 'relative',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    aspectRatio: '3/4',
    boxShadow: 'var(--shadow-sm)',
  },
  categoryImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform var(--transition-slow)',
  },
  categoryOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(to top, rgba(19, 14, 12, 0.8), transparent 60%)',
    display: 'flex',
    alignItems: 'flex-end',
    padding: '1.5rem',
  },
  categoryName: {
    color: '#faf7f2', // Keep off-white on dark gradient overlays
    fontSize: '1.2rem',
    fontWeight: '600',
    margin: 0,
  },
  productGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '2rem',
  },
};

export default HomePage;
