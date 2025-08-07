import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { RootState, AppDispatch } from "../redux/store";
import { useAuth } from "../context/AuthContext";
import {
    fetchWishlist,
    removeFromWishlist,
    removeFromWishlistByVariant,
    WishlistItem,
} from "../redux/slices/wishlistSlice";
import { addToCart } from "../redux/slices/cartSlice";
import Loader from "../components/ui/CustomLoader";

const Wishlist: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { userInformation, isAuthenticated } = useAuth();
    const { items: wishlistItems, loading, error } = useSelector(
        (state: RootState) => state.wishlist
    );

    const user = userInformation() as any;

    useEffect(() => {
        if (isAuthenticated && user?.id) {
            dispatch(fetchWishlist(user.id));
        }
    }, [dispatch, isAuthenticated, user?.id]);

    // Helper function to get product image
    const getProductImage = (item: WishlistItem) => {
        if (item.variant?.variantImages && item.variant.variantImages.length > 0) {
            return item.variant.variantImages[0].url;
        }
        return "/images/04-product-01.jpg";
    };

    // Helper function to get product name
    const getProductName = (item: WishlistItem) => {
        return item.variant?.name || item.productName || "Product";
    };

    // Helper function to get product price
    const getProductPrice = (item: WishlistItem) => {
        return item.variant?.price || item.variantPrice || 0;
    };

    // Helper function to get original price
    const getOriginalPrice = (item: WishlistItem) => {
        return item.variant?.originalPrice || item.variant?.price || item.variantPrice || 0;
    };

    // Handle remove from wishlist
    const handleRemoveFromWishlist = async (item: WishlistItem) => {
        try {
            if (item.id) {
                await dispatch(removeFromWishlist(item.id)).unwrap();
            } else if (item.variantId) {
                await dispatch(removeFromWishlistByVariant(item.variantId)).unwrap();
            }
            toast.success("Item removed from wishlist!");
        } catch (error: any) {
            toast.error(error.message || "Failed to remove item from wishlist");
        }
    };

    // Handle add to cart
    const handleAddToCart = (item: WishlistItem) => {
        if (!item.variant) {
            toast.error("Product variant not available");
            return;
        }

        const cartItem = {
            id: item.variant.id || item.variantId || 0,
            productId: item.variant.product?.id || 0,
            variantId: item.variant.id || item.variantId || 0,
            name: getProductName(item),
            price: getProductPrice(item),
            originalPrice: getOriginalPrice(item),
            sku: item.variant.sku || item.variantSku,
            quantity: 1,
            image: getProductImage(item),
            type: "product",
            maxQuantity: 100, // Default since countInStock is not in the new interface
            attributes: {},
        };

        dispatch(addToCart(cartItem));
        toast.success(`${getProductName(item)} added to cart!`);
    };

    if (!isAuthenticated) {
        return (
            <div className="container py-5">
                <div className="row justify-content-center">
                    <div className="col-md-6 text-center">
                        <h2 className="mb-4">Please Login</h2>
                        <p className="mb-4">You need to be logged in to view your wishlist.</p>
                        <Link to="/auth/login" className="btn btn-custom">
                            Login
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (loading) {
        return <Loader />;
    }

    if (error) {
        return (
            <div className="container py-5">
                <div className="alert alert-danger" role="alert">
                    Error loading wishlist: {error}
                </div>
            </div>
        );
    }

    return (
        <div className="container py-5">
            <div className="row">
                <div className="col-12">
                    <h2 className="mb-4 text-white">My Wishlist</h2>

                    {wishlistItems.length === 0 ? (
                        <div className="text-center py-5">
                            <i className="bi bi-heart fs-1 text-muted mb-3"></i>
                            <h4 className="text-white mb-3">Your wishlist is empty</h4>
                            <p className="text-muted mb-4">
                                Browse our products and add items to your wishlist
                            </p>
                            <Link to="/shop" className="btn btn-custom">
                                Continue Shopping
                            </Link>
                        </div>
                    ) : (
                        <div className="row py-50">
                            <table className="table cart-table">
                                <thead>
                                    <tr>
                                        <th scope="col">Image </th>
                                        <th scope="col">Name</th>
                                        <th scope="col">SKU</th>
                                        <th scope="col">Price</th>
                                        <th scope="col">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {wishlistItems.map((item: WishlistItem) => (
                                        <tr key={item.id || item.variantId}>
                                            <td>
                                                <div className="d-flex align-items-center gap-3 pro-info">
                                                    <img
                                                        src={getProductImage(item)}
                                                        alt={getProductName(item)}
                                                        className="img-fluid m-0"
                                                        style={{ width: "60px", height: "60px", objectFit: "cover" }}
                                                    />
                                                </div>
                                            </td>
                                            <td className="align-middle">
                                                {getProductName(item)}
                                                 <p className="card-text text-muted small">
                                                    {(item.variant?.detailDescription && item.variant.detailDescription.length > 30)
                                                        ? item.variant.detailDescription.slice(0, 30) + "..."
                                                        : item.variant?.detailDescription || "-"}
                                                </p>
                                            </td>
                                            <td className="align-middle">
                                                {item.variant?.sku || item.variantSku}
                                            </td>
                                             <td className="align-middle">
                                                <span className="fw-bold fs-5">
                                                    USD {getProductPrice(item)}
                                                </span>
                                                {getOriginalPrice(item) > getProductPrice(item) && (
                                                    <span className="text-muted text-decoration-line-through ms-2">
                                                        USD {getOriginalPrice(item)}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="align-middle">
                                                <div className="d-flex gap-2">
                                                    <button
                                                        className="btn btn-custom"
                                                        onClick={() => handleAddToCart(item)}
                                                    >
                                                        <i className="bi bi-cart-plus me-2"></i>
                                                        Add to Cart
                                                    </button>
                                                    <Link
                                                        to={`/shop-detail/${item.variant?.product?.id || item.variantId}`}
                                                        className="btn btn-outline-light"
                                                        title="View Details"
                                                    >
                                                        <i className="bi bi-eye"></i>
                                                    </Link>
                                                    <button
                                                        className="btn btn-outline-danger"
                                                        onClick={() => handleRemoveFromWishlist(item)}
                                                        title="Remove from Wishlist"
                                                    >
                                                        <i className="bi bi-trash"></i>
                                                    </button>
                                                </div>
                                            </td>
                                           
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Wishlist;
