import React, { useState, useEffect, useMemo } from "react";
import { Link, useParams, useNavigate, useLocation } from "react-router-dom";
import { Container } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { RootState, AppDispatch } from "../redux/store";
import { fetchProductById, fetchProducts } from "../redux/slices/productSlice";
import { addToCart } from "../redux/slices/cartSlice";
import { createReview } from "../redux/slices/reviewSlice";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../hooks/useWishlist";
import Loader from "../components/ui/Loader";

// Add styles for hiding scrollbar
const thumbnailContainerStyle = `
  #thumbnail-container::-webkit-scrollbar {
    display: none;
  }
`;

const ShopDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  
  const { selectedProduct: product, selectedProductLoading: loading, selectedProductError: error, products } = useSelector((state: RootState) => state.products);
  const { isAuthenticated } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();
  
  const [mainImage, setMainImage] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [popupImage, setPopupImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  
  // Review form state
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewPros, setReviewPros] = useState("");
  const [reviewCons, setReviewCons] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Fetch product data when component mounts or id changes
  useEffect(() => {
    if (id) {
      dispatch(fetchProductById(parseInt(id)));
    }
    // Also fetch all products for related products section
    dispatch(fetchProducts({}));
  }, [dispatch, id]);

  // Set default variant and main image when product loads
  useEffect(() => {
    if (product) {
      if (product.variants && product.variants.length > 0) {
        const defaultVariant = product.variants.find(v => v.isDefault) || product.variants[0];
        setSelectedVariant(defaultVariant);
        
        // Set main image from variant or product
        const variantImages = defaultVariant.variantImages || defaultVariant.images;
        if (variantImages && variantImages.length > 0) {
          setMainImage(Array.isArray(variantImages) ? variantImages[0].url || variantImages[0] : variantImages);
        } else {
          setMainImage("/images/shop-img-01.jpg"); // fallback
        }
      } else {
        // If no variants, create a default variant from product data
        const defaultVariant = {
          id: product.id,
          name: product.name,
          price: product.minPrice || 0,
          originalPrice: product.maxPrice || product.minPrice || 0,
          sku: product.sku,
          countInStock: 999, // Default stock if not specified
          images: [],
          variantImages: []
        };
        setSelectedVariant(defaultVariant);
        setMainImage("/images/shop-img-01.jpg"); // fallback
      }
    }
  }, [product]);

  // Handle scroll to review form when redirected from login
  useEffect(() => {
    if (location.state?.scrollToReviews) {
      const timer = setTimeout(() => {
        const reviewElement = document.getElementById('review-form-section');
        if (reviewElement) {
          reviewElement.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [location.state]);

  // Calculate average rating from reviews
  const averageRating = useMemo(() => {
    if (!product?.reviews || product.reviews.length === 0) return 0;
    const total = product.reviews.reduce((sum, review) => sum + (review.rating || 0), 0);
    return Number((total / product.reviews.length).toFixed(1));
  }, [product?.reviews]);

  // Get all available images for thumbnails
  const allImages = useMemo(() => {
    if (!selectedVariant) return ["/images/shop-img-01.jpg"]; // fallback image
    
    const variantImages = selectedVariant.variantImages || selectedVariant.images || [];
    const imageUrls = Array.isArray(variantImages) 
      ? variantImages.map((img: any) => img.url || img).filter(Boolean)
      : variantImages ? [variantImages] : [];
    
    // If no images found, return fallback
    return imageUrls.length > 0 ? imageUrls : ["/images/shop-img-01.jpg"];
  }, [selectedVariant]);

  // Get related products (same brand, excluding current product)
  const relatedProducts = useMemo(() => {
    if (!product || !products || !product.brandId) return [];
    
    // Filter products with same brand, excluding current product
    const sameBrandProducts = products.filter((p: any) => 
      p.brandId === product.brandId && 
      p.id !== product.id &&
      p.variants && 
      p.variants.length > 0 &&
      p.variants.some((variant: any) => 
        variant.status === "ACTIVE" &&
        variant.isVisible !== false &&
        (variant.countInStock !== undefined ? variant.countInStock >= 0 : true)
      )
    );
    
    // Return first 4 related products
    return sameBrandProducts.slice(0, 4);
  }, [product, products]);

  // Get product price
  const getProductPrice = () => {
    if (!selectedVariant) return { price: 0, originalPrice: 0 };
    return {
      price: selectedVariant.price || 0,
      originalPrice: selectedVariant.originalPrice || selectedVariant.compareAtPrice || selectedVariant.price || 0
    };
  };

  const { price, originalPrice } = getProductPrice();
  const hasDiscount = originalPrice > price;

  const handleStarClick = (value: number) => setRating(value);
  const handleStarMouseOver = (value: number) => setHoverRating(value);
  const handleStarMouseOut = () => setHoverRating(0);

  const handleImageClick = (imageUrl: string) => {
    setMainImage(imageUrl);
  };

  const handlePopup = (src: string) => {
    setPopupImage(src);
    setShowPopup(true);
  };

  const closePopup = () => setShowPopup(false);

  const increaseQty = () => {
    const maxStock = selectedVariant?.countInStock;
    if (maxStock && maxStock > 0 && quantity >= maxStock) {
      toast.warning(`Maximum available quantity is ${maxStock}`);
      return;
    }
    setQuantity((prev) => prev + 1);
  };

  const decreaseQty = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

  const handleAddToCart = () => {
    if (!product) {
      toast.error("Product information not available.");
      return;
    }

    if (!selectedVariant) {
      toast.error("Please select a product variant.");
      return;
    }

    // Check stock availability
    if (selectedVariant.countInStock !== undefined && selectedVariant.countInStock !== null && selectedVariant.countInStock < quantity) {
      toast.error("Insufficient stock available.");
      return;
    }

    dispatch(
      addToCart({
        id: selectedVariant.id || product.id || Date.now(), // fallback ID
        productId: product.id,
        variantId: selectedVariant.id,
        name: selectedVariant.name || product.name || 'Unknown Product',
        price: price,
        discount: hasDiscount ? originalPrice - price : 0,
        type: "product",
        quantity: quantity,
        image: mainImage || "/images/shop-img-01.jpg",
        sku: selectedVariant.sku || product.sku || '',
      })
    );
    toast.success(`${selectedVariant.name || product.name} has been added to the cart!`);
  };

  const buyNow = () => {
    handleAddToCart();
    navigate("/checkout/cart");
  };

  const handleWishlistToggle = () => {
    if (!selectedVariant) {
      toast.error("Please select a variant");
      return;
    }
    toggleWishlist(selectedVariant.id);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <i
        key={index}
        className={`bi ${index < Math.floor(rating) ? "bi-star-fill" : "bi-star"}`}
      ></i>
    ));
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      toast.error("Please login to submit a review.");
      navigate("/auth/login", { state: { redirectTo: `/shop-detail/${id}`, scrollTo: 'reviews' } });
      return;
    }
    
    if (!product || !product.id) {
      toast.error("Product information not available.");
      return;
    }

    if (rating === 0) {
      toast.error("Please select a rating.");
      return;
    }

    if (!reviewComment.trim()) {
      toast.error("Please write a review comment.");
      return;
    }

    setIsSubmittingReview(true);

    try {
      const reviewData = {
        productId: product.id,
        variantId: selectedVariant?.id,
        rating: rating,
        title: reviewTitle.trim() || `Review for ${product.name}`,
        comment: reviewComment.trim(),
        pros: reviewPros.trim() || undefined,
        cons: reviewCons.trim() || undefined,
      };

      await dispatch(createReview(reviewData)).unwrap();
      
      // Reset form
      setRating(0);
      setHoverRating(0);
      setReviewTitle("");
      setReviewComment("");
      setReviewPros("");
      setReviewCons("");
      
      toast.success("Review submitted successfully!");
      
      // Optionally refresh product data to show new review
      if (id) {
        dispatch(fetchProductById(parseInt(id)));
      }
      
    } catch (error: any) {
      toast.error(error || "Failed to submit review. Please try again.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleLoginToWriteReview = () => {
    navigate("/auth/login", { state: { redirectTo: `/shop-detail/${id}`, scrollTo: 'reviews' } });
  };

  // Utility functions for related products
  const getRelatedProductImage = (product: any) => {
    if (product.variants && product.variants.length > 0) {
      const variant = product.variants.find((v: any) => v.isDefault) || product.variants[0];
      const variantImages = variant.variantImages || variant.images;
      if (variantImages && variantImages.length > 0) {
        return Array.isArray(variantImages) ? variantImages[0].url || variantImages[0] : variantImages;
      }
    }
    return "/images/shop-img-01.jpg";
  };

  const getRelatedProductPrice = (product: any) => {
    if (!product.variants || product.variants.length === 0) {
      return { price: 0, originalPrice: 0 };
    }
    
    const prices = product.variants.map((v: any) => v.price || 0).filter((p: number) => p > 0);
    if (prices.length === 0) return { price: 0, originalPrice: 0 };
    
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    
    // Check for original/compare prices for discounts
    const originalPrices = product.variants.map((v: any) => v.originalPrice || v.compareAtPrice || v.price || 0);
    const maxOriginalPrice = Math.max(...originalPrices);
    
    return {
      price: minPrice === maxPrice ? minPrice : minPrice,
      originalPrice: maxOriginalPrice > minPrice ? maxOriginalPrice : 0,
      priceRange: minPrice !== maxPrice ? `$${minPrice} - $${maxPrice}` : `$${minPrice}`
    };
  };

  const handleRelatedProductAddToCart = (relatedProduct: any) => {
    const defaultVariant = relatedProduct.variants?.find((v: any) => v.isDefault) || relatedProduct.variants?.[0];
    if (!defaultVariant) {
      toast.error("Product variant not available.");
      return;
    }

    if ((defaultVariant.countInStock || 0) <= 0) {
      toast.error("Product is out of stock.");
      return;
    }

    const { price, originalPrice } = getRelatedProductPrice(relatedProduct);
    
    dispatch(
      addToCart({
        id: defaultVariant.id || relatedProduct.id || Date.now(),
        productId: relatedProduct.id,
        variantId: defaultVariant.id,
        name: relatedProduct.name || 'Unknown Product',
        price: price,
        discount: originalPrice > price ? originalPrice - price : 0,
        type: "product",
        quantity: 1,
        image: getRelatedProductImage(relatedProduct),
        sku: defaultVariant.sku || relatedProduct.sku || '',
      })
    );
    toast.success(`${relatedProduct.name} has been added to the cart!`);
  };

  const handleRelatedProductQuickView = (relatedProduct: any) => {
    navigate(`/shop-detail/${relatedProduct.id}`);
  };

  const handleRelatedProductWishlist = (relatedProduct: any) => {
    const defaultVariant = relatedProduct.variants?.find((v: any) => v.isDefault) || relatedProduct.variants?.[0];
    if (!defaultVariant) {
      toast.error("Product variant not available.");
      return;
    }
    toggleWishlist(defaultVariant.id);
  };

  const renderRelatedProductStars = (rating: number = 0) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<i key={`full-${i}`} className="bi bi-star-fill"></i>);
    }
    
    if (hasHalfStar) {
      stars.push(<i key="half" className="bi bi-star-half"></i>);
    }
    
    const remainingStars = 5 - Math.ceil(rating);
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<i key={`empty-${i}`} className="bi bi-star"></i>);
    }
    
    return stars;
  };

  if (loading) {
    return <Loader />;
  }

  if (error) {
    return <div className="container mt-5"><div className="alert alert-danger">Error: {error}</div></div>;
  }

  if (!product) {
    return <div className="container mt-5"><div className="alert alert-warning">Product not found.</div></div>;
  }

  return (
    <>
      <style>{thumbnailContainerStyle}</style>
      {/* Breadcrumb Area */}
      <section className="breadcrum-area py-3">
        <Container>
          <div className="main-area">
            <Link to="/">Home</Link>
            <span> / </span>
            <Link to="/shop">Shop</Link>
            <span> / {product.name || 'Product'}</span>
          </div>
        </Container>
      </section>
      {/* product-detail */}
      <section className="product-detail py-5">
        <div className="container">
          <div className="row g-4">
            {/* Left Column */}
            <div className="col-12 col-lg-6 mb-4 mb-lg-0">
              <div className="row">
               
                <div className="col-12 col-md-12">
                  <div className="product-img-box">
                    <img
                      src={mainImage || "/images/shop-img-01.jpg"}
                      id="main-product-img"
                      alt={product.name || "Product Image"}
                      onClick={() => handlePopup(mainImage || "/images/shop-img-01.jpg")}
                      style={{ cursor: 'pointer' }}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "/images/shop-img-01.jpg";
                      }}
                    />
                  </div>
                </div>
                 <div className="col-12 my-2">
                  <div className="d-flex align-items-center justify-content-center position-relative">
                    {allImages.length > 4 && (
                      <button 
                        className="btn btn-sm btn-outline-secondary me-2"
                        onClick={() => {
                          const container = document.getElementById('thumbnail-container');
                          if (container) {
                            container.scrollBy({ left: -120, behavior: 'smooth' });
                          }
                        }}
                        style={{ minWidth: '35px', height: '35px' }}
                      >
                        <i className="bi bi-chevron-left"></i>
                      </button>
                    )}
                    
                    <div 
                      id="thumbnail-container"
                      className="d-flex"
                      style={{ 
                        overflowX: 'auto',
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none',
                        maxWidth: '480px',
                        gap: '8px'
                      }}
                    >
                      {allImages.map((src, idx) => (
                        <div
                          key={idx}
                          className="thumbnail-img flex-shrink-0"
                          onClick={() => {
                            handleImageClick(src);
                            handlePopup(src);
                          }}
                          style={{ 
                            cursor: 'pointer',
                            width: '80px',
                            height: '80px',
                            border: mainImage === src ? '2px solid #007bff' : '1px solid #ddd',
                            borderRadius: '4px',
                            overflow: 'hidden'
                          }}
                        >
                          <img 
                            src={src || "/images/shop-img-01.jpg"} 
                            alt={`thumb${idx + 1}`}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover'
                            }}
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = "/images/shop-img-01.jpg";
                            }}
                          />
                        </div>
                      ))}
                    </div>

                    {allImages.length > 4 && (
                      <button 
                        className="btn btn-sm btn-outline-secondary ms-2"
                        onClick={() => {
                          const container = document.getElementById('thumbnail-container');
                          if (container) {
                            container.scrollBy({ left: 120, behavior: 'smooth' });
                          }
                        }}
                        style={{ minWidth: '35px', height: '35px' }}
                      >
                        <i className="bi bi-chevron-right"></i>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="col-12 col-lg-6">
              <h2 style={{ fontSize: "52px" }}>{product.name || 'Product Name'}</h2>
              <div className="d-flex align-items-center gap-2 mb-2">
                {hasDiscount && (
                  <h4 style={{ fontSize: "20px", textDecoration: "line-through", color: "#999" }}>
                    ${originalPrice?.toFixed(2) || '0.00'}
                  </h4>
                )}
                <h4 style={{ fontSize: "25px" }}>${price?.toFixed(2) || '0.00'}</h4>
                {hasDiscount && originalPrice > 0 && (
                  <span className="badge bg-danger">
                    {Math.round(((originalPrice - price) / originalPrice) * 100)}% OFF
                  </span>
                )}
              </div>
              <div
                className="d-flex justify-content-start"
                style={{ gap: "10px" }}
              >
                <div className="tea-stars text-warning">
                  {renderStars(averageRating)}
                </div>
                ({product.reviews?.length || 0} customer review{(product.reviews?.length || 0) !== 1 ? 's' : ''})
              </div>
              <p className="mt-3" style={{ fontSize: "17px" }}>
                {product.description || product.shortDescription || "No description available."}
              </p>

              {/* Variant Selection if multiple variants */}
              {product.variants && product.variants.length > 1 && (
                <div className="mb-3">
                  <label className="form-label">Select Variant:</label>
                  <select 
                    className="form-select"
                    value={selectedVariant?.id || ''}
                    onChange={(e) => {
                      const variant = product.variants?.find(v => v.id === parseInt(e.target.value));
                      if (variant) {
                        setSelectedVariant(variant);
                        const variantImages = variant.variantImages || variant.images;
                        if (variantImages && variantImages.length > 0) {
                          const imageUrl = Array.isArray(variantImages) ? variantImages[0].url || variantImages[0] : variantImages;
                          setMainImage(imageUrl || "/images/shop-img-01.jpg");
                        }
                      }
                    }}
                  >
                    {product.variants.map(variant => (
                      <option key={variant.id} value={variant.id}>
                        {variant.name || `Variant ${variant.id}`} - ${variant.price || 0}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="add-to-cart d-flex align-items-start my-3">
                <div
                  className="add-to-cart-btn input-group quantity-arrows"
                  style={{ maxWidth: "110px" }}
                >
                  <button
                    className="btn-count"
                    type="button"
                    onClick={decreaseQty}
                  >
                    <i className="bi bi-chevron-left"></i>
                  </button>
                  <input
                    type="number"
                    id="qtyInput"
                    className="form-control text-center border-0"
                    value={quantity}
                    min={1}
                    readOnly
                  />
                  <button
                    className="btn-count"
                    type="button"
                    onClick={increaseQty}
                  >
                    <i className="bi bi-chevron-right"></i>
                  </button>
                </div>
                <button className="btn me-2" onClick={handleAddToCart}>Add to Cart</button>
                <button className="btn btn-primary" onClick={buyNow}>Buy Now</button>
              </div>
              <div>
                <button 
                  className={`add-to-wishlist btn btn-link p-0 ${selectedVariant && isInWishlist(selectedVariant.id) ? 'text-danger' : ''}`}
                  onClick={handleWishlistToggle}
                  disabled={!selectedVariant}
                >
                  <i className={`bi ${selectedVariant && isInWishlist(selectedVariant.id) ? 'bi-heart-fill' : 'bi-heart'}`}></i> 
                  {selectedVariant && isInWishlist(selectedVariant.id) ? 'Remove from wishlist' : 'Add to wishlist'}
                </button>
              </div>

              <ul className="list-unstyled mt-3 product-meta">
                <li>
                  <span className="meta-label">SKU:</span> {selectedVariant?.sku || product.sku || 'N/A'}
                </li>
                <li>
                  <span className="meta-label">Category:</span> {product.category?.name || 'N/A'}
                </li>
                <li>
                  <span className="meta-label">Brand:</span> {product.brand?.name || 'N/A'}
                </li>
                {product.tags && (
                  <li>
                    <span className="meta-label">Tags:</span>{" "}
                    {Array.isArray(product.tags) 
                      ? product.tags.map((tag, index) => (
                          <span key={index}>
                            <a href="#">{tag}</a>
                            {index < product.tags.length - 1 && " - "}
                          </span>
                        ))
                      : <a href="#">{product.tags}</a>
                    }
                  </li>
                )}
                {selectedVariant && selectedVariant.countInStock !== undefined && selectedVariant.countInStock !== null && (
                  <li>
                    <span className="meta-label">Stock:</span> {selectedVariant.countInStock > 0 ? `${selectedVariant.countInStock} in stock` : 'Out of stock'}
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* Tabs */}
          <div className="row mt-5">
            <div className="col-12 col-md-6 offset-md-6">
              <ul
                className="nav nav-tabs tabs-head"
                id="productTab"
                role="tablist"
              >
                <li className="nav-item">
                  <button
                    className="nav-link active"
                    data-bs-toggle="tab"
                    data-bs-target="#desc"
                  >
                    Description
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className="nav-link"
                    data-bs-toggle="tab"
                    data-bs-target="#add-info"
                  >
                    Additional Info
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    className="nav-link"
                    data-bs-toggle="tab"
                    data-bs-target="#reviews"
                  >
                    Reviews ({product.reviews?.length || 0})
                  </button>
                </li>
              </ul>

              <div className="tab-content pt-3">
                <div className="tab-pane fade show active" id="desc">
                  <p>
                    {product.description || product.shortDescription || "No detailed description available for this product."}
                  </p>
                </div>
                <div className="tab-pane fade" id="add-info">
                  <div className="row">
                    {selectedVariant?.weight && (
                      <>
                        <div className="col-6 fw-bold">Weight</div>
                        <div className="col-6">{selectedVariant.weight}kg</div>
                      </>
                    )}
                    {selectedVariant?.dimensions && (
                      <>
                        <div className="col-6 fw-bold">Dimensions</div>
                        <div className="col-6">
                          {typeof selectedVariant.dimensions === 'object' && selectedVariant.dimensions !== null
                            ? `${selectedVariant.dimensions.length || 0} x ${selectedVariant.dimensions.width || 0} x ${selectedVariant.dimensions.height || 0} cm`
                            : selectedVariant.dimensions
                          }
                        </div>
                      </>
                    )}
                    {product?.brand?.name && (
                      <>
                        <div className="col-6 fw-bold">Brand</div>
                        <div className="col-6">{product.brand.name}</div>
                      </>
                    )}
                    {product?.brand?.countryOfOrigin && (
                      <>
                        <div className="col-6 fw-bold">Country of Origin</div>
                        <div className="col-6">{product.brand.countryOfOrigin}</div>
                      </>
                    )}
                    {product?.warranty && (
                      <>
                        <div className="col-6 fw-bold">Warranty</div>
                        <div className="col-6">{product.warranty}</div>
                      </>
                    )}
                    {(!selectedVariant?.weight && !selectedVariant?.dimensions && !product?.brand?.name && !product?.brand?.countryOfOrigin && !product?.warranty) && (
                      <div className="col-12">
                        <p className="text-muted">No additional information available.</p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="tab-pane fade" id="reviews">
                  {/* Existing Reviews */}
                 <div className="row">
                   {product.reviews && product.reviews.length > 0 ? (
                    product.reviews.map((review: any, index: number) => (
                      <div key={review.id || index} className="mb-4 col-md-6 ">
                        <h5>{review.title || `Review for ${product.name}`}</h5>
                        <div className="d-flex align-items-start mt-3">
                          <img
                            src="https://i.pravatar.cc/50"
                            className="rounded-circle me-3"
                            alt="Reviewer"
                            width="50"
                            height="50"
                          />
                          <div>
                            <div className="d-flex align-items-center mb-1">
                              <div className="tea-stars text-warning me-2">
                                {renderStars(review.rating || 0)}
                              </div>
                              <small style={{ color: "#9faf92" }}>
                                {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'Date not available'}
                              </small>
                            </div>
                            <strong>{review.user?.firstName && review.user?.lastName 
                              ? `${review.user.firstName} ${review.user.lastName}` 
                              : 'Anonymous User'}</strong>
                            <p
                              className="mb-0 mt-2 text-muted"
                              style={{ maxWidth: "500px" }}
                            >
                              {review.comment || 'No comment provided.'}
                            </p>
                            {review.pros && (
                              <p className="mb-1 mt-2 text-success">
                                <strong>Pros:</strong> {review.pros}
                              </p>
                            )}
                            {review.cons && (
                              <p className="mb-1 text-danger">
                                <strong>Cons:</strong> {review.cons}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="mb-4">
                      <p>No reviews yet. Be the first to review this product!</p>
                    </div>
                  )}
                 </div>

                  {/* Add Review Form */}
                  <div className="mt-5" id="review-form-section">
                    <h4>Add a review</h4>
                    {!isAuthenticated ? (
                      <div className="alert alert-info d-flex align-items-center justify-content-between">
                        <div>
                          <p className="mb-0">Please login to write a review for this product.</p>
                        </div>
                        <button 
                          className="btn btn-primary ms-3"
                          onClick={handleLoginToWriteReview}
                        >
                          Login to Write Review
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleReviewSubmit}>
                        <div className="mb-3">
                          <label className="form-label">
                            Review Title
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Give your review a title"
                            value={reviewTitle}
                            onChange={(e) => setReviewTitle(e.target.value)}
                          />
                        </div>

                        <label className="form-label mt-3">
                          Your Rating <span className="text-danger">*</span>
                        </label>
                        <div
                          className="rating text-warning mb-3"
                          style={{ fontSize: "20px" }}
                        >
                          {[1, 2, 3, 4, 5].map((val) => (
                            <i
                              key={val}
                              className={`bi ${
                                val <= (hoverRating || rating)
                                  ? "bi-star-fill"
                                  : "bi-star"
                              }`}
                              onClick={() => handleStarClick(val)}
                              onMouseOver={() => handleStarMouseOver(val)}
                              onMouseOut={handleStarMouseOut}
                              style={{ cursor: "pointer" }}
                            ></i>
                          ))}
                        </div>

                        <div className="mb-3">
                          <label className="form-label">
                            Your Review <span className="text-danger">*</span>
                          </label>
                          <textarea
                            className="form-control"
                            placeholder="Share your experience with this product..."
                            rows={4}
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            required
                          ></textarea>
                        </div>

                        <div className="mb-3">
                          <label className="form-label">
                            Pros (What you liked)
                          </label>
                          <textarea
                            className="form-control"
                            placeholder="What did you like about this product?"
                            rows={2}
                            value={reviewPros}
                            onChange={(e) => setReviewPros(e.target.value)}
                          ></textarea>
                        </div>

                        <div className="mb-3">
                          <label className="form-label">
                            Cons (What could be improved)
                          </label>
                          <textarea
                            className="form-control"
                            placeholder="What could be improved about this product?"
                            rows={2}
                            value={reviewCons}
                            onChange={(e) => setReviewCons(e.target.value)}
                          ></textarea>
                        </div>

                        <button 
                          type="submit" 
                          className="review-btn"
                          disabled={isSubmittingReview || rating === 0 || !reviewComment.trim()}
                        >
                          {isSubmittingReview ? "Submitting..." : "Submit Review"}
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Popup Image Modal */}
      {showPopup && (
        <div
          className="popup-img"
          style={{ display: "flex" }}
          onClick={(e) => {
            if ((e.target as HTMLElement).tagName !== "IMG") {
              closePopup();
            }
          }}
        >
          <span className="close-btn" onClick={closePopup}>
            &times;
          </span>
          <img src={popupImage} alt="Popup View" />
        </div>
      )}

      {/* Related Products */}
      <section className="tea-collection-section">
        <div className="container">
          <h1 className="section-heading">Related Products</h1>
          {relatedProducts.length > 0 ? (
            <div className="row tea-cards">
              {relatedProducts.map((relatedProduct: any) => {
                const { price, originalPrice, priceRange } = getRelatedProductPrice(relatedProduct);
                const hasDiscount = originalPrice > 0 && originalPrice > price;
                const defaultVariant = relatedProduct.variants?.find((v: any) => v.isDefault) || relatedProduct.variants?.[0];
                const isInRelatedWishlist = defaultVariant ? isInWishlist(defaultVariant.id) : false;
                const averageRating = relatedProduct.averageRating || 0;
                
                return (
                  <div key={relatedProduct.id} className="col-md-3 col-sm-6 tea-card">
                    <div className="tea-card-inner">
                      {hasDiscount && (
                        <span className="sale-badge">
                          -{Math.round(((originalPrice - price) / originalPrice) * 100)}%
                        </span>
                      )}
                      <img
                        src={getRelatedProductImage(relatedProduct)}
                        alt={relatedProduct.name || "Product"}
                        className="tea-img"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = "/images/shop-img-01.jpg";
                        }}
                      />
                      <div className="hover-icons">
                        <i 
                          className="bi bi-eye"
                          onClick={() => handleRelatedProductQuickView(relatedProduct)}
                          title="Quick View"
                        ></i>
                        <i 
                          className={`bi ${isInRelatedWishlist ? 'bi-heart-fill' : 'bi-heart'}`}
                          onClick={() => handleRelatedProductWishlist(relatedProduct)}
                          title={isInRelatedWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
                          style={{ color: isInRelatedWishlist ? '#e74c3c' : '' }}
                        ></i>
                        <i 
                          className="bi bi-cart3"
                          onClick={() => handleRelatedProductAddToCart(relatedProduct)}
                          title="Add to Cart"
                        ></i>
                      </div>
                    </div>
                    <div className="tea-info">
                      <span className="tea-title">{relatedProduct.name || 'Unknown Product'}</span>
                      <span className="tea-price">
                        {hasDiscount ? (
                          <>
                            <span className="text-decoration-line-through text-muted me-2">
                              ${originalPrice}
                            </span>
                            <span className="text-danger fw-bold">${price}</span>
                          </>
                        ) : (
                          priceRange || `$${price}`
                        )}
                      </span>
                    </div>
                    <div className="tea-stars">
                      {renderRelatedProductStars(averageRating)}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="row">
              <div className="col-12 text-center">
                <p className="text-muted">No related products found from the same brand.</p>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default ShopDetail;
