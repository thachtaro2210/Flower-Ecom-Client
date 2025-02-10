import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext.jsx';
import { useForm } from '../hooks/useForm.js';
import { formatPrice } from '../utils/formatPrice.js';
import * as orderApi from '../api/orderApi.js';

const CheckoutPage = () => {
  const { items, subtotal, shippingFee, totalAmount, clearCart } = useCart();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const validate = (vals) => {
    const errs = {};
    if (!vals.fullName) errs.fullName = 'Họ tên người nhận không được để trống';
    if (!vals.phone) errs.phone = 'Số điện thoại nhận hàng không được để trống';
    else if (!/^0\d{9}$/.test(vals.phone)) errs.phone = 'Số điện thoại nhận hàng không hợp lệ';
    if (!vals.fullAddress) errs.fullAddress = 'Địa chỉ chi tiết không được để trống';
    return errs;
  };

  const { values, errors, handleChange, validate: runVal } = useForm(
    {
      fullName: '',
      phone: '',
      fullAddress: '',
      district: '',
      city: '',
      paymentMethod: 'cod',
      note: '',
      deliveryDate: '',
      giftMessage: '',
      deliveryTimeSlot: '',
    },
    validate
  );

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponError('');
    const code = couponInput.toUpperCase().trim();
    if (!code) {
      setCouponError('Vui lòng nhập mã giảm giá');
      return;
    }
    const coupons = {
      'FLOWERNEW': { code: 'FLOWERNEW', type: 'percentage', value: 10, desc: 'Giảm 10%' },
      'XMAS20': { code: 'XMAS20', type: 'percentage', value: 20, desc: 'Giảm 20%' },
      'FREESHIP': { code: 'FREESHIP', type: 'fixed_shipping', value: 0, desc: 'Freeship' },
      'GIFT30K': { code: 'GIFT30K', type: 'fixed', value: 30000, desc: 'Giảm 30.000đ' }
    };
    const found = coupons[code];
    if (found) {
      setAppliedCoupon(found);
      setCouponInput('');
    } else {
      setCouponError('Mã giảm giá không chính xác');
    }
  };

  // Recalculate billing details based on coupons
  let currentShippingFee = shippingFee;
  let discountVal = 0;

  if (appliedCoupon) {
    if (appliedCoupon.type === 'percentage') {
      discountVal = Math.round(subtotal * (appliedCoupon.value / 100));
    } else if (appliedCoupon.type === 'fixed') {
      discountVal = appliedCoupon.value;
    } else if (appliedCoupon.type === 'fixed_shipping') {
      currentShippingFee = 0;
    }
  }

  const currentTotalAmount = Math.max(0, subtotal + currentShippingFee - discountVal);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!runVal()) return;
    if (items.length === 0) {
      setApiError('Giỏ hàng của bạn đang trống');
      return;
    }

    setSubmitting(true);
    setApiError('');

    try {
      const orderPayload = {
        items: items.map((i) => ({ product: i.product, qty: i.qty })),
        shippingAddress: {
          fullName: values.fullName,
          phone: values.phone,
          fullAddress: values.fullAddress,
          district: values.district,
          city: values.city,
        },
        paymentMethod: values.paymentMethod,
        note: values.note,
        deliveryDate: values.deliveryDate ? new Date(values.deliveryDate) : undefined,
        giftMessage: values.giftMessage || undefined,
        deliveryTimeSlot: values.deliveryTimeSlot || undefined,
        couponCode: appliedCoupon ? appliedCoupon.code : undefined,
      };

      const { data } = await orderApi.createOrder(orderPayload);
      if (data && data.success) {
        clearCart();
        
        // If VNPay, redirect to VNPay gateway
        if (values.paymentMethod === 'vnpay' && data.data.paymentUrl) {
          window.location.href = data.data.paymentUrl;
        } else {
          // If COD, redirect to orders screen
          navigate(`/orders/${data.data.order._id}`);
        }
      }
    } catch (err) {
      setApiError(err.response?.data?.message || err.message || 'Đặt hàng thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Thông Tin Đặt Hàng</h1>
      {apiError && <p style={styles.errorBanner}>{apiError}</p>}

      <form onSubmit={handleSubmit} style={styles.layout}>
        {/* Shipping address form info */}
        <div style={styles.formSection}>
          <h3 style={styles.sectionTitle}>Địa chỉ giao hàng</h3>
          
          <div style={styles.gridRow}>
            <div style={styles.group}>
              <label style={styles.label}>Họ tên người nhận</label>
              <input
                type="text"
                name="fullName"
                value={values.fullName}
                onChange={handleChange}
                style={styles.input}
                placeholder="Nguyễn Văn A"
              />
              {errors.fullName && <span style={styles.errorText}>{errors.fullName}</span>}
            </div>

            <div style={styles.group}>
              <label style={styles.label}>Số điện thoại nhận hàng</label>
              <input
                type="text"
                name="phone"
                value={values.phone}
                onChange={handleChange}
                style={styles.input}
                placeholder="0901234567"
              />
              {errors.phone && <span style={styles.errorText}>{errors.phone}</span>}
            </div>
          </div>

          <div style={styles.group}>
            <label style={styles.label}>Địa chỉ giao hàng</label>
            <input
              type="text"
              name="fullAddress"
              value={values.fullAddress}
              onChange={handleChange}
              style={styles.input}
              placeholder="Số nhà, tên đường..."
            />
            {errors.fullAddress && <span style={styles.errorText}>{errors.fullAddress}</span>}
          </div>

          <div style={styles.gridRow}>
            <div style={styles.group}>
              <label style={styles.label}>Quận / Huyện</label>
              <input
                type="text"
                name="district"
                value={values.district}
                onChange={handleChange}
                style={styles.input}
                placeholder="Quận 1"
              />
            </div>
            <div style={styles.group}>
              <label style={styles.label}>Tỉnh / Thành phố</label>
              <input
                type="text"
                name="city"
                value={values.city}
                onChange={handleChange}
                style={styles.input}
                placeholder="Hồ Chí Minh"
              />
            </div>
          </div>

          <h3 style={{ ...styles.sectionTitle, marginTop: '1.5rem' }}>Quà tặng & Giờ giao (Tùy chọn)</h3>
          
          <div style={styles.gridRow}>
            <div style={styles.group}>
              <label style={styles.label}>Ngày giao mong muốn</label>
              <input
                type="date"
                name="deliveryDate"
                value={values.deliveryDate}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            <div style={styles.group}>
              <label style={styles.label}>Khung giờ giao hàng</label>
              <select
                name="deliveryTimeSlot"
                value={values.deliveryTimeSlot}
                onChange={handleChange}
                style={styles.input}
              >
                <option value="">Chọn khung giờ mong muốn</option>
                <option value="Sáng (08:00 - 12:00)">Sáng (08:00 - 12:00)</option>
                <option value="Chiều (13:00 - 17:00)">Chiều (13:00 - 17:00)</option>
                <option value="Tối (17:00 - 20:00)">Tối (17:00 - 20:00)</option>
              </select>
            </div>
          </div>

          <div style={styles.group}>
            <label style={styles.label}>Lời chúc thiệp mừng</label>
            <textarea
              name="giftMessage"
              value={values.giftMessage}
              onChange={handleChange}
              rows="3"
              style={styles.textarea}
              placeholder="Lời chúc mừng sinh nhật, chúc mừng khai trương..."
            ></textarea>
          </div>

          <div style={styles.group}>
            <label style={styles.label}>Ghi chú thêm cho shipper</label>
            <textarea
              name="note"
              value={values.note}
              onChange={handleChange}
              rows="2"
              style={styles.textarea}
              placeholder="Ghi chú thêm nếu có..."
            ></textarea>
          </div>

          <h3 style={{ ...styles.sectionTitle, marginTop: '1.5rem' }}>Phương thức thanh toán</h3>
          <div style={styles.paymentMethods}>
            <label style={values.paymentMethod === 'cod' ? styles.paymentLabelActive : styles.paymentLabel}>
              <input
                type="radio"
                name="paymentMethod"
                value="cod"
                checked={values.paymentMethod === 'cod'}
                onChange={handleChange}
                style={styles.radio}
              />
              <div>
                <strong>Thanh toán khi nhận hàng (COD)</strong>
                <p style={styles.paymentDesc}>Thanh toán bằng tiền mặt khi shipper giao hoa tới nơi.</p>
              </div>
            </label>

            <label style={values.paymentMethod === 'vnpay' ? styles.paymentLabelActive : styles.paymentLabel}>
              <input
                type="radio"
                name="paymentMethod"
                value="vnpay"
                checked={values.paymentMethod === 'vnpay'}
                onChange={handleChange}
                style={styles.radio}
              />
              <div>
                <strong>Thanh toán trực tuyến VNPay</strong>
                <p style={styles.paymentDesc}>Chuyển hướng qua cổng VNPay quét mã QR hoặc thẻ ngân hàng nội địa.</p>
              </div>
            </label>
          </div>
        </div>

        {/* Cart Review Panel */}
        <div style={styles.reviewCard}>
          <h3 style={styles.reviewTitle}>Sản phẩm đã chọn</h3>
          
          <div style={styles.productsList}>
            {items.map((i) => (
              <div key={i.product} style={styles.productItem}>
                <img src={i.image} alt={i.name} style={styles.productImage} />
                <div style={styles.productDetails}>
                  <strong style={styles.productName}>{i.name}</strong>
                  <span style={styles.productQty}>SL: {i.qty} x {formatPrice(i.price)}</span>
                </div>
                <span style={styles.productSubtotal}>{formatPrice(i.price * i.qty)}</span>
              </div>
            ))}
          </div>

          <div style={styles.divider}></div>

          {/* Coupon discount input */}
          <div style={styles.couponBlock}>
            <div style={styles.couponRow}>
              <input
                type="text"
                placeholder="Nhập mã giảm giá"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                style={styles.couponInput}
              />
              <button onClick={handleApplyCoupon} style={styles.couponBtn}>Áp dụng</button>
            </div>
            {couponError && <p style={styles.couponError}>{couponError}</p>}
            {appliedCoupon && (
              <div style={styles.couponSuccessBadge}>
                <span>Đã áp dụng: <strong>{appliedCoupon.code}</strong></span>
                <button onClick={() => setAppliedCoupon(null)} style={styles.removeCouponBtn}>Gỡ</button>
              </div>
            )}
          </div>

          <div style={styles.divider}></div>

          <div style={styles.summaryRow}>
            <span>Tạm tính</span>
            <span style={styles.summaryValue}>{formatPrice(subtotal)}</span>
          </div>

          {discountVal > 0 && (
            <div style={styles.summaryRow}>
              <span style={{ color: 'var(--success)' }}>Giảm giá ({appliedCoupon?.code})</span>
              <span style={{ color: 'var(--success)', fontWeight: '600' }}>-{formatPrice(discountVal)}</span>
            </div>
          )}

          <div style={styles.summaryRow}>
            <span>Phí giao hàng</span>
            <span style={styles.summaryValue}>
              {currentShippingFee === 0 ? 'Miễn phí' : formatPrice(currentShippingFee)}
            </span>
          </div>

          <div style={styles.divider}></div>

          <div style={styles.totalRow}>
            <span>Tổng cộng</span>
            <span style={styles.totalValue}>{formatPrice(currentTotalAmount)}</span>
          </div>

          <button type="submit" disabled={submitting} style={styles.checkoutBtn}>
            {submitting ? 'Đang tạo đơn hàng...' : 'Đặt Hàng Ngay'}
          </button>
        </div>
      </form>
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
    gridTemplateColumns: '1fr 380px',
    gap: '2.5rem',
    alignItems: 'start',
  },
  formSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.2rem',
  },
  sectionTitle: {
    fontSize: '1.2rem',
    borderBottom: '1px solid var(--border)',
    paddingBottom: '0.5rem',
    marginBottom: '0.5rem',
  },
  gridRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
  },
  group: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: 'var(--muted)',
  },
  input: {
    padding: '0.75rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    backgroundColor: 'var(--surface)',
    color: 'var(--fg)',
  },
  textarea: {
    padding: '0.75rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    backgroundColor: 'var(--surface)',
    color: 'var(--fg)',
    resize: 'vertical',
  },
  errorText: {
    color: 'var(--danger)',
    fontSize: '0.8rem',
  },
  errorBanner: {
    padding: '0.75rem',
    backgroundColor: 'var(--danger-soft)',
    color: 'var(--danger)',
    borderRadius: 'var(--radius-md)',
    textAlign: 'center',
    fontWeight: '500',
  },
  paymentMethods: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  paymentLabel: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'flex-start',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '1rem',
    cursor: 'pointer',
    backgroundColor: 'var(--surface)',
    transition: 'border-color var(--transition-fast)',
  },
  paymentLabelActive: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'flex-start',
    border: '2px solid var(--primary)',
    borderRadius: 'var(--radius-lg)',
    padding: '0.95rem 1rem', // Adjust for border size shift
    cursor: 'pointer',
    backgroundColor: 'var(--primary-soft)',
  },
  radio: {
    marginTop: '0.25rem',
  },
  paymentDesc: {
    fontSize: '0.8rem',
    color: 'var(--muted)',
    marginTop: '0.25rem',
  },
  reviewCard: {
    background: 'var(--surface-muted)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.2rem',
    position: 'sticky',
    top: '80px',
  },
  reviewTitle: {
    borderBottom: '1px solid var(--border)',
    paddingBottom: '0.75rem',
  },
  productsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  productItem: {
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'center',
  },
  productImage: {
    width: '50px',
    height: '50px',
    objectFit: 'cover',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border)',
  },
  productDetails: {
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
  },
  productName: {
    fontSize: '0.9rem',
    color: 'var(--fg)',
    lineHeight: '1.3',
  },
  productQty: {
    fontSize: '0.8rem',
    color: 'var(--muted)',
  },
  productSubtotal: {
    fontWeight: '600',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.9rem',
  },
  divider: {
    borderBottom: '1px solid var(--border)',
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
  couponBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  couponRow: {
    display: 'flex',
    gap: '0.5rem',
  },
  couponInput: {
    flexGrow: 1,
    padding: '0.6rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    backgroundColor: 'var(--surface)',
    color: 'var(--fg)',
    fontSize: '0.85rem',
  },
  couponBtn: {
    padding: '0.6rem 1rem',
    backgroundColor: 'var(--fg)',
    color: 'var(--bg)',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.85rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  couponError: {
    color: 'var(--danger)',
    fontSize: '0.8rem',
    marginTop: '0.2rem',
  },
  couponSuccessBadge: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.5rem 0.75rem',
    backgroundColor: 'var(--success-soft)',
    color: 'var(--success)',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.85rem',
  },
  removeCouponBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--danger)',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '0.8rem',
  },
};

export default CheckoutPage;
