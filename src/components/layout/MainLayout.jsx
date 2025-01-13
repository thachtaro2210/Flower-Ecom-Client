import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';

const MainLayout = () => {
  return (
    <>
      <Header />
      <main style={styles.main}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
};

const styles = {
  main: {
    flex: '1 0 auto',
    width: '100%',
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem 1.5rem',
  },
};

export default MainLayout;
