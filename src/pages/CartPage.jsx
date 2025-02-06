import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowLeft, ShoppingBag } from 'lucide-react';
import { useCart } from '../contexts/CartContext.jsx';
import { formatPrice } from '../utils/formatPrice.js';

const CartPage = () => {
  const { items, subtotal, shippingFee, totalAmount, updateQty, removeItem, clearCart } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div style={styles.emptyContainer}>
        <ShoppingBag size={64} style={styles.emptyIcon} />
        <h2>Giỏ Hàng Trống</h2>
        <p style={styles.emptyText}>Hiện chưa có mẫu hoa nào được thêm vào giỏ hàng của bạn.</p>
        <Link to="/products" style={styles.emptyBtn}>
          <ArrowLeft size={16} />
          <span>Mua sắm ngay</span>
        </Link>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Giỏ Hàng Của Bạn</h1>

      <div style={styles.layout}>
        {/* Cart Items List */}
        <div style={styles.listSection}>
          <div style={styles.headerRow}>
            <span>Sản phẩm</span>
            <span style={{ textAlign: 'center' }}>Số lượng</span>
            <span style={{ textAlign: 'right' }}>Tổng cộng</span>
          </div>

          <div style={styles.itemsList}>
            {items.map((item) => (
              <div key={item.product} style={styles.itemCard}>
                <img src={item.image} alt={item.name} style={styles.itemImage} />

                <div style={styles.itemDetails}>
                  <Link to={`/products/${item.product}`} style={styles.itemName}>
                    {item.name}
                  </Link>
                  <span style={styles.itemPrice}>{formatPrice(item.price)}</span>
                </div>

                <div style={styles.qtyControl}>
                  <button onClick={() => updateQty(item.product, item.qty - 1)} style={styles.qtyBtn}>
                    <Minus size={14} />
                  </button>
                  <span style={styles.qtyText}>{item.qty}</span>
                  <button onClick={() => updateQty(item.product, item.qty + 1)} style={styles.qtyBtn}>
                    <Plus size={14} />
                  </button>
                </div>

                <div style={styles.itemTotal}>
                  <span>{formatPrice(item.price * item.qty)}</span>
                </div>

                <button onClick={() => removeItem(item.product)} style={styles.removeBtn} title="Xóa khỏi giỏ hàng">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <div style={styles.actionsRow}>
            <Link to="/products" style={styles.backBtn}>
              <ArrowLeft size={16} />
              <span>Tiếp tục mua sắm</span>
            </Link>
            <button onClick={clearCart} style={styles.clearBtn}>
              Xóa sạch giỏ hàng
            </button>
          </div>
        </div>

        {/* Order Summary Panel */}
        <div style={styles.summaryCard}>
          <h3 style={styles.summaryTitle}>Tóm Tắt Đơn Hàng</h3>

          <div style={styles.summaryRow}>
            <span>Tạm tính</span>
            <span style={styles.summaryValue}>{formatPrice(subtotal)}</span>
          </div>

          <div style={styles.summaryRow}>
            <span>Phí vận chuyển</span>
            <span style={styles.summaryValue}>
              {shippingFee === 0 ? 'Miễn phí' : formatPrice(shippingFee)}
            </span>
          </div>

          {shippingFee > 0 && (
            <p style={styles.freeShipHint}>
              * Mua thêm <strong>{formatPrice(500000 - subtotal)}</strong> để được Miễn Phí Vận Chuyển!
            </p>
          )}

          <div style={styles.divider}></div>

          <div style={styles.totalRow}>
            <span>Tổng cộng</span>
            <span style={styles.totalValue}>{formatPrice(totalAmount)}</span>
          </div>

          <button onClick={() => navigate('/checkout')} style={styles.checkoutBtn}>
            Tiến Hành Thanh Toán
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  title: {
    fontSize: '1.8rem',
    fontWeight: '700',
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: '1fr 360px',
    gap: '2.5rem',
    alignItems: 'start',
  },
  listSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  headerRow: {
    display: 'grid',
    gridTemplateColumns: '2fr 120px 100px 40px',
    gap: '1rem',
    paddingBottom: '0.75rem',
    borderBottom: '1px solid var(--border)',
    color: 'var(--muted)',
    fontSize: '0.85rem',
    fontWeight: '600',
  },
  itemsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  itemCard: {
    display: 'grid',
    gridTemplateColumns: '2fr 120px 100px 40px',
    gap: '1rem',
    alignItems: 'center',
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '1rem',
    boxShadow: 'var(--shadow-sm)',
    transition: 'background-color var(--transition-normal), border-color var(--transition-normal)',
  },
  itemImage: {
    width: '70px',
    height: '70px',
    objectFit: 'cover',
    borderRadius: 'var(--radius-md)',
  },
  itemDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  itemName: {
    fontWeight: '600',
    color: 'var(--fg)',
    fontSize: '0.95rem',
  },
  itemPrice: {
    fontSize: '0.85rem',
    color: 'var(--muted)',
    fontFamily: 'var(--font-mono)',
  },
  qtyControl: {
    display: 'flex',
    alignItems: 'center',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    alignSelf: 'center',
    justifySelf: 'center',
  },
  qtyBtn: {
    background: 'none',
    border: 'none',
    padding: '0.4rem 0.6rem',
    display: 'flex',
  },
  qtyText: {
    padding: '0 0.5rem',
    fontWeight: '600',
    fontSize: '0.9rem',
  },
  itemTotal: {
    textAlign: 'right',
    fontWeight: '600',
    fontFamily: 'var(--font-mono)',
  },
  removeBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--subtle)',
    cursor: 'pointer',
    justifySelf: 'end',
    transition: 'color var(--transition-fast)',
    hover: { color: 'var(--danger)' },
  },
  actionsRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '1.5rem',
  },
  backBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: 'var(--primary)',
    fontWeight: '600',
    fontSize: '0.95rem',
  },
  clearBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--subtle)',
    fontSize: '0.9rem',
    textDecoration: 'underline',
  },
  summaryCard: {
    background: 'var(--surface-muted)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.2rem',
  },
  summaryTitle: {
    borderBottom: '1px solid var(--border)',
    paddingBottom: '0.75rem',
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.95rem',
  },
  summaryValue: {
    fontWeight: '600',
    fontFamily: 'var(--font-mono)',
  },
  freeShipHint: {
    fontSize: '0.8rem',
    color: 'var(--muted)',
    marginTop: '-0.5rem',
  },
  divider: {
    borderBottom: '1px solid var(--border)',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  totalValue: {
    fontSize: '1.4rem',
    color: 'var(--primary)',
    fontWeight: '700',
    fontFamily: 'var(--font-mono)',
  },
  checkoutBtn: {
    width: '100%',
    padding: '0.8rem',
    backgroundColor: 'var(--primary)',
    color: 'var(--on-control)',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    fontSize: '1rem',
    fontWeight: '600',
    boxShadow: 'var(--shadow-md)',
    transition: 'background-color var(--transition-fast)',
  },
  emptyContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '1rem',
    minHeight: '50vh',
    textAlign: 'center',
  },
  emptyIcon: {
    color: 'var(--subtle)',
  },
  emptyText: {
    color: 'var(--muted)',
    maxWidth: '350px',
  },
  emptyBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: 'var(--primary)',
    color: 'var(--on-control)',
    padding: '0.75rem 1.5rem',
    borderRadius: 'var(--radius-md)',
    fontWeight: '600',
  },
};

export default CartPage;
