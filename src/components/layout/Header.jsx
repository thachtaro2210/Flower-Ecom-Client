import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flower, ShoppingBag, Sun, Moon, LogOut, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useCart } from '../../contexts/CartContext.jsx';
import { useTheme } from '../../contexts/ThemeContext.jsx';
import styles from './Header.module.css';

const Header = () => {
  const { user, logoutUser, isAuthenticated } = useAuth();
  const { cartCount } = useCart();
  const { darkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutUser();
    navigate('/login');
  };

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link to="/" className={styles.logo}>
          <Flower size={28} strokeWidth={2} />
          <span>Flower Ecom</span>
        </Link>

        <nav className={styles.nav}>
          <Link to="/" className={styles.navLink}>Trang Chủ</Link>
          <Link to="/products" className={styles.navLink}>Sản Phẩm</Link>
        </nav>

        <div className={styles.actions}>
          {/* Theme Toggle */}
          <button onClick={toggleTheme} className={styles.btn} title="Đổi giao diện">
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Cart Icon */}
          <Link to="/cart" className={`${styles.btn} styles.cartContainer`} title="Giỏ hàng">
            <ShoppingBag size={20} />
            {cartCount > 0 && <span className={styles.cartBadge}>{cartCount}</span>}
          </Link>

          {/* Auth State */}
          {isAuthenticated ? (
            <>
              <Link to="/orders" className={styles.btn} title={`Xin chào ${user?.name}`}>
                <User size={20} />
              </Link>
              <button onClick={handleLogout} className={styles.btn} title="Đăng xuất">
                <LogOut size={20} />
              </button>
            </>
          ) : (
            <Link to="/login" className={styles.authBtn}>
              Đăng Nhập
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
