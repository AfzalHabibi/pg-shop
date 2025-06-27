// src/components/Footer.tsx

import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="footer bg-black py-100 pb-2">
      <div className="container px-0">
        <div className="footer-banner">
          <div className="banner-content">
            <h4 className="text-white">Do You need any Help?</h4>
            <p className="fs-14 mb-0">We will provide detailed information about our products, services and top projects.</p>
          </div>
          <div className="banner-button">
            <Link to="/">
              Send <i className="fa-solid fa-arrow-right org-text-color"></i>
            </Link>
          </div>
        </div>
        <div className="row">
          <div className="col-md-8 col-12 d-flex flex-wrap">
            <div className="col-md-4 col-6 mb-3">
              <h5 className="fs-16 fw-bold">Company</h5>
              <ul className="footer-links">
                <li><Link to="/">About Us </Link></li>
                <li><Link to="/">Features</Link></li>
                <li><Link to="/">User Guid </Link></li>
              </ul>
            </div>
            <div className="col-md-4 col-6 mb-3">
              <h5 className="fs-16 fw-bold">Help</h5>
              <ul className="footer-links">
                <li><Link to="/">Contact Us</Link></li>
                <li><Link to="/">Faqs </Link></li>
                <li><Link to="/">User Guide </Link></li>
              </ul>
            </div>
            <div className="col-md-4 col-6 mb-3">
              <h5 className="fs-16 fw-bold">Info</h5>
              <ul className="footer-links">
                <li><Link to="/">About Us </Link></li>
                <li><Link to="/">Products</Link></li>
                <li><Link to="/">Accessories </Link></li>
              </ul>
            </div>
          </div>
          <div className="col-md-4 col-12">
            <ul className="footer-links text-md-end text-center">
              <li><Link to="/">+92 123 456 789 1</Link></li>
              <li><Link to="/">voyager-support@logics-ai.com</Link></li>
              <li className='mt-3'>
                {/* Add your social media links here */}
                <div className="social-links d-flex justify-content-md-end justify-content-center gap-3">
                  <Link to="/" className="social-link">
                    <i className="fa-brands fa-facebook-f"></i>
                  </Link>
                  <Link to="/" className="social-link">
                    <i className="fa-brands fa-twitter"></i>
                  </Link>
                  <Link to="/" className="social-link">
                    <i className="fa-brands fa-linkedin-in"></i>
                  </Link>
                  <Link to="/" className="social-link">
                    <i className="fa-brands fa-instagram"></i>
                  </Link>
                  <Link to="/" className="social-link">
                    <i className="fa-brands fa-pinterest"></i>
                  </Link>
                </div>
              </li>
            </ul>
          </div>
        </div>
        <hr />
        <div className="row">
          <p className="text-center">&copy; {new Date().getFullYear()} — Copyright <Link className="company-link" to="/"> Voyager</Link>
          , All rights reserved
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
