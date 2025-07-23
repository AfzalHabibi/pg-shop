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
} from "../redux/slices/wishlistSlice";
import { addToCart } from "../redux/slices/cartSlice";
import Loader from "../components/ui/Loader";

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
    const getProductImage = (item: any) => {
        if (item.variant?.variantImages && item.variant.variantImages.length > 0) {
            return item.variant.variantImages[0].url;
        }
        if (item.variant?.media && item.variant.media.length > 0) {
            return item.variant.media[0].url;
        }
        if (item.variant?.images) {
            const images = Array.isArray(item.variant.images)
                ? item.variant.images
                : JSON.parse(item.variant.images || "[]");
            if (images.length > 0) {
                return typeof images[0] === "string" ? images[0] : images[0].url;
            }
        }
        if (item.productImage) {
            return item.productImage;
        }
        return "/images/04-product-01.jpg";
    };

    // Helper function to get product name
    const getProductName = (item: any) => {
        return (
            item.variant?.name ||
            item.variant?.product?.name ||
            item.productName ||
            "Product"
        );
    };

    // Helper function to get product price
    const getProductPrice = (item: any) => {
        return item.variant?.price || item.variantPrice || 0;
    };

    // Helper function to get original price
    const getOriginalPrice = (item: any) => {
        return (
            item.variant?.originalPrice ||
            item.variant?.compareAtPrice ||
            item.variant?.price ||
            item.variantPrice ||
            0
        );
    };

    // Handle remove from wishlist
    const handleRemoveFromWishlist = async (item: any) => {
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
    const handleAddToCart = (item: any) => {
        if (!item.variant) {
            toast.error("Product variant not available");
            return;
        }

        // Check stock availability
        if ((item.variant.countInStock || 0) <= 0) {
            toast.error("Product is out of stock");
            return;
        }

        const cartItem = {
            id: item.variant.id || item.variantId || 0,
            productId: item.variant.product?.id || 0,
            variantId: item.variant.id || item.variantId || 0,
            name: getProductName(item),
            price: getProductPrice(item),
            originalPrice: getOriginalPrice(item),
            sku: item?.variant?.sku || item.variantSku,
            quantity: 1,
            image: getProductImage(item),
            type: "product",
            maxQuantity: item.variant.countInStock || 0,
            attributes: item.variant.attributes,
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
                        <div className="row">
                            <table className="table cart-table">
                                <thead>
                                    <tr>
                                        <th scope="col">Image </th>
                                        <th scope="col">Name</th>
                                        <th scope="col">SKU</th>
                                        <th scope="col">Price</th>
                                        <th scope="col">Description</th>
                                        <th scope="col">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {wishlistItems.map((item: any) => (
                                        <tr key={item.id || item.variantId}>
                                            <td>
                                                <div className="d-flex align-items-center gap-3 pro-info">
                                                    <img
                                                        src={getProductImage(item)}
                                                        alt={getProductName(item)}
                                                        className="img-fluid m-0"
                                                        style={{ width: "60px", height: "60px", objectFit: "cover" }}
                                                    />
                                                    <span>{item.name}</span>
                                                </div>
                                            </td>
                                            <td className="align-middle">
                                                {getProductName(item)}
                                            </td>
                                            <td className="align-middle">
                                                {item?.variant?.sku}
                                            </td>
                                             <td className="align-middle">
                                                <span className="fw-bold text-white fs-5">
                                                    ${getProductPrice(item)}
                                                </span>
                                                {getOriginalPrice(item) > getProductPrice(item) && (
                                                    <span className="text-muted text-decoration-line-through ms-2">
                                                        ${getOriginalPrice(item)}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="align-middle">
                                                {item.variant?.product?.description && (
                                                    <p className="card-text text-muted small">
                                                        {item.variant.product.description.substring(0, 100)}
                                                        {item.variant.product.description.length > 100 && "..."}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="align-middle">
                                                <button
                                                    className="btn btn-custom flex-fill"
                                                    onClick={() => handleAddToCart(item)}
                                                >
                                                    <i className="bi bi-cart-plus me-2"></i>
                                                    Add to Cart
                                                </button>
                                                <Link
                                                    to={`/shop-detail/${item.variant?.product?.id || item.variant?.id}`}
                                                    className="btn btn-outline-light"
                                                    title="View Details"
                                                >
                                                    <i className="bi bi-eye"></i>
                                                </Link>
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
