import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, CreditCard, ClipboardList } from 'lucide-react';
import { useApi } from '../hooks/useApi.js';
import * as orderApi from '../api/orderApi.js';
import { formatPrice } from '../utils/formatPrice.js';
import Loader from '../components/common/Loader.jsx';

const OrderDetailPage = () => {
  const { id } = useParams();
  const orderApiHook = useApi(orderApi.getOrderById);

  useEffect(() => {
    orderApiHook.execute(id);
  }, [id]);

  const order = orderApiHook.data?.order;

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'Đang xử lý';
      case 'confirmed': return 'Đã xác nhận';
      case 'shipping': return 'Đang giao hàng';
      case 'delivered': return 'Đã giao thành công';
      case 'cancelled': return 'Đã hủy đơn';
      default: return 'Không xác định';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'var(--warning)';
      case 'confirmed': return 'var(--primary)';
      case 'shipping': return 'var(--accent)';
      case 'delivered': return 'var(--success)';
      case 'cancelled': return 'var(--danger)';
      default: return 'var(--subtle)';
    }
  };

  const getPaymentStatusText = (status) => {
    switch (status) {
      case 'pending': return 'Chờ thanh toán';
      case 'paid': return 'Đã thanh toán';
      case 'refunded': return 'Đã hoàn tiền';
      default: return 'Không xác định';
    }
  };

  if (orderApiHook.loading) return <Loader />;
  if (!order) return <div style={{ textAlign: 'center', padding: '4rem' }}>Không tìm thấy thông tin đơn hàng này.</div>;

  return (
    <div style={styles.container}>
      {/* Back link */}
      <div style={styles.header}>
        <Link to="/orders" style={styles.backBtn}>
          <ArrowLeft size={16} />
          <span>Quay lại lịch sử đơn hàng</span>
        </Link>
        <h1 style={styles.title}>Chi Tiết Đơn Hàng #{order._id.slice(-8).toUpperCase()}</h1>
      </div>

      {/* Stepper progress tracker */}
      <div style={styles.card}>
        <h3 style={{ ...styles.cardTitle, borderBottom: 'none', marginBottom: '1.5rem' }}>Theo dõi đơn hàng</h3>
        {order.status !== 'cancelled' ? (
          <div style={styles.stepperContainer}>
            <div style={styles.stepper}>
              <div style={{ ...styles.step, ...styles.stepActive }}>
                <div style={styles.stepCircle}>1</div>
                <span style={styles.stepLabel}>Đã đặt đơn</span>
              </div>
              <div style={{ ...styles.stepLine, ...((['confirmed', 'shipping', 'delivered'].includes(order.status)) ? styles.stepLineActive : {}) }}></div>
              
              <div style={{ ...styles.step, ...((['confirmed', 'shipping', 'delivered'].includes(order.status)) ? styles.stepActive : {}) }}>
                <div style={styles.stepCircle}>2</div>
                <span style={styles.stepLabel}>Đã xác nhận</span>
              </div>
              <div style={{ ...styles.stepLine, ...((['shipping', 'delivered'].includes(order.status)) ? styles.stepLineActive : {}) }}></div>
              
              <div style={{ ...styles.step, ...((['shipping', 'delivered'].includes(order.status)) ? styles.stepActive : {}) }}>
                <div style={styles.stepCircle}>3</div>
                <span style={styles.stepLabel}>Đang giao hàng</span>
              </div>
              <div style={{ ...styles.stepLine, ...((['delivered'].includes(order.status)) ? styles.stepLineActive : {}) }}></div>
              
              <div style={{ ...styles.step, ...((['delivered'].includes(order.status)) ? styles.stepActive : {}) }}>
                <div style={styles.stepCircle}>4</div>
                <span style={styles.stepLabel}>Đã giao hàng</span>
              </div>
            </div>
          </div>
        ) : (
          <div style={styles.cancelledBanner}>
            Đơn hàng đã bị hủy bỏ.
          </div>
        )}
      </div>

      <div style={styles.layout}>
        {/* Main Details */}
        <div style={styles.mainCol}>
          {/* Order Status Bar */}
          <div style={styles.card}>
            <div style={styles.statusRow}>
              <div style={styles.statusItem}>
                <Clock size={20} style={{ color: getStatusColor(order.status) }} />
                <div>
                  <h4 style={styles.statusTitle}>Trạng thái giao hàng</h4>
                  <span style={{ ...styles.statusBadge, backgroundColor: `${getStatusColor(order.status)}20`, color: getStatusColor(order.status) }}>
                    {getStatusText(order.status)}
                  </span>
                </div>
              </div>

              <div style={styles.statusItem}>
                <CreditCard size={20} style={{ color: order.paymentStatus === 'paid' ? 'var(--success)' : 'var(--warning)' }} />
                <div>
                  <h4 style={styles.statusTitle}>Trạng thái thanh toán</h4>
                  <span style={{ ...styles.statusBadge, backgroundColor: order.paymentStatus === 'paid' ? 'var(--success)20' : 'var(--warning)20', color: order.paymentStatus === 'paid' ? 'var(--success)' : 'var(--warning)' }}>
                    {getPaymentStatusText(order.paymentStatus)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Ordered Products List */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Sản phẩm đặt mua</h3>
            <div style={styles.productsList}>
              {order.items.map((item) => (
                <div key={item.product} style={styles.productItem}>
                  <img src={item.image} alt={item.name} style={styles.productImage} />
                  <div style={styles.productDetails}>
                    <strong style={styles.productName}>{item.name}</strong>
                    <span style={styles.productPrice}>Đơn giá: {formatPrice(item.price)}</span>
                  </div>
                  <div style={styles.productQty}>
                    SL: {item.qty}
                  </div>
                  <span style={styles.productSubtotal}>{formatPrice(item.price * item.qty)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Info Panels */}
        <div style={styles.sidebar}>
          {/* Shipping Address Panel */}
          <div style={styles.card}>
            <h4 style={styles.sidebarSectionTitle}>
              <MapPin size={18} />
              <span>Địa chỉ nhận hàng</span>
            </h4>
            <div style={styles.infoBlock}>
              <strong>{order.shippingAddress.fullName}</strong>
              <p style={styles.infoText}>{order.shippingAddress.phone}</p>
              <p style={styles.infoText}>
                {order.shippingAddress.fullAddress}
                {order.shippingAddress.district && `, ${order.shippingAddress.district}`}
                {order.shippingAddress.city && `, ${order.shippingAddress.city}`}
              </p>
              {order.deliveryDate && (
                <p style={{ ...styles.infoText, marginTop: '0.5rem', fontSize: '0.85rem' }}>
                  📅 Ngày giao mong muốn: <strong>{new Date(order.deliveryDate).toLocaleDateString('vi-VN')}</strong>
                </p>
              )}
            </div>
          </div>

          {/* Greeting Note Panel */}
          {(order.giftMessage || order.deliveryTimeSlot) && (
            <div style={styles.card}>
              <h4 style={styles.sidebarSectionTitle}>
                <span>Quà tặng & Giờ giao</span>
              </h4>
              <div style={styles.infoBlock}>
                {order.deliveryTimeSlot && (
                  <p style={{ ...styles.infoText, fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                    🕒 Khung giờ giao: <strong>{order.deliveryTimeSlot}</strong>
                  </p>
                )}
                {order.giftMessage && (
                  <div style={styles.giftMessageCard}>
                    <span style={styles.giftMessageTitle}>💌 Lời chúc thiệp:</span>
                    <p style={styles.giftMessageText}>"{order.giftMessage}"</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Billing Calculation Summary */}
          <div style={styles.card}>
            <h4 style={styles.sidebarSectionTitle}>
              <ClipboardList size={18} />
              <span>Thông tin thanh toán</span>
            </h4>
            
            <div style={styles.paymentSummary}>
              <div style={styles.sumRow}>
                <span>Tạm tính:</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div style={styles.sumRow}>
                  <span style={{ color: 'var(--success)' }}>Giảm giá ({order.couponCode}):</span>
                  <span style={{ color: 'var(--success)', fontWeight: '600' }}>-{formatPrice(order.discountAmount)}</span>
                </div>
              )}
              <div style={styles.sumRow}>
                <span>Phí vận chuyển:</span>
                <span>{order.shippingFee === 0 ? 'Miễn phí' : formatPrice(order.shippingFee)}</span>
              </div>
              <div style={styles.divider}></div>
              <div style={styles.totalRow}>
                <span>Tổng cộng:</span>
                <span style={styles.totalVal}>{formatPrice(order.totalAmount)}</span>
              </div>
              <div style={styles.paymentType}>
                Phương thức: <strong>{order.paymentMethod === 'cod' ? 'COD (Tiền mặt)' : 'VNPay Online'}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  header: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  backBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: 'var(--primary)',
    fontWeight: '600',
    fontSize: '0.9rem',
  },
  title: {
    fontSize: '1.8rem',
    fontWeight: '700',
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: '1fr 340px',
    gap: '1.5rem',
    alignItems: 'start',
  },
  mainCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  sidebar: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  card: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '1.5rem',
    boxShadow: 'var(--shadow-sm)',
    transition: 'background-color var(--transition-normal), border-color var(--transition-normal)',
  },
  cardTitle: {
    fontSize: '1.1rem',
    marginBottom: '1rem',
    borderBottom: '1px solid var(--border)',
    paddingBottom: '0.5rem',
  },
  statusRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1.5rem',
  },
  statusItem: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'flex-start',
  },
  statusTitle: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: 'var(--muted)',
    marginBottom: '0.25rem',
  },
  statusBadge: {
    display: 'inline-block',
    fontSize: '0.8rem',
    fontWeight: '700',
    padding: '0.2rem 0.6rem',
    borderRadius: 'var(--radius-sm)',
  },
  productsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  productItem: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'center',
    paddingBottom: '1rem',
    borderBottom: '1px solid var(--surface-muted)',
    '&:last-child': {
      borderBottom: 'none',
      paddingBottom: 0,
    },
  },
  productImage: {
    width: '60px',
    height: '60px',
    objectFit: 'cover',
    borderRadius: 'var(--radius-sm)',
  },
  productDetails: {
    flexGrow: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  productName: {
    fontSize: '0.95rem',
  },
  productPrice: {
    fontSize: '0.8rem',
    color: 'var(--muted)',
    fontFamily: 'var(--font-mono)',
  },
  productQty: {
    fontSize: '0.9rem',
    color: 'var(--muted)',
    padding: '0 1rem',
  },
  productSubtotal: {
    fontWeight: '600',
    fontFamily: 'var(--font-mono)',
    textAlign: 'right',
  },
  sidebarSectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '1rem',
    borderBottom: '1px solid var(--border)',
    paddingBottom: '0.5rem',
    marginBottom: '0.75rem',
  },
  infoBlock: {
    fontSize: '0.95rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  infoText: {
    color: 'var(--muted)',
  },
  paymentSummary: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.6rem',
    fontSize: '0.9rem',
  },
  sumRow: {
    display: 'flex',
    justifyContent: 'space-between',
  },
  divider: {
    borderBottom: '1px solid var(--border)',
    margin: '0.25rem 0',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    fontWeight: '700',
  },
  totalVal: {
    color: 'var(--primary)',
    fontSize: '1.2rem',
    fontFamily: 'var(--font-mono)',
  },
  paymentType: {
    marginTop: '0.5rem',
    fontSize: '0.85rem',
    color: 'var(--muted)',
    textAlign: 'center',
  },
  stepperContainer: {
    padding: '0.5rem 0',
  },
  stepper: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  step: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem',
    zIndex: 1,
  },
  stepCircle: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    backgroundColor: 'var(--border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.85rem',
    fontWeight: '700',
    color: 'var(--muted)',
    transition: 'background-color var(--transition-normal), color var(--transition-normal)',
  },
  stepLabel: {
    fontSize: '0.8rem',
    fontWeight: '600',
    color: 'var(--muted)',
  },
  stepActive: {
    '& $stepCircle': {
      backgroundColor: 'var(--primary)',
      color: 'var(--on-control)',
    },
    '& $stepLabel': {
      color: 'var(--fg)',
    },
  },
  stepLine: {
    flexGrow: 1,
    height: '2px',
    backgroundColor: 'var(--border)',
    margin: '0 0.5rem',
    marginTop: '-1.5rem',
    transition: 'background-color var(--transition-normal)',
  },
  stepLineActive: {
    backgroundColor: 'var(--primary)',
  },
  cancelledBanner: {
    padding: '0.8rem',
    backgroundColor: 'var(--danger-soft)',
    color: 'var(--danger)',
    borderRadius: 'var(--radius-md)',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: '0.95rem',
  },
  giftMessageCard: {
    padding: '0.75rem',
    backgroundColor: 'var(--surface-muted)',
    border: '1px dashed var(--border)',
    borderRadius: 'var(--radius-md)',
    marginTop: '0.5rem',
  },
  giftMessageTitle: {
    fontSize: '0.85rem',
    fontWeight: '700',
    color: 'var(--primary)',
    display: 'block',
    marginBottom: '0.25rem',
  },
  giftMessageText: {
    fontSize: '0.85rem',
    fontStyle: 'italic',
    color: 'var(--fg)',
    lineHeight: '1.4',
  },
};

// Override step styles since React Inline Styles do not support nested class references
styles.stepActive = {
  ...styles.stepActive,
  stepCircle: {
    ...styles.stepCircle,
    backgroundColor: 'var(--primary)',
    color: 'var(--on-control)',
  },
  stepLabel: {
    ...styles.stepLabel,
    color: 'var(--fg)',
    fontWeight: '700',
  }
};

export default OrderDetailPage;
