import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useForm } from '../hooks/useForm.js';
import * as authApi from '../api/authApi.js';

const RegisterPage = () => {
  const { loginUser } = useAuth();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = (vals) => {
    const errs = {};
    if (!vals.name) errs.name = 'Tên không được để trống';
    if (!vals.email) errs.email = 'Email không được để trống';
    else if (!/^\S+@\S+\.\S+$/.test(vals.email)) errs.email = 'Email không hợp lệ';
    
    if (!vals.password) errs.password = 'Mật khẩu không được để trống';
    else if (vals.password.length < 6) errs.password = 'Mật khẩu phải tối thiểu 6 ký tự';
    
    if (vals.phone && !/^0\d{9}$/.test(vals.phone)) {
      errs.phone = 'Số điện thoại không hợp lệ (nhập 10 chữ số bắt đầu bằng 0)';
    }
    return errs;
  };

  const { values, errors, handleChange, validate: runVal } = useForm(
    { name: '', email: '', password: '', phone: '' },
    validate
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!runVal()) return;

    setSubmitting(true);
    setApiError('');
    try {
      const { data } = await authApi.register(values);
      if (data && data.success) {
        loginUser(data.data.user, data.data.accessToken);
        navigate('/');
      }
    } catch (err) {
      setApiError(err.response?.data?.message || err.message || 'Đăng ký thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <h2 style={styles.title}>Đăng Ký Tài Khoản</h2>
        {apiError && <p style={styles.errorBanner}>{apiError}</p>}

        <div style={styles.group}>
          <label style={styles.label}>Họ và tên</label>
          <input
            type="text"
            name="name"
            value={values.name}
            onChange={handleChange}
            style={styles.input}
            placeholder="Nguyễn Văn A"
          />
          {errors.name && <span style={styles.errorText}>{errors.name}</span>}
        </div>

        <div style={styles.group}>
          <label style={styles.label}>Email</label>
          <input
            type="email"
            name="email"
            value={values.email}
            onChange={handleChange}
            style={styles.input}
            placeholder="example@flowerecom.com"
          />
          {errors.email && <span style={styles.errorText}>{errors.email}</span>}
        </div>

        <div style={styles.group}>
          <label style={styles.label}>Số điện thoại</label>
          <input
            type="text"
            name="phone"
            value={values.phone}
            onChange={handleChange}
            style={styles.input}
            placeholder="0912345678"
          />
          {errors.phone && <span style={styles.errorText}>{errors.phone}</span>}
        </div>

        <div style={styles.group}>
          <label style={styles.label}>Mật khẩu</label>
          <input
            type="password"
            name="password"
            value={values.password}
            onChange={handleChange}
            style={styles.input}
            placeholder="••••••"
          />
          {errors.password && <span style={styles.errorText}>{errors.password}</span>}
        </div>

        <button type="submit" disabled={submitting} style={styles.btn}>
          {submitting ? 'Đang xử lý...' : 'Đăng Ký'}
        </button>

        <p style={styles.footerText}>
          Đã có tài khoản? <Link to="/login" style={styles.link}>Đăng nhập</Link>
        </p>
      </form>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '65vh',
  },
  form: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '2rem',
    width: '100%',
    maxWidth: '400px',
    boxShadow: 'var(--shadow-md)',
  },
  title: {
    textAlign: 'center',
    marginBottom: '1.5rem',
    color: 'var(--fg)',
  },
  group: {
    marginBottom: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  label: {
    fontSize: '0.9rem',
    fontWeight: '500',
    color: 'var(--muted)',
  },
  input: {
    padding: '0.75rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    backgroundColor: 'var(--bg)',
    color: 'var(--fg)',
    fontSize: '0.95rem',
  },
  errorBanner: {
    padding: '0.5rem',
    background: 'var(--danger-soft)',
    color: 'var(--danger)',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.85rem',
    marginBottom: '1rem',
    textAlign: 'center',
  },
  errorText: {
    color: 'var(--danger)',
    fontSize: '0.8rem',
  },
  btn: {
    width: '100%',
    padding: '0.75rem',
    backgroundColor: 'var(--primary)',
    color: 'var(--on-control)',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    fontSize: '1rem',
    fontWeight: '600',
    marginTop: '0.5rem',
  },
  footerText: {
    textAlign: 'center',
    fontSize: '0.9rem',
    color: 'var(--muted)',
    marginTop: '1.5rem',
  },
  link: {
    color: 'var(--primary)',
    fontWeight: '500',
  },
};

export default RegisterPage;
