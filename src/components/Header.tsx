"use client";
import { useLocation, useNavigate } from "react-router-dom";
import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../redux/store";
import CartSidebar from "./CartSidebar";
import { ShoppingCart } from "lucide-react";
import SearchModal from "./SearchModal";
import ThemeToggle from "./ui/ThemeToggle";
import { useEffect, useRef } from "react";
import { fetchWishlistCount, fetchWishlist } from "../redux/slices/wishlistSlice";

const Header: React.FC = () => {
  // Helper to check if a link is active
  const isActiveLink = (path: string, options?: { startsWith?: boolean }) => {
    if (options?.startsWith) {
      return location.pathname.startsWith(path);
    }
    return location.pathname === path;
  };
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, userInformation, logout } = useAuth();
  const [currentProfileImage, setCurrentProfileImage] = useState<string>("");
  const isAboutPage =
    location.pathname === "/about-us" ||
    location.pathname === "/contact" ||
    location.pathname === "/return";

  const isShopOrBlogPage =
    location.pathname.startsWith("/shop") ||
    location.pathname.startsWith("/profile") ||
    location.pathname.startsWith("/blog") ||
    location.pathname.startsWith("/event") ||
    location.pathname.startsWith("/checkout/cart");

  const [isScrolled, setIsScrolled] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);

  const cartItemsCount = useSelector(
    (state: RootState) => state.cart.items.length
  );
  const wishlistItemsCount = useSelector(
    (state: RootState) => state.wishlist.count
  );
  const user = useMemo(() => {
    return userInformation() as any;
  }, [userInformation]);

  useEffect(() => {
    const imageUrl = user?.profileImage?.url || "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSLU5_eUUGBfxfxRd4IquPiEwLbt4E_6RYMw&s";
    setCurrentProfileImage(imageUrl);
  }, [user?.id]);
  // Auto-close cart sidebar when cart becomes empty
  useEffect(() => {
    if (cartItemsCount === 0 && isCartOpen) {
      setIsCartOpen(false);
    }
  }, [cartItemsCount, isCartOpen]);

  // Handle cart button click - only open if cart has items
  const handleCartClick = () => {
    if (cartItemsCount > 0) {
      setIsCartOpen(true);
    }
  };

  // Handle wishlist navigation
  const handleWishlistClick = () => {
    if (isAuthenticated) {
      // Navigate to profile page and let it handle setting the wishlist section
      navigate('/profile?section=wishlist');
    } else {
      navigate('/auth/login');
    }
  };

  // Fetch wishlist count when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user?.id) {
      dispatch(fetchWishlistCount(user.id));
      dispatch(fetchWishlist(user.id));
    }
  }, [dispatch, isAuthenticated, user?.id]);

  const brandRef = useRef<HTMLAnchorElement | null>(null);
  useEffect(() => {
    const updateLogoPosition = () => {
      if (isAboutPage || isShopOrBlogPage) {
        brandRef.current?.classList.remove("center-");
        return;
      }

      if (window.innerWidth >= 992) {
        brandRef.current?.classList.add("center-logo");
      } else {
        brandRef.current?.classList.remove("center-logo");
      }
    };

    updateLogoPosition();
    window.addEventListener("resize", updateLogoPosition);

    return () => {
      window.removeEventListener("resize", updateLogoPosition);
    };
  }, [isAboutPage, isShopOrBlogPage]);

  useEffect(() => {
    const navbar = document.querySelector(".navbar");
    const scrollThreshold = 600;

    const handleScroll = () => {
      if (!navbar) return;

      if (window.scrollY > scrollThreshold) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled");
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);
  useEffect(() => {
    if (!isAboutPage) return;

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 600);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Initial run

    return () => window.removeEventListener("scroll", handleScroll);
  }, [isAboutPage]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <>
      <nav
        className={`navbar navbar-expand-lg navBar ${isAboutPage
          ? isScrolled
            ? "scrolled"
            : "about-top"
          : isShopOrBlogPage
            ? isScrolled
              ? "scrolled"
              : "shop-top"
            : "default-nav"
          }`}
      >
        <div className="container-fluid">
            <Link
            ref={brandRef}
            className="d-flex align-items-center navbar-brand brand-center gap-2"
            to="/"
            style={{
              textDecoration: "none",
              color: "inherit",
              // padding: "0.25rem 1rem",
              borderRadius: "12px",
              // transition: "box-shadow 0.2s, background 0.2s",
              // boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
              // background: "rgba(255,255,255,0.85)",
              backdropFilter: "blur(2px)",
              minWidth: 0,
            }}
            >
            <img
              src="/images/logos/parisian_gypsy_transaparent_2.PNG"
              alt="Parisian Gypsy logo"
              style={{
              height: "55px",
              width: "55px",
              objectFit: "contain",
              borderRadius: "50%",
              boxShadow: "0 2px 8px rgba(0,0,0,0.10)",
              border: "1px solid #e0c3a3",
              marginRight: "10px",
              }}
              loading="eager"
            />
            <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
              <span
              style={{
                fontWeight: 700,
                fontSize: "1.35rem",
                letterSpacing: "1px",
                color: "#b48a78",
              }}
              >
              Parisian
              </span>
              <span
              style={{
                fontWeight: 400,
                fontSize: "1.1rem",
                color: "#7c5c4a",
                letterSpacing: "0.5px",
                marginTop: "px",
              }}
              >
              Gypsy
              </span>
            </div>
            </Link>

          <button
            className="navbar-toggler toggle-btn"
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
          >
            <i className={`bi ${isMenuOpen ? "bi-x-lg" : "bi-list"}`}></i>
          </button>

          <div
            className={`collapse navbar-collapse ${isMenuOpen ? "show" : ""}`}
            id="navbarContent"
          >
            <div className="navbar-nav me-auto">
                <Link
                  className={`nav-link${isActiveLink('/') ? ' active' : ''}`}
                  to="/"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Home
                </Link>
                <Link
                  className={`nav-link${isActiveLink('/about-us') ? ' active' : ''}`}
                  to="/about-us"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Our Story
                </Link>
                <Link
                  className={`nav-link${isActiveLink('/shop', { startsWith: true }) ? ' active' : ''}`}
                  to="/shop"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Shop
                </Link>
                {/* <Link
                  className={`nav-link${isActiveLink('/blog', { startsWith: true }) ? ' active' : ''}`}
                  to="/blog"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Blog
                </Link> */}
                <Link
                  className={`nav-link${isActiveLink('/events') ? ' active' : ''}`}
                  to="/events"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Events
                </Link>
                <Link
                  className={`nav-link${isActiveLink('/contact') ? ' active' : ''}`}
                  to="/contact"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Contact us
                </Link>
            </div>

            <div className="navbar-nav ms-auto d-flex align-items-center gap-3 shopping-icons">
              <div className="shopping-items d-flex align-items-center gap-3">
                <div className="position-relative">
                <button
                  onClick={handleWishlistClick}
                  className="nav-link bg-transparent border-0"
                >
                  <span
                    className={isAboutPage && !isScrolled ? "text-white" : ""}
                  >
                    <i className="bi bi-heart me-1" style={{ fontSize: '20px' }}></i>
                  </span>
                  {wishlistItemsCount > 0 && (
                    <span className="cart-badge">{wishlistItemsCount}</span>
                  )}
                </button>
              </div>

              <div className="position-relative">
                <button
                  onClick={handleCartClick}
                  className={`nav-link bg-transparent border-0 ${cartItemsCount === 0 ? 'disabled-cart' : ''}`}
                  disabled={cartItemsCount === 0}
                  style={{
                    opacity: cartItemsCount === 0 ? 0.5 : 1,
                    cursor: cartItemsCount === 0 ? 'not-allowed' : 'pointer'
                  }}
                >
                  <span
                    className={isAboutPage && !isScrolled ? "text-white" : ""}
                  >
                    <ShoppingCart />
                  </span>
                  {cartItemsCount > 0 && (
                    <span className="cart-badge">{cartItemsCount}</span>
                  )}
                </button>
              </div>

              {/* Theme Toggle */}
              <div className="position-relative">
                <ThemeToggle 
                  size="md"
                  className={isAboutPage && !isScrolled ? "theme-toggle-about" : ""}
                />
              </div>

              {/* <button
                className="nav-link bg-transparent border-0"
                onClick={() => setShowSearchModal(true)}
              >
                <i
                  className={`bi bi-search fs-5 ${isAboutPage && !isScrolled ? "text-white" : ""
                    }`}
                />
              </button> */}
              </div>

              <li className="nav-item">
                {isAuthenticated ? (
                  <div className="d-flex align-items-center">
                    <Link className="nav-link" to="/profile">
                      <img
                        src={currentProfileImage}
                        alt="User Avatar"
                        className="user-avatar"
                        style={{ width: "36px", height: "36px", borderRadius: "50%", border: "2px solid #ccc" ,objectFit: "cover" }}
                      />
                    </Link>
                    <Link
                      className="nav-link login-btn"
                      to="/auth/login"
                      onClick={logout}
                    >
                      <i className="fa-solid fa-sign-out-alt"></i>
                    </Link>
                  </div>
                ) : (
                  <Link className="nav-link login-btn" to="/auth/login">
                    <i className="fa fa-user"></i>
                    {/* Login */}
                  </Link>
                )}
              </li>
            </div>
          </div>
        </div>
      </nav>

      <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <SearchModal
        show={showSearchModal}
        onClose={() => setShowSearchModal(false)}
      />
    </>
  );
};

export default Header;
