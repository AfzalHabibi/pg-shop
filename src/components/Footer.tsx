// src/components/Footer.tsx

import React from "react";
import { Link } from "react-router-dom";

const Footer: React.FC = () => {
  return (
    <section className="footer-section  pt-5">
      <div className="container">
        <div className="row FooterRow text-center">
          {/* Left Column */}
          <div className="col-lg-4 mb-4 mb-lg-0">
            <ul className="footerLink list-unstyled">
              <li>
                <Link to="#" className="nav-link footerText">
                  Clients
                </Link>
              </li>
              <li>
                <Link to="#" className="nav-link footerText">
                  Work
                </Link>
              </li>
              <li>
                <Link to="#" className="nav-link footerText">
                  Experties
                </Link>
              </li>
              <li>
                <Link to="#" className="nav-link footerText">
                  Leadership
                </Link>
              </li>
              <li>
                <Link to="#" className="nav-link footerText">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="#" className="nav-link footerText">
                  Careers
                </Link>
              </li>
            </ul>
          </div>

          {/* Center Column */}
          <div className="col-lg-4 border-start border-end footerLink py-4">
            <div>
              <h1 className="mb-3">PEONY</h1>
            </div>
            <p className="footerText">
              Lorem ipsum dolor sit amet, consectetur adipisci elitetede, sed do
              eiusmod tempor
            </p>
            <div className="my-3">
              <img width="21" src="/images/peony-icon01.png" alt="Peony Icon" />
            </div>
            <div>
              <Link to="#" className="nav-link footerText">
                27 Rue du Aire 60000 Tillé, France
              </Link>
            </div>
            <div>
              <Link to="#" className="nav-link footerText">
                +589 55668 8569 44
              </Link>
            </div>
            <div>
              <Link to="#" className="nav-link footerText">
                peony@qodeinteractive.com
              </Link>
            </div>
          </div>

          {/* Right Column */}
          <div className="col-lg-4 mt-4 mt-lg-0">
            <ul className="footerLink list-unstyled">
              <li>
                <Link to="#" className="nav-link footerText">
                  About
                </Link>
              </li>
              <li>
                <Link to="#" className="nav-link footerText">
                  Certification
                </Link>
              </li>
              <li>
                <Link to="#" className="nav-link footerText">
                  Rewards
                </Link>
              </li>
              <li>
                <Link to="#" className="nav-link footerText">
                  Education
                </Link>
              </li>
              <li>
                <Link to="#" className="nav-link footerText">
                  Retreats
                </Link>
              </li>
              <li>
                <Link to="#" className="nav-link footerText">
                  International
                </Link>
              </li>
              <li>
                <Link to="#" className="nav-link footerText">
                  Specials
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="container-fluid">
        <div className="d-flex align-items-center justify-content-center pt-4 pb-4 footerText">
          © {new Date().getFullYear()} Qode Interactive, All Rights Reserved
        </div>
      </div>
    </section>
  );
};

export default Footer;
