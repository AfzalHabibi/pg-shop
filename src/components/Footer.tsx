// src/components/Footer.tsx

import React from "react";
import { Link } from "react-router-dom";

const Footer: React.FC = () => {
  return (
    <section className="footer-section  pt-5">
      <div className="container">
        <div className="row FooterRow text-center">
          {/* Left Column: Shop Categories */}
          <div className="col-lg-4 mb-4 mb-lg-0">
            <ul className="footerLink list-unstyled">
              <li>
                <Link to="/shop" className="nav-link footerText">Apparel</Link>
              </li>
              <li>
                <Link to="/shop" className="nav-link footerText">Smudge</Link>
              </li>
              <li>
                <Link to="/shop" className="nav-link footerText">Jewelry</Link>
              </li>
              <li>
                <Link to="/shop" className="nav-link footerText">Accessories</Link>
              </li>
              <li>
                <Link to="/shop" className="nav-link footerText">Paper &amp; Stationery</Link>
              </li>
              <li>
                <Link to="/shop" className="nav-link footerText">Novelty</Link>
              </li>
            </ul>
          </div>

          {/* Center Column */}
          <div className="col-lg-4 border-start border-end footerLink py-4">
            <div>
              <h1 className="mb-3">Parisian Gypsy</h1>
            </div>
            <p className="footerText">
              Free-spirited goods for everyday magic. Expressive apparel, ritual
              smudge supplies, handcrafted jewelry, accessories, paper goods, and
              novelty items.
            </p>
            <div className="my-3">
              <img width="21" src="/images/peony-icon01.png" alt="Parisian Gypsy Icon" />
            </div>
            <div>
              <span className="nav-link footerText">Pamela Ferrel-Sirhindi
                609 Saint Andrews Dr
                Kansas City MO, 64145, USA</span>
            </div>
            <div>
              <a href="tel:+1 816 520 8808" className="nav-link footerText">
                +1 816 520 8808
              </a>
            </div>
            {/* <div>
              <a
                href="https://parisiangypsy.com"
                target="_blank"
                rel="noopener noreferrer"
                className="nav-link footerText"
              >
                parisiangypsy.com
              </a>
            </div> */}
            <div>
              <a href="mailto:psirhindi@gmail.com" className="nav-link footerText">
                psirhindi@gmail.com
              </a>
            </div>
          </div>

          {/* Right Column: Help & Info */}
          <div className="col-lg-4 mt-4 mt-lg-0">
            <ul className="footerLink list-unstyled">
              <li>
                <Link to="/about-us" className="nav-link footerText">About</Link>
              </li>
              <li>
                <Link to="/contact" className="nav-link footerText">Contact</Link>
              </li>
              {/* <li>
                <Link to="/return" className="nav-link footerText">Shipping &amp; Returns</Link>
              </li> */}
              {/* <li>
                <Link to="#" className="nav-link footerText">Gift Cards</Link>
              </li> */}
              {/* <li>
                <Link to="#" className="nav-link footerText">Wholesale</Link>
              </li> */}
              <li>
                <Link to="/faqs" className="nav-link footerText">FAQs</Link>
              </li>
              {/* <li>
                <Link to="#" className="nav-link footerText">Careers</Link>
              </li> */}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="container-fluid">
        <div className="d-flex align-items-center justify-content-center pt-4 pb-4 footerText">
          © {new Date().getFullYear()} Parisian Gypsy All Rights Reserved
        </div>
      </div>
    </section>
  );
};

export default Footer;
