"use client"

import type React from "react"
import { useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import CartSidebar from "./CartSidebar"
import { useSelector } from "react-redux"
import { RootState } from "../redux/store"
import { ShoppingCart } from "lucide-react"

interface HeaderProps {
  headerBgColor: string;
  borderBottomColor?: string;
}

const Header: React.FC<HeaderProps> = ({ headerBgColor, borderBottomColor }) => {
  const { isAuthenticated, logout } = useAuth()
  const [isCartOpen, setIsCartOpen] = useState(false)
  const cartItemsCount = useSelector((state: RootState) => state.cart.items.length) // Get cart item count

  const toggleCart = () => {
    setIsCartOpen(!isCartOpen)
  }

  return (
    <>
      <header className="header px-5" style={{ backgroundColor: headerBgColor}}>
        <nav className="navbar navbar-expand-lg navbar-dark py-3" style={{ borderBottom: "1px solid "+borderBottomColor }} >
          <div className="container-fluid">
            <Link className="navbar-brand" to="/">
              <img src="/images/Website-Header.png" alt="Website Logo" height="40" />
            </Link>
            <button
              className="navbar-toggler"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#navbarNavDropdown"
              aria-controls="navbarNavDropdown"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <span className="navbar-toggler-icon"></span>
            </button>

            <div className="collapse navbar-collapse gap-5" id="navbarNavDropdown">
              <ul className="navbar-nav me-auto ms-auto mb-2 mb-lg-0">
                <li className="nav-item">
                  <Link className="nav-link" to="/drones">
                    Drones
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/parts">
                    Parts
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/about-us">
                    About Us
                  </Link>
                </li>
              </ul>

              <ul className="navbar-nav d-flex align-items-center gap-1">
              {cartItemsCount > 0 && (
                <li className="nav-item position-relative">
                  <button
                    className="nav-link border-0 bg-transparent"
                    onClick={toggleCart}
                    style={{ color: "var(--text-color)" }}
                  >
                    <ShoppingCart className="step-icon" stroke="currentColor" fill="none" />
                    {cartItemsCount > 0 && (
                      <span
                        className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                        style={{ fontSize: "0.75rem" }}
                      >
                        {cartItemsCount}
                      </span>
                    )}
                  </button>
                </li>
                )}
                <li className="nav-item">
                  {isAuthenticated ? (
                    <div className="d-flex gap-2">
                      <Link className="nav-link" to="/profile" style={{ color: "var(--text-color)" }}>
                        <i className="fa-solid fa-user"></i>
                      </Link>
                      <Link className="nav-link" to="/auth/login" onClick={logout} style={{ color: "var(--text-color)" }}>
                        <i className="fa-solid fa-sign-out-alt"></i>
                      </Link>
                    </div>
                  ) : (
                    <Link className="nav-link" to="/auth/login" style={{ color: "var(--text-color)" }}>
                      <i className="fa-regular fa-user"></i>
                    </Link>
                  )}
                </li>
                {/* <li className="nav-item ms-4">
                  <Link
                    to="/"
                    className="btn-custom">
                    Shop Now
                  </Link>
                </li> */}
              </ul>
            </div>
          </div>
        </nav>
      </header>

      <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  )
}

export default Header
