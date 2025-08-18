import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { RootState } from "../redux/store";
import { updateQuantity, removeFromCart } from "../redux/slices/cartSlice";
import { useAuth } from "../context/AuthContext";
import { Trash } from "lucide-react";
import { toast } from "react-toastify";
import Swal from "sweetalert2"; // Import SweetAlert2
import "../styles/global.css";
import "sweetalert2/dist/sweetalert2.min.css"; // Import SweetAlert2 styles

interface CartProps {
  showGoToShopping?: boolean;
  onGoToShopping?: () => void;
  onCheckItem?: (id: number, checked: boolean) => void;
  selectedItems?: number[];
}

const Cart: React.FC<CartProps> = ({
  showGoToShopping = true,
  onGoToShopping,
  onCheckItem,
  selectedItems = [],
}) => {
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleCheckItem = (id: number, checked: boolean) => {
    if (onCheckItem) {
      onCheckItem(id, checked);
    }
  };

  const handleQuantityChange = (
    id: number,
    type: "increment" | "decrement"
  ) => {
    const item = cartItems.find((item) => item.id === id);
    if (item) {
      const newQuantity =
        type === "increment"
          ? item.quantity + 1
          : Math.max(1, item.quantity - 1);
      dispatch(updateQuantity({ id, quantity: newQuantity }));
    }
  };
  console.log("Cart Items:50", cartItems);
  const handleDelete = (id: number) => {
    // Get current theme colors from CSS variables
    const isDarkTheme = document.documentElement.classList.contains('dark-theme');
    const confirmColor = getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim();
    const cancelColor = getComputedStyle(document.documentElement).getPropertyValue('--color-secondary').trim();
    const bgColor = getComputedStyle(document.documentElement).getPropertyValue('--bg-primary').trim();
    const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim();

    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: confirmColor || (isDarkTheme ? "#a67519" : "#18534b"),
      cancelButtonColor: cancelColor || (isDarkTheme ? "#6b5b47" : "#819570"),
      confirmButtonText: "Yes, delete it!",
      background: bgColor || (isDarkTheme ? "#1a1a1a" : "#f8f8f8"),
      color: textColor || (isDarkTheme ? "#ffffff" : "#000000"),
    }).then((result) => {
      if (result.isConfirmed) {
        dispatch(removeFromCart(id)); // Dispatch the delete action
        toast.success("Item Deleted Successfully from Cart."); // Show success toast
      }
    });
  };

  const handleGoToShopping = () => {
    if (!isAuthenticated) {
      navigate("/auth/login", { state: { redirectTo: "/checkout/cart" } });
      return;
    }

    if (onGoToShopping) {
      onGoToShopping();
    }
    navigate("/checkout/cart");
  };

  return (
    <React.Fragment>
      {cartItems.length === 0 ? (
        <div className="text-center py-5">
          <div className="mb-3">
            <i className="bi bi-cart3 fs-1 custom-text-primary"></i>
          </div>
          <h5 className="custom-text-primary mb-3">Your cart is empty</h5>
          <p className="custom-text-primary mb-4">Add some items to get started!</p>
          {showGoToShopping && (
            <button
              className="login-button cart px-4 py-2"
              onClick={() => {
                if (onGoToShopping) onGoToShopping();
                navigate("/shop");
              }}
            >
              Continue Shopping
            </button>
          )}
        </div>
      ) : (
        <React.Fragment>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Product Info</th>
                <th scope="col">Quantity</th>
                <th scope="col" colSpan={2}>
                  Price
                </th>
                {!showGoToShopping && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {cartItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="d-flex align-items-center gap-3 pro-info py-2">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="img-fluid m-0"
                        style={{ width: "60px", height: "60px", objectFit: "cover" }}
                      />
                      <span>{item.name}</span>
                    </div>
                  </td>
                  <td className="align-middle">
                    <div className="d-flex align-items-Contact Numbernter justify-content-center">
                      <button
                        className="cart-plus-btn"
                        onClick={() => handleQuantityChange(item.id, "decrement")}
                        disabled={item.quantity <= 1}
                      >
                        <i className="fa-solid fa-minus small"></i>
                      </button>
                      <span className="cart-numbering">{item.quantity}</span>
                      <button
                        className="cart-plus-btn"
                        onClick={() => handleQuantityChange(item.id, "increment")}
                      >
                        <i className="fa-solid fa-plus small"></i>
                      </button>
                    </div>
                  </td>
                  <td className="align-middle">
                    USD{" "}
                    {(
                      (item.price - (item.discount || 0)) *
                      item.quantity
                    ).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="align-middle" colSpan={2}>
                    <button
                      className="btn text-danger"
                      onClick={() => handleDelete(item.id)}
                    >
                      <Trash size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {cartItems.length > 0 && showGoToShopping && (
                <tr className="border-0">
                  <td className="pt-5 border-0 align-middle">
                    <button
                      className="login-button cart w-100 py-2"
                      onClick={handleGoToShopping}
                    >
                      Shop Now
                    </button>
                  </td>
                  <td className="pt-5 border-0 align-middle">
                    <span className="ms-2">{cartItems.length} Items</span>
                  </td>
                  <td className="pt-5 border-0 align-middle" colSpan={2}>
                    <span>
                      Rs
                      {cartItems
                        .reduce(
                          (total, item) =>
                            total +
                            (item.price - (item.discount || 0)) * item.quantity,
                          0
                        )
                        .toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {/* Coupon and Update Panel */}
          <div className="mt-4 p-3 border rounded bg-light">
            <div className="row align-items-center">
              <div className="col-md-6">
                <div className="d-flex gap-2">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter coupon code"
                    style={{ maxWidth: "200px" }}
                  />
                  <button className="btn btn-outline-primary">
                    Apply Coupon
                  </button>
                </div>
              </div>
              <div className="col-md-6 text-md-end mt-2 mt-md-0">
                <button className="btn btn-secondary">
                  Update Cart
                </button>
              </div>
            </div>
          </div>
        </React.Fragment>
      )}
    </React.Fragment>
  );
};

export default Cart;
