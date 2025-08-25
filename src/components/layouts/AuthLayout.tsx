import React from "react";
import { Link, Outlet } from "react-router-dom";
import "../../styles/auth.css"; // Import your CSS file for styling

const Layout: React.FC = () => {
  return (
    <>
      <div className="login-page vh-100 container-fluid">
        <div className="row h-100">
          <div className="col-lg-6 left-section">
            <div className="w-600px">
              <Link to="/" className="back-homepage-icon">
                <i className="fas fa-arrow-left"></i>
              </Link>
              <img
                src="/images/logos/parisian_gypsy_transaparent_2.PNG"
                alt="Voyager Logo"
                className="login-logo"
              />
            </div>
          </div>
          <div className="col-lg-6 right-section">
            <div className="w-600px">
              <Outlet />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Layout;
