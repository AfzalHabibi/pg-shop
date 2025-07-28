
import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../Header';
import Footer from '../Footer';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../redux/store';
import { populateCartItemsFromLocalStorage } from '../../redux/slices/cartSlice';

// Define the props interface for the Header component
interface HeaderProps {
  headerBgColor: string;
  borderBottomColor: string;
}

const Layout: React.FC = () => {
  // Check if the page is product-detail
  const location = useLocation();
  const isProductDetailPage = location.pathname.includes('product-detail');
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    function scrollToTop() {
      window.scrollTo(0, 0);
    }
    scrollToTop();
    dispatch(populateCartItemsFromLocalStorage());
  }, [location, dispatch]);

  return (
    <>
      <Header
        // headerBgColor={isProductDetailPage ? '#2727278a' : 'var(--background-color)'}
        // borderBottomColor={isProductDetailPage ? 'transparent' : '#4C4C4C'}
      />
      <div>
        <Outlet />
      </div>
      <Footer />
    </>
  );
};

export default Layout;