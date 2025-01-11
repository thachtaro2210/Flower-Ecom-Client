import React from 'react';

const Footer = () => {
  return (
    <footer style={styles.footer}>
      <div style={styles.container}>
        <div>
          <h4 style={styles.brand}>Flower Ecom</h4>
          <p style={styles.text}>Mang hương sắc thiên nhiên đến không gian sống của bạn.</p>
        </div>
        <div style={styles.copyright}>
          © {new Date().getFullYear()} Flower Ecom. Earthy Warm Design Palette. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

const styles = {
  footer: {
    backgroundColor: 'var(--surface-muted)',
    borderTop: '1px solid var(--border)',
    padding: '2rem 1rem',
    marginTop: 'auto',
    transition: 'background-color var(--transition-normal)',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1rem',
    textAlign: 'center',
  },
  brand: {
    color: 'var(--primary)',
    fontSize: '1.25rem',
  },
  text: {
    color: 'var(--muted)',
    fontSize: '0.9rem',
    maxWidth: '400px',
  },
  copyright: {
    color: 'var(--subtle)',
    fontSize: '0.8rem',
  },
};

export default Footer;
