import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, ShoppingBag, ArrowRight } from 'lucide-react';
import * as orderApi from '../api/orderApi.js';
import Loader from '../components/common/Loader.jsx';

const VNPayReturnPage = () => {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState('');
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        const queryParams = searchParams.toString();
        const { data } = await orderApi.verifyVNPayReturn(queryParams);
        
        const responseCode = searchParams.get('vnp_ResponseCode');
        const txnRef = searchParams.get('vnp_TxnRef');
        setOrderId(txnRef || '');

        if (responseCode === '00') {
          setSuccess(true);
          setMessage('Giao dịch thanh toán qua VNPay của bạn đã thành công!');
        } else {
          setSuccess(false);
          setMessage(`Giao dịch thất bại hoặc đã bị hủy (Mã lỗi: ${responseCode})`);
        }
      } catch (err) {
        setSuccess(false);
        setMessage('Xảy ra lỗi trong quá trình xác thực giao dịch.');
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [searchParams]);

  if (loading) {
    return (
      <div style={styles.centerContainer}>
        <Loader />
        <p>Đang xử lý kết quả thanh toán từ VNPay...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {success ? (
          <CheckCircle2 size={64} style={styles.successIcon} />
        ) : (
          <XCircle size={64} style={styles.errorIcon} />
        )}

        <h2 style={styles.title}>
          {success ? 'Thanh Toán Thành Công!' : 'Thanh Toán Thất Bại'}
        </h2>
        <p style={styles.message}>{message}</p>

        {orderId && (
          <p style={styles.txnRef}>
            Mã đơn hàng: <strong>{orderId}</strong>
          </p>
        )}

        <div style={styles.actions}>
          {success && orderId ? (
            <Link to={`/orders/${orderId}`} style={styles.primaryBtn}>
              <span>Xem chi tiết đơn hàng</span>
              <ArrowRight size={16} />
            </Link>
          ) : (
            <Link to="/cart" style={styles.primaryBtn}>
              <span>Quay lại giỏ hàng</span>
              <ArrowRight size={16} />
            </Link>
          )}

          <Link to="/" style={styles.secondaryBtn}>
            Quay về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '60vh',
    padding: '2rem 1rem',
  },
  centerContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    gap: '1rem',
    color: 'var(--muted)',
  },
  card: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '3rem 2rem',
    maxWidth: '500px',
    width: '100%',
    textAlign: 'center',
    boxShadow: 'var(--shadow-md)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1.5rem',
  },
  successIcon: {
    color: 'var(--success)',
  },
  errorIcon: {
    color: 'var(--danger)',
  },
  title: {
    fontSize: '1.6rem',
    fontWeight: '750',
    color: 'var(--fg)',
  },
  message: {
    color: 'var(--muted)',
    fontSize: '1rem',
    lineHeight: '1.6',
  },
  txnRef: {
    fontSize: '0.9rem',
    color: 'var(--subtle)',
    background: 'var(--surface-muted)',
    padding: '0.5rem 1rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
  },
  actions: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    gap: '0.75rem',
    marginTop: '1rem',
  },
  primaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    backgroundColor: 'var(--primary)',
    color: 'var(--on-control)',
    padding: '0.8rem',
    borderRadius: 'var(--radius-md)',
    fontWeight: '600',
    boxShadow: 'var(--shadow-md)',
  },
  secondaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid var(--border)',
    backgroundColor: 'var(--surface)',
    color: 'var(--fg)',
    padding: '0.8rem',
    borderRadius: 'var(--radius-md)',
    fontWeight: '600',
  },
};

export default VNPayReturnPage;
