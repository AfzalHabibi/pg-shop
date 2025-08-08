"use client";

import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";
import Cart from "./Cart";

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const CartSidebar: React.FC<CartSidebarProps> = ({ isOpen, onClose }) => {
  const cartItemsCount = useSelector(
    (state: RootState) => state.cart.items.length
  );

  // Auto-close sidebar when cart becomes empty
  useEffect(() => {
    if (cartItemsCount === 0 && isOpen) {
      onClose();
    }
  }, [cartItemsCount, isOpen, onClose]);

  return (
    <>
      {/* Overlay */}
      <div
        className={`position-fixed top-0 start-0 h-100 main-cart w-100 ${
          isOpen ? "d-block" : "d-none"
        }`}
        style={{
          backgroundColor: "rgba(0,0,0,0.5)",
          zIndex: 1040000000000,
        }}
        onClick={onClose}
      ></div>

      {/* Sidebar */}
      <div
        className={`position-fixed top-0 end-0 h-100 cart-sidebar overflow-auto ${
          isOpen ? "translate-end" : "translate-start"
        }`}
        style={{
          transform: isOpen ? "translateX(0)" : "translateX(100%)",
          zIndex: 1040000000000,
        }}
      >
        {/* Header */}
        <div className="d-flex align-items-center justify-content-between p-3">
          <div className="d-flex align-items-center">
            <button
              className="btn text-black btn-link text-decoration-none p-0 me-2"
              onClick={onClose}
            >
              <i className="fa-solid fa-arrow-left"></i>
            </button>
            <h5 className="mb-0 text-black">Shopping Cart</h5>
          </div>
        </div>

        {/* Cart Component */}
        <div className="px-4 py-3">
          <Cart showGoToShopping={true} onGoToShopping={onClose} />
        </div>
      </div>
    </>
  );
};

export default CartSidebar;
