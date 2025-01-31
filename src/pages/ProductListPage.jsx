import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { useApi } from '../hooks/useApi.js';
import { useDebounce } from '../hooks/useDebounce.js';
import * as productApi from '../api/productApi.js';
import * as categoryApi from '../api/categoryApi.js';
import ProductCard from '../components/product/ProductCard.jsx';
import Loader from '../components/common/Loader.jsx';

const ProductListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Search local states
  const [searchText, setSearchText] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(searchText, 400);

  // Filters local states
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [occasion, setOccasion] = useState(searchParams.get('occasion') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || '-createdAt');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  // APIs hooks
  const productsApi = useApi(productApi.getProducts);
  const categoriesApi = useApi(categoryApi.getCategories);

  // Load categories once
  useEffect(() => {
    categoriesApi.execute();
  }, []);

  // Update searchParams when filters change
  useEffect(() => {
    const params = {};
    if (debouncedSearch) params.search = debouncedSearch;
    if (category) params.category = category;
    if (occasion) params.occasion = occasion;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (sort) params.sort = sort;
    if (page > 1) params.page = page;

    setSearchParams(params);
  }, [debouncedSearch, category, occasion, minPrice, maxPrice, sort, page]);

  // Fetch products when searchParams update
  useEffect(() => {
    const params = Object.fromEntries(searchParams.entries());
    productsApi.execute({ ...params, limit: 9 });
  }, [searchParams]);

  // Reset pagination when filter criteria changes
  const handleFilterChange = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const categories = categoriesApi.data?.categories || [];
  const products = productsApi.data?.products || [];
  const pagination = productsApi.data?.pagination || { total: 0, page: 1, pages: 1 };

  return (
    <div style={styles.container}>
      {/* Sidebar Filter for Desktop */}
      <aside style={styles.sidebar}>
        <div style={styles.sidebarSection}>
          <h4 style={styles.sidebarTitle}>
            <SlidersHorizontal size={16} />
            <span>Bộ Lọc Sản Phẩm</span>
          </h4>
        </div>

        {/* Category Filter */}
        <div style={styles.sidebarSection}>
          <h5 style={styles.filterLabel}>Danh Mục</h5>
          <div style={styles.filterList}>
            <button
              onClick={() => handleFilterChange(setCategory, '')}
              style={category === '' ? styles.filterActive : styles.filterBtn}
            >
              Tất Cả
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => handleFilterChange(setCategory, cat._id)}
                style={category === cat._id ? styles.filterActive : styles.filterBtn}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Occasion Filter */}
        <div style={styles.sidebarSection}>
          <h5 style={styles.filterLabel}>Dịp Tặng</h5>
          <select
            value={occasion}
            onChange={(e) => handleFilterChange(setOccasion, e.target.value)}
            style={styles.select}
          >
            <option value="">Tất cả các dịp</option>
            <option value="birthday">Sinh nhật (Birthday)</option>
            <option value="wedding">Ngày cưới (Wedding)</option>
            <option value="anniversary">Kỷ niệm (Anniversary)</option>
            <option value="condolence">Chia buồn (Condolence)</option>
            <option value="congrats">Chúc mừng (Congrats)</option>
            <option value="other">Dịp khác</option>
          </select>
        </div>

        {/* Price Range Filter */}
        <div style={styles.sidebarSection}>
          <h5 style={styles.filterLabel}>Khoảng Giá (VND)</h5>
          <div style={styles.priceInputs}>
            <input
              type="number"
              placeholder="Từ"
              value={minPrice}
              onChange={(e) => handleFilterChange(setMinPrice, e.target.value)}
              style={styles.priceInput}
            />
            <span>-</span>
            <input
              type="number"
              placeholder="Đến"
              value={maxPrice}
              onChange={(e) => handleFilterChange(setMaxPrice, e.target.value)}
              style={styles.priceInput}
            />
          </div>
        </div>
      </aside>

      {/* Main Catalog View */}
      <section style={styles.mainContent}>
        {/* Search bar & Sorting bar */}
        <div style={styles.toolbar}>
          <div style={styles.searchWrapper}>
            <Search size={18} style={styles.searchIcon} />
            <input
              type="text"
              placeholder="Tìm kiếm mẫu hoa, tags..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={styles.searchInput}
            />
          </div>

          <div style={styles.sortWrapper}>
            <ArrowUpDown size={18} style={styles.sortIcon} />
            <select
              value={sort}
              onChange={(e) => handleFilterChange(setSort, e.target.value)}
              style={styles.sortSelect}
            >
              <option value="-createdAt">Mới nhất</option>
              <option value="popular">Bán chạy nhất</option>
              <option value="price-asc">Giá: Thấp đến Cao</option>
              <option value="price-desc">Giá: Cao đến Thấp</option>
              <option value="rating">Đánh giá cao nhất</option>
            </select>
          </div>
        </div>

        {/* Products Grid */}
        {productsApi.loading ? (
          <Loader />
        ) : products.length === 0 ? (
          <div style={styles.empty}>
            <p>Không tìm thấy sản phẩm nào phù hợp với bộ lọc.</p>
          </div>
        ) : (
          <>
            <div style={styles.grid}>
              {products.map((prod) => (
                <ProductCard key={prod._id} product={prod} />
              ))}
            </div>

            {/* Pagination Controls */}
            {pagination.pages > 1 && (
              <div style={styles.pagination}>
                <button
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  style={styles.pageBtn}
                >
                  Trang trước
                </button>
                <span style={styles.pageInfo}>
                  Trang {pagination.page} / {pagination.pages}
                </span>
                <button
                  disabled={page === pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                  style={styles.pageBtn}
                >
                  Trang sau
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};

const styles = {
  container: {
    display: 'grid',
    gridTemplateColumns: '260px 1fr',
    gap: '2.5rem',
    alignItems: 'start',
  },
  sidebar: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    boxShadow: 'var(--shadow-sm)',
    position: 'sticky',
    top: '80px',
  },
  sidebarSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  sidebarTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '1.1rem',
    color: 'var(--fg)',
    borderBottom: '1px solid var(--border)',
    paddingBottom: '0.75rem',
  },
  filterLabel: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: 'var(--fg)',
  },
  filterList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  filterBtn: {
    background: 'none',
    border: 'none',
    textAlign: 'left',
    padding: '0.4rem 0.6rem',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.9rem',
    color: 'var(--muted)',
    transition: 'background-color var(--transition-fast), color var(--transition-fast)',
  },
  filterActive: {
    background: 'var(--primary-soft)',
    border: 'none',
    textAlign: 'left',
    padding: '0.4rem 0.6rem',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.9rem',
    color: 'var(--primary)',
    fontWeight: '600',
  },
  select: {
    padding: '0.5rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    backgroundColor: 'var(--bg)',
    color: 'var(--fg)',
    fontSize: '0.9rem',
  },
  priceInputs: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  priceInput: {
    width: '100%',
    padding: '0.5rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    backgroundColor: 'var(--bg)',
    color: 'var(--fg)',
    fontSize: '0.85rem',
  },
  mainContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  searchWrapper: {
    position: 'relative',
    flex: '1',
    minWidth: '240px',
  },
  searchIcon: {
    position: 'absolute',
    left: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--subtle)',
  },
  searchInput: {
    width: '100%',
    padding: '0.7rem 0.7rem 0.7rem 2.5rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    backgroundColor: 'var(--surface)',
    color: 'var(--fg)',
    fontSize: '0.95rem',
  },
  sortWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  sortIcon: {
    position: 'absolute',
    left: '12px',
    color: 'var(--subtle)',
    pointerEvents: 'none',
  },
  sortSelect: {
    padding: '0.7rem 1.5rem 0.7rem 2.5rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    backgroundColor: 'var(--surface)',
    color: 'var(--fg)',
    fontSize: '0.95rem',
    cursor: 'pointer',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: '2rem',
  },
  empty: {
    padding: '4rem 2rem',
    textAlign: 'center',
    background: 'var(--surface)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--border)',
    color: 'var(--muted)',
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '1.5rem',
    marginTop: '1rem',
  },
  pageBtn: {
    padding: '0.5rem 1rem',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    backgroundColor: 'var(--surface)',
    color: 'var(--fg)',
    fontSize: '0.9rem',
    transition: 'background-color var(--transition-fast)',
  },
  pageInfo: {
    fontSize: '0.9rem',
    color: 'var(--muted)',
  },
};

export default ProductListPage;
