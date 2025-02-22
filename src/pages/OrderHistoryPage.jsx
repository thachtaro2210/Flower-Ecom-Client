import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi.js';
import * as orderApi from '../api/orderApi.js';
import { formatPrice } from '../utils/formatPrice.js';
import Loader from '../components/common/Loader.jsx';

const OrderHistoryPage = () => {
  const [page, setPage] = useState(1);
  const ordersApiHook = useApi(orderApi.getUserOrders);

  useEffect(() => {
    ordersApiHook.execute({ page, limit: 10 });
  }, [page]);

  const orders = ordersApiHook.data?.orders || [];
  const pagination = ordersApiHook.data?.pagination || { total: 0, page: 1, pages: 1 };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'Đang xử lý';
      case 'confirmed': return 'Đã xác nhận';
      case 'shipping': return 'Đang giao hàng';
      case 'delivered': return 'Thành công';
      case 'cancelled': return 'Đã hủy';
      default: return 'Không rõ';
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

  if (ordersApiHook.loading) return <Loader />;

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Lịch Sử Đơn Hàng</h1>

      {orders.length === 0 ? (
        <div style={styles.empty}>
          <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>Bạn chưa đặt bất kỳ đơn hàng nào.</p>
          <Link to="/products" style={styles.buyBtn}>Mua sắm ngay</Link>
        </div>
      ) : (
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thRow}>
                <th style={styles.th}>Mã đơn hàng</th>
                <th style={styles.th}>Ngày đặt</th>
                <th style={styles.th}>Sản phẩm</th>
                <th style={styles.th}>Tổng tiền</th>
                <th style={styles.th}>Trạng thái</th>
                <th style={styles.th}></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} style={styles.tr}>
                  <td style={styles.td}>#{order._id.slice(-8).toUpperCase()}</td>
                  <td style={styles.td}>{new Date(order.createdAt).toLocaleDateString('vi-VN')}</td>
                  <td style={styles.td}>
                    {order.items[0]?.name}
                    {order.items.length > 1 && ` (+${order.items.length - 1} sản phẩm khác)`}
                  </td>
                  <td style={{ ...styles.td, fontFamily: 'var(--font-mono)', fontWeight: '600' }}>
                    {formatPrice(order.totalAmount)}
                  </td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, backgroundColor: `${getStatusColor(order.status)}15`, color: getStatusColor(order.status) }}>
                      {getStatusText(order.status)}
                    </span>
                  </td>
                  <td style={{ ...styles.td, textAlign: 'right' }}>
                    <Link to={`/orders/${order._id}`} style={styles.detailLink}>
                      Xem chi tiết
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div style={styles.pagination}>
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                style={styles.pageBtn}
              >
                Trước
              </button>
              <span style={styles.pageInfo}>
                Trang {pagination.page} / {pagination.pages}
              </span>
              <button
                disabled={page === pagination.pages}
                onClick={() => setPage((p) => p + 1)}
                style={styles.pageBtn}
              >
                Sau
              </button>
            </div>
          )}
        </div>
      )}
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
  empty: {
    padding: '4rem 2rem',
    textAlign: 'center',
    background: 'var(--surface)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--border)',
  },
  buyBtn: {
    display: 'inline-block',
    backgroundColor: 'var(--primary)',
    color: 'var(--on-control)',
    padding: '0.6rem 1.5rem',
    borderRadius: 'var(--radius-md)',
    fontWeight: '600',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
  },
  thRow: {
    borderBottom: '1px solid var(--border)',
    background: 'var(--surface-muted)',
  },
  th: {
    padding: '1rem',
    textAlign: 'left',
    fontSize: '0.85rem',
    fontWeight: '700',
    color: 'var(--muted)',
  },
  tr: {
    borderBottom: '1px solid var(--border)',
    transition: 'background-color var(--transition-fast)',
    '&:last-child': {
      borderBottom: 'none',
    },
  },
  td: {
    padding: '1rem',
    fontSize: '0.95rem',
  },
  badge: {
    fontSize: '0.8rem',
    fontWeight: '700',
    padding: '0.2rem 0.5rem',
    borderRadius: 'var(--radius-sm)',
  },
  detailLink: {
    color: 'var(--primary)',
    fontWeight: '600',
    fontSize: '0.9rem',
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '1.5rem',
    marginTop: '1.5rem',
  },
  pageBtn: {
    padding: '0.4rem 0.8rem',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    backgroundColor: 'var(--surface)',
    color: 'var(--fg)',
    fontSize: '0.85rem',
  },
  pageInfo: {
    fontSize: '0.85rem',
    color: 'var(--muted)',
  },
};

export default OrderHistoryPage;
