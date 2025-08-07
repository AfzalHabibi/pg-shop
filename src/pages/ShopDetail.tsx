"use client";
import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link, useParams, useNavigate, useLocation } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Form,
  Badge,
  Modal,
  Spinner,
  Nav,
  Tab,
} from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { Star } from 'lucide-react';
import * as bootstrap from "bootstrap";
import "react-toastify/dist/ReactToastify.css";
import { RootState, AppDispatch } from "../redux/store";
import { fetchProductById, fetchProducts } from "../redux/slices/productSlice";
import { addToCart } from "../redux/slices/cartSlice";
import { createReview } from "../redux/slices/reviewSlice";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../hooks/useWishlist";
import "../styles/modern-shop-detail.css";
import { DEFAULT_COLORS } from "../constants/productConstants";
import { incrementVariantViewCountSilent } from "../api/productApi";

const ShopDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const {
    selectedProduct: product,
    selectedProductLoading: loading,
    selectedProductError: error,
    products,
  } = useSelector((state: RootState) => state.products);
  const { isAuthenticated } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [mainImage, setMainImage] = useState("");
  const [showImageModal, setShowImageModal] = useState(false);
  const [modalImage, setModalImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [activeThumbnailIndex, setActiveThumbnailIndex] = useState(0);
  const [activeTab, setActiveTab] = useState("description");

  // Review form state
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewPros, setReviewPros] = useState("");
  const [reviewCons, setReviewCons] = useState("");

  const thumbnailContainerRef = useRef<HTMLDivElement>(null);
  const thumbnailModalRef = useRef<HTMLDivElement>(null);

  // Modal state for review form
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Fetch product data when component mounts or id changes
  useEffect(() => {
    if (id) {
      dispatch(fetchProductById(parseInt(id)));
    }
    dispatch(fetchProducts({}));
  }, [dispatch, id]);

  // Handle scroll to review form when redirected from login
  useEffect(() => {
    if (location.state?.scrollToReviews) {
      const timer = setTimeout(() => {
        const reviewElement = document.getElementById("review-form-section");
        if (reviewElement) {
          reviewElement.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [location.state]);

  // Helper function to get available colors for a selected size
  const getAvailableColorsForSize = (size: string) => {
    if (!product?.variants) return [];
    return [
      ...new Set(
        product.variants
          .filter((v) => v.size === size && v.color)
          .map((v) => v.color)
      ),
    ];
  };

  // Helper function to find variant by size and color combination
  const findVariantBySelection = (size: string, color: string) => {
    if (!product?.variants) return null;
    return product.variants.find((v) => v.size === size && v.color === color);
  };

  // Effect to update variant when size or color selection changes
  useEffect(() => {
    if (!product?.variants) return;

    let variant = null;
    
    if (selectedSize && selectedColor) {
      // Both size and color selected - find exact match
      variant = findVariantBySelection(selectedSize, selectedColor);
    } else if (selectedSize && !selectedColor) {
      // Only size selected - find first variant with that size
      variant = product.variants.find((v) => v.size === selectedSize);
    } else if (!selectedSize && selectedColor) {
      // Only color selected - find first variant with that color
      variant = product.variants.find((v) => v.color === selectedColor);
    }

    if (variant) {
      setSelectedVariant(variant);
      const variantImages = variant.variantImages || variant.images;
      if (variantImages && variantImages.length > 0) {
        const imageUrl = Array.isArray(variantImages)
          ? variantImages[0].url || variantImages[0]
          : variantImages;
        setMainImage(imageUrl || "/images/shop-img-01.jpg");
      }
    }
  }, [selectedSize, selectedColor, product?.variants]);

  // Set default size and color when product loads
  useEffect(() => {
    if (product?.variants && product.variants.length > 0) {
      const defaultVariant =
        product.variants.find((v) => v.isDefault) || product.variants[0];
      
      // Set default size and color from the default variant
      if (defaultVariant.size) setSelectedSize(defaultVariant.size);
      if (defaultVariant.color) setSelectedColor(defaultVariant.color);
      
      setSelectedVariant(defaultVariant);
      const variantImages = defaultVariant.variantImages || defaultVariant.images;
      let imgUrl = "/images/shop-img-01.jpg";
      if (variantImages && variantImages.length > 0) {
        imgUrl = Array.isArray(variantImages)
          ? variantImages[0].url || variantImages[0]
          : variantImages;
      }
      setMainImage(imgUrl);
      setActiveThumbnailIndex(0);
    } else if (product) {
      // Reset size and color for products without variants
      setSelectedSize("");
      setSelectedColor("");
      
      const defaultVariant = {
        id: product.id,
        name: product.name,
        price: product.minPrice || 0,
        originalPrice: product.maxPrice || product.minPrice || 0,
        sku: product.sku,
        countInStock: 999,
        images: [],
        variantImages: [],
      };
      setSelectedVariant(defaultVariant);
      setMainImage("/images/shop-img-01.jpg");
      setActiveThumbnailIndex(0);
    } else {
      // Reset everything when no product
      setSelectedSize("");
      setSelectedColor("");
      setSelectedVariant(null);
    }
  }, [product]);

  // Calculate average rating from reviews
  const averageRating = useMemo(() => {
    if (!product?.reviews || product.reviews.length === 0) return 0;
    const total = product.reviews.reduce(
      (sum, review) => sum + (review.rating || 0),
      0
    );
    return Number((total / product.reviews.length).toFixed(1));
  }, [product?.reviews]);

  // Get all available images for thumbnails
  const allImages = useMemo(() => {
    if (!selectedVariant) return ["/images/shop-img-01.jpg"];
    const variantImages =
      selectedVariant.variantImages || selectedVariant.images || [];
    const imageUrls = Array.isArray(variantImages)
      ? variantImages.map((img: any) => img.url || img).filter(Boolean)
      : variantImages
      ? [variantImages]
      : [];
    return imageUrls.length > 0 ? imageUrls : ["/images/shop-img-01.jpg"];
  }, [selectedVariant]);

  // Keep mainImage and activeThumbnailIndex in sync
  useEffect(() => {
    if (allImages.length > 0) {
      const idx = allImages.findIndex((img) => img === mainImage);
      if (idx === -1) {
        setMainImage(allImages[0]);
        setActiveThumbnailIndex(0);
      } else {
        setActiveThumbnailIndex(idx);
      }
    }
  }, [allImages]);

  // Increment view count when variant is selected/viewed
  useEffect(() => {
    if (selectedVariant?.id && typeof selectedVariant.id === 'number') {
      // Increment view count silently (don't show errors to user)
      incrementVariantViewCountSilent(selectedVariant.id);
    }
  }, [selectedVariant?.id]);

  // Get related products
  const relatedProducts = useMemo(() => {
    if (!product || !products || !product.brandId) return [];
    const sameBrandProducts = products.filter(
      (p: any) =>
        p.brandId === product.brandId &&
        p.id !== product.id &&
        p.variants &&
        p.variants.length > 0 &&
        p.variants.some(
          (variant: any) =>
            variant.status === "ACTIVE" &&
            variant.isVisible !== false &&
            (variant.countInStock !== undefined
              ? variant.countInStock >= 0
              : true)
        )
    );
    return sameBrandProducts.slice(0, 4);
  }, [product, products]);

  // Get product price
  const getProductPrice = () => {
    if (!selectedVariant) return { price: 0, originalPrice: 0 };
    return {
      price: selectedVariant.price || 0,
      originalPrice:
        selectedVariant.originalPrice ||
        selectedVariant.compareAtPrice ||
        selectedVariant.price ||
        0,
    };
  };

  const { price, originalPrice } = getProductPrice();
  const hasDiscount = originalPrice > price;

  const handleStarClick = (value: number) => setRating(value);
  const handleStarMouseOver = (value: number) => setHoverRating(value);
  const handleStarMouseOut = () => setHoverRating(0);

  const handleImageClick = (imageUrl: string, idx?: number) => {
    setMainImage(imageUrl);
    setModalImage(imageUrl);
    setActiveThumbnailIndex(idx);
    if (typeof idx === "number") setActiveThumbnailIndex(idx);
  };

  const handleImageModal = (src: string) => {
    setModalImage(src);
    setShowImageModal(true);
  };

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
    if (
      selectedVariant.countInStock !== undefined &&
      selectedVariant.countInStock !== null &&
      selectedVariant.countInStock < quantity
    ) {
      toast.error("Insufficient stock available.");
      return;
    }

    dispatch(
      addToCart({
        id: selectedVariant.id || product.id || Date.now(),
        productId: product.id,
        variantId: selectedVariant.id,
        name: selectedVariant.name || product.name || "Unknown Product",
        price: price,
        discount: hasDiscount ? originalPrice - price : 0,
        type: "product",
        quantity: quantity,
        image: mainImage || "/images/shop-img-01.jpg",
        sku: selectedVariant.sku || product.sku || "",
      })
    );
    toast.success(
      `${selectedVariant.name || product.name} has been added to the cart!`
    );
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
        className={`bi ${
          index < Math.floor(rating) ? "bi-star-fill" : "bi-star"
        } text-warning`}
      ></i>
    ));
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error("Please login to submit a review.");
      navigate("/auth/login", {
        state: { redirectTo: `/shop-detail/${id}`, scrollTo: "reviews" },
      });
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
      setRating(0);
      setHoverRating(0);
      setReviewTitle("");
      setReviewComment("");
      setReviewPros("");
      setReviewCons("");
      setShowReviewModal(false);
      toast.success("Review submitted successfully!");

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
    navigate("/auth/login", {
      state: { redirectTo: `/shop-detail/${id}`, scrollTo: "reviews" },
    });
  };

  // Utility functions for related products
  const getRelatedProductImage = (product: any) => {
    if (product.variants && product.variants.length > 0) {
      const variant =
        product.variants.find((v: any) => v.isDefault) || product.variants[0];
      const variantImages = variant.variantImages || variant.images;
      if (variantImages && variantImages.length > 0) {
        return Array.isArray(variantImages)
          ? variantImages[0].url || variantImages[0]
          : variantImages;
      }
    }
    return "/images/shop-img-01.jpg";
  };

  const getRelatedProductPrice = (product: any) => {
    if (!product.variants || product.variants.length === 0) {
      return { price: 0, originalPrice: 0 };
    }
    const prices = product.variants
      .map((v: any) => v.price || 0)
      .filter((p: number) => p > 0);
    if (prices.length === 0) return { price: 0, originalPrice: 0 };

    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const originalPrices = product.variants.map(
      (v: any) => v.originalPrice || v.compareAtPrice || v.price || 0
    );
    const maxOriginalPrice = Math.max(...originalPrices);

    return {
      price: minPrice === maxPrice ? minPrice : minPrice,
      originalPrice: maxOriginalPrice > minPrice ? maxOriginalPrice : 0,
      priceRange:
        minPrice !== maxPrice ? `USD ${minPrice} - ${maxPrice}` : `USD ${minPrice}`,
    };
  };

  const handleRelatedProductAddToCart = (relatedProduct: any) => {
    const defaultVariant =
      relatedProduct.variants?.find((v: any) => v.isDefault) ||
      relatedProduct.variants?.[0];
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
        name: relatedProduct.name || "Unknown Product",
        price: price,
        discount: originalPrice > price ? originalPrice - price : 0,
        type: "product",
        quantity: 1,
        image: getRelatedProductImage(relatedProduct),
        sku: defaultVariant.sku || relatedProduct.sku || "",
      })
    );
    toast.success(`${relatedProduct.name} has been added to the cart!`);
  };

  const handleRelatedProductQuickView = (relatedProduct: any) => {
    navigate(`/shop-detail/${relatedProduct.id}`);
  };

  const handleRelatedProductWishlist = (relatedProduct: any) => {
    const defaultVariant =
      relatedProduct.variants?.find((v: any) => v.isDefault) ||
      relatedProduct.variants?.[0];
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
      stars.push(
        <i key={`full-${i}`} className="bi bi-star-fill text-warning"></i>
      );
    }

    if (hasHalfStar) {
      stars.push(<i key="half" className="bi bi-star-half text-warning"></i>);
    }

    const remainingStars = 5 - Math.ceil(rating);
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<i key={`empty-${i}`} className="bi bi-star text-muted"></i>);
    }

    return stars;
  };

  const scrollThumbnails = (direction: "next" | "prev") => {
    const container = thumbnailContainerRef.current;
    if (!container) return;
    const scrollAmount = 100;
    const newScrollLeft =
      direction === "next"
        ? container.scrollLeft + scrollAmount
        : container.scrollLeft - scrollAmount;
    container.scrollTo({ left: newScrollLeft, behavior: "smooth" });
  };

  const scrollThumbnailsModal = (direction: "next" | "prev") => {
    const container = thumbnailModalRef.current;
    if (!container) return;
    const scrollAmount = 100;
    const newScrollLeft =
      direction === "next"
        ? container.scrollLeft + scrollAmount
        : container.scrollLeft - scrollAmount;
    container.scrollTo({ left: newScrollLeft, behavior: "smooth" });
  };

  if (loading) {
    return (
      <div className="modern-shop-detail-wrapper">
        <Container className="py-5">
          <div
            className="d-flex justify-content-center align-items-center"
            style={{ minHeight: "400px" }}
          >
            <div className="text-center">
              <Spinner animation="border" variant="primary" className="mb-3" />
              <p className="text-muted">Loading product details...</p>
            </div>
          </div>
        </Container>
      </div>
    );
  }

  if (error) {
    return (
      <div className="modern-shop-detail-wrapper">
        <Container className="py-5">
          <Card className="text-center">
            <Card.Body>
              <i className="bi bi-exclamation-triangle text-danger fs-1 mb-3"></i>
              <h3>Error Loading Product</h3>
              <p className="text-muted">{error}</p>
              <Button variant="primary" onClick={() => navigate("/shop")}>
                Back to Shop
              </Button>
            </Card.Body>
          </Card>
        </Container>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="modern-shop-detail-wrapper">
        <Container className="py-5">
          <Card className="text-center">
            <Card.Body>
              <i className="bi bi-search text-muted fs-1 mb-3"></i>
              <h3>Product Not Found</h3>
              <p className="text-muted">
                The product you're looking for doesn't exist.
              </p>
              <Button variant="primary" onClick={() => navigate("/shop")}>
                Back to Shop
              </Button>
            </Card.Body>
          </Card>
        </Container>
      </div>
    );
  }

  return (
    <div className="modern-shop-detail-wrapper">
      {/* Breadcrumb */}
      <div className="modern-breadcrumb">
        <Container>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item">
                <Link to="/" className="text-decoration-none">
                  Home
                </Link>
              </li>
              <li className="breadcrumb-item">
                <Link to="/shop" className="text-decoration-none">
                  Shop
                </Link>
              </li>
              <li className="breadcrumb-item" aria-current="page">
                {product.name || "Product"}
              </li>
            </ol>
          </nav>
        </Container>
      </div>

      {/* Product Detail */}
      <Container className="py-5">
        <Row className="g-5">
          {/* Left Column - Images */}
          <Col lg={6}>
            <Card className="modern-image-card">
              <Card.Body className="p-0">
                {/* Main Image */}
                <div className="main-image-wrapper">
                  {hasDiscount && (
                    <Badge bg="danger" className="discount-badge">
                      {Math.round(
                        ((originalPrice - price) / originalPrice) * 100
                      )}
                      % OFF
                    </Badge>
                  )}
                  {selectedVariant &&
                    selectedVariant.countInStock !== undefined &&
                    selectedVariant.countInStock <= 5 && (
                      <Badge bg="warning" text="dark" className="stock-badge">
                        {selectedVariant.countInStock <= 0
                          ? "Out of Stock"
                          : "Low Stock"}
                      </Badge>
                    )}
                  <img
                    src={mainImage || "/images/shop-img-01.jpg"}
                    alt={product.name || "Product Image"}
                    className="main-product-image"
                    onClick={() =>
                      handleImageModal(mainImage || "/images/shop-img-01.jpg")
                    }
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = "/images/shop-img-01.jpg";
                    }}
                  />
                  <div className="image-zoom-overlay">
                    <i className="bi bi-zoom-in"></i>
                  </div>
                </div>

                {/* Thumbnail Images */}
                {allImages.length > 1 && (
                  <div
                    className="thumbnail-wrapper thumbnail-scroll-container"
                    style={{ position: "relative" }}
                  >
                    <button
                      className="thumb-nav prev rounded-circle btn-outline-light"
                      onClick={() => scrollThumbnails("prev")}
                    >
                      <i className="bi bi-arrow-left"></i>
                    </button>
                    <div
                      className="thumbnail-scroll-container"
                      ref={thumbnailContainerRef}
                    >
                      <div className="thumbnail-container">
                        {allImages.map((src, idx) => (
                          <div
                            key={idx}
                            className={`thumbnail-item ${
                              activeThumbnailIndex === idx ? "active" : ""
                            }`}
                            onClick={() => handleImageClick(src, idx)}
                          >
                            <img
                              src={src || "/images/shop-img-01.jpg"}
                              alt={`Thumbnail ${idx + 1}`}
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = "/images/shop-img-01.jpg";
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                    <button
                      className="thumb-nav next rounded-circle btn-outline-light"
                      onClick={() => scrollThumbnails("next")}
                    >
                      <i className="bi bi-arrow-right"></i>
                    </button>
                  </div>
                )}
              </Card.Body>
            </Card>

            <Row className="mt-5">
              <Col>
                <Card className="product-tabs-card">
                  <Card.Header className="bg-transparent border-0">
                    <Nav
                      variant="tabs"
                      className="justify-content-between"
                      activeKey={activeTab}
                      onSelect={(k) => setActiveTab(k || "description")}
                    >
                      <Nav.Item>
                        <Nav.Link eventKey="description">Description</Nav.Link>
                      </Nav.Item>
                      <Nav.Item>
                        <Nav.Link eventKey="additional">
                          Additional Info
                        </Nav.Link>
                      </Nav.Item>
                      <Nav.Item>
                        <Nav.Link eventKey="reviews">
                          Reviews ({product.reviews?.length || 0})
                        </Nav.Link>
                      </Nav.Item>
                    </Nav>
                  </Card.Header>
                  <Card.Body>
                    <Tab.Content>
                      {/* Description Tab */}
                      {activeTab === "description" && (
                        <div className="tab-content-section">
                          <p className="lead">
                            {product.description ||
                              product.shortDescription ||
                              "No detailed description available for this product."}
                          </p>
                        </div>
                      )}

                      {/* Additional Info Tab */}
                      {activeTab === "additional" && (
                        <div className="tab-content-section">
                          <Row>
                            {selectedVariant?.weight && (
                              <>
                                <Col md={3} className="fw-bold">
                                  Weight
                                </Col>
                                <Col md={9}>{selectedVariant.weight}kg</Col>
                              </>
                            )}
                            {selectedVariant?.dimensions && (
                              <>
                                <Col md={3} className="fw-bold">
                                  Dimensions
                                </Col>
                                <Col md={9}>
                                  {typeof selectedVariant.dimensions ===
                                    "object" &&
                                  selectedVariant.dimensions !== null
                                    ? `${
                                        selectedVariant.dimensions.length || 0
                                      } x ${
                                        selectedVariant.dimensions.width || 0
                                      } x ${
                                        selectedVariant.dimensions.height || 0
                                      } cm`
                                    : selectedVariant.dimensions}
                                </Col>
                              </>
                            )}
                            {product?.brand?.name && (
                              <>
                                <Col md={3} className="fw-bold">
                                  Brand
                                </Col>
                                <Col md={9}>{product.brand.name}</Col>
                              </>
                            )}
                            {product?.brand?.countryOfOrigin && (
                              <>
                                <Col md={3} className="fw-bold">
                                  Country of Origin
                                </Col>
                                <Col md={9}>
                                  {product.brand.countryOfOrigin}
                                </Col>
                              </>
                            )}
                            {product?.warranty && (
                              <>
                                <Col md={3} className="fw-bold">
                                  Warranty
                                </Col>
                                <Col md={9}>{product.warranty}</Col>
                              </>
                            )}
                            {!selectedVariant?.weight &&
                              !selectedVariant?.dimensions &&
                              !product?.brand?.name &&
                              !product?.brand?.countryOfOrigin &&
                              !product?.warranty && (
                                <Col>
                                  <p className="text-muted">
                                    No additional information available.
                                  </p>
                                </Col>
                              )}
                          </Row>
                        </div>
                      )}

                      {/* Reviews Tab - Centered with max-width */}
                      {activeTab === "reviews" && (
                        <div className="tab-content-section">
                          <div 
                            className="d-flex justify-content-center align-items-center min-vh-50"
                            style={{ minHeight: "60vh" }}
                          >
                            <div 
                              className="w-100"
                              style={{ maxWidth: "600px" }}
                            >
                              {/* Existing Reviews */}
                              <div className="reviews-section mb-5">
                                {product.reviews && product.reviews.length > 0 ? (
                                  <div className="row g-4">
                                    {product.reviews.map(
                                      (review: any, index: number) => (
                                        <div
                                          key={review.id || index}
                                          className="col-12"
                                        >
                                          <Card className="review-card h-100">
                                            <Card.Body>
                                              <div className="review-header mb-3">
                                                <div className="d-flex align-items-center mb-2">
                                                  <img
                                                    src={review.user?.profileImage?.url || "https://i.pravatar.cc/40"}
                                                    className="rounded-circle me-3 object-fit-cover"
                                                    alt="Reviewer"
                                                    width="40"
                                                    height="40"
                                                  />
                                                  <div>
                                                    <h6 className="mb-0">
                                                      {review.user?.firstName &&
                                                      review.user?.lastName
                                                        ? `${review.user.firstName} ${review.user.lastName}`
                                                        : "Anonymous User"}
                                                    </h6>
                                                    <small className="text-muted">
                                                      {review.createdAt
                                                        ? new Date(
                                                            review.createdAt
                                                          ).toLocaleDateString()
                                                        : "Date not available"}
                                                    </small>
                                                  </div>
                                                </div>
                                                <div className="review-rating mb-2">
                                                  {renderStars(review.rating || 0)}
                                                </div>
                                                {review.title && (
                                                  <h6 className="review-title">
                                                    {review.title}
                                                  </h6>
                                                )}
                                              </div>
                                              <p className="review-comment">
                                                {review.comment ||
                                                  "No comment provided."}
                                              </p>
                                              {review.pros && (
                                                <div className="review-pros mb-2">
                                                  <strong className="text-success">
                                                    Pros:
                                                  </strong>{" "}
                                                  {review.pros}
                                                </div>
                                              )}
                                              {review.cons && (
                                                <div className="review-cons">
                                                  <strong className="text-danger">
                                                    Cons:
                                                  </strong>{" "}
                                                  {review.cons}
                                                </div>
                                              )}
                                            </Card.Body>
                                          </Card>
                                        </div>
                                      )
                                    )}
                                  </div>
                                ) : (
                                  <div className="no-reviews text-center py-5">
                                    <i className="bi bi-chat-dots text-muted fs-1 mb-3"></i>
                                    <h5>No reviews yet</h5>
                                    <p className="text-muted">
                                      Be the first to review this product!
                                    </p>
                                  </div>
                                )}
                              </div>

                              {/* Add Review Modal Trigger Button */}
                              <div className="text-center mb-4">
                                <Button
                                  variant="primary"
                                  size="lg"
                                  className="buy-now-btn btn btn-primary btn-lg"
                                  onClick={() => setShowReviewModal(true)}
                                >
                                  <i className="bi bi-pencil-square me-2"></i>
                                  Write a Review
                                </Button>
                              </div>
                            </div>
                          </div>

                          {/* Add Review Modal */}
                          {showReviewModal && (
                            <div className="success-popup-overlay" onClick={() => setShowReviewModal(false)}>
                              <div className="success-popup-modal" onClick={(e) => e.stopPropagation()}>
                                {/* Modal Header */}
                                <div className="modal-header-custom">
                                  <div className="success-icon-container">
                                    <div className="review-icon">
                                      <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <circle cx="30" cy="30" r="30" fill="var(--lightGreenColor)" fillOpacity="0.2"/>
                                        <circle cx="30" cy="30" r="20" fill="var(--greenColor)"/>
                                        <path d="M22 26h16m-16 4h12m-8 4h8" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        <path d="M38 24l-4 8 4 8" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                      </svg>
                                    </div>
                                  </div>
                                  <h2 className="success-title">Write a Review</h2>
                                  <p className="success-subtitle">Share your experience with this product</p>
                                  
                                  {/* Close Button */}
                                  <button 
                                    type="button" 
                                    className="modal-close-btn"
                                    onClick={() => setShowReviewModal(false)}
                                  >
                                    <i className="bi bi-x-lg"></i>
                                  </button>
                                </div>

                                {/* Modal Content */}
                                <div className="modal-content-custom">
                                  {!isAuthenticated ? (
                                    <div className="login-prompt-section">
                                      <div className="login-icon-container">
                                        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                                          <circle cx="24" cy="24" r="24" fill="var(--lightGreenColor)" fillOpacity="0.1"/>
                                          <circle cx="24" cy="18" r="6" stroke="var(--lightGreenColor)" strokeWidth="2"/>
                                          <path d="M12 34c0-6 5.4-10 12-10s12 4 12 10" stroke="var(--lightGreenColor)" strokeWidth="2"/>
                                        </svg>
                                      </div>
                                      <h3 className="section-title">Login Required</h3>
                                      <p className="login-prompt-text">
                                        Please login to write a review for this product.
                                      </p>
                                      <button
                                        type="button"
                                        className="continue-shopping-btn"
                                        onClick={() => {
                                          setShowReviewModal(false);
                                          handleLoginToWriteReview();
                                        }}
                                      >
                                        <i className="bi bi-box-arrow-in-right me-2"></i>
                                        Login to Write Review
                                      </button>
                                    </div>
                                  ) : (
                                    <form onSubmit={handleReviewSubmit} className="review-form-content">
                                      <div className="form-grid">
                                        <div className="form-group-custom">
                                          <label className="form-label-custom">Review Title</label>
                                          <input
                                            type="text"
                                            className="form-input-custom"
                                            placeholder="Give your review a title"
                                            value={reviewTitle}
                                            onChange={(e) => setReviewTitle(e.target.value)}
                                          />
                                        </div>

                                        <div className="form-group-custom">
                                          <label className="form-label-custom">
                                            Your Rating <span className="text-danger">*</span>
                                          </label>
                                          <div className="rating-input">
                                            {[1, 2, 3, 4, 5].map((val) => (
                                              <i
                                                key={val}
                                                className={`bi ${
                                                  val <= (hoverRating || rating)
                                                    ? "bi-star-fill"
                                                    : "bi-star"
                                                } rating-star`}
                                                onClick={() => handleStarClick(val)}
                                                onMouseOver={() => handleStarMouseOver(val)}
                                                onMouseOut={handleStarMouseOut}
                                              ></i>
                                            ))}
                                          </div>
                                        </div>

                                        <div className="form-group-custom full-width">
                                          <label className="form-label-custom">
                                            Your Review <span className="text-danger">*</span>
                                          </label>
                                          <textarea
                                            className="form-textarea-custom"
                                            rows={4}
                                            placeholder="Share your experience with this product..."
                                            value={reviewComment}
                                            onChange={(e) => setReviewComment(e.target.value)}
                                            required
                                          />
                                        </div>

                                        <div className="form-actions">
                                          <button
                                            type="button"
                                            className="btn-secondary-custom"
                                            onClick={() => setShowReviewModal(false)}
                                          >
                                            Cancel
                                          </button>
                                          <button
                                            type="submit"
                                            className="continue-shopping-btn"
                                            disabled={
                                              isSubmittingReview ||
                                              rating === 0 ||
                                              !reviewComment.trim()
                                            }
                                          >
                                            {isSubmittingReview ? (
                                              <>
                                                <div className="spinner-custom"></div>
                                                Submitting...
                                              </>
                                            ) : (
                                              <>
                                                <i className="bi bi-send me-2"></i>
                                                Submit Review
                                              </>
                                            )}
                                          </button>
                                        </div>
                                      </div>
                                    </form>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </Tab.Content>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Col>

          {/* Right Column - Product Info */}
          <Col lg={6}>
            <div className="product-info">
              {/* Product Title */}
              <div className="product-header mb-4">
                <h1 className="product-title">
                  {product.name || "Product Name"}
                </h1>
                <div className="product-rating-wrapper">
                  <div className="product-rating">
                    {renderStars(averageRating)}
                  </div>
                  <span className="rating-text">
                    ({product.reviews?.length || 0} review
                    {(product.reviews?.length || 0) !== 1 ? "s" : ""})
                  </span>
                </div>
              </div>

              {/* Price */}
              <div className="price-wrapper mb-4">
                <div className="price-container">
                  {hasDiscount && (
                    <span className="original-price">
                      USD {originalPrice?.toFixed(2) || "0.00"}
                    </span>
                  )}
                  <span className="current-price">
                    USD {price?.toFixed(2) || "0.00"}
                  </span>
                  {hasDiscount && originalPrice > 0 && (
                    <Badge className="savings-badge">
                      Save USD {(originalPrice - price).toFixed(2)}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="product-description mb-4">
                <p>
                  {product.description ||
                    product.shortDescription ||
                    "No description available."}
                </p>
              </div>

              {/* Variant Selection */}
              {product.variants && product.variants.length > 1 && (
                <div className="variant-selection mb-4">
                   {/* Size Selection */}
                  {[
                    ...new Set(
                      product.variants.map((v) => v.size).filter(Boolean)
                    ),
                  ].length > 0 && (
                    <div className="variant-group mb-3">
                      <label className="variant-label">Available Sizes:</label>
                      <div className="size-options">
                        {[
                          ...new Set(
                            product.variants.map((v) => v.size).filter(Boolean)
                          ),
                        ].map((size) => (
                          <button
                            key={size}
                            type="button"
                            className={`size-option ${
                              selectedSize === size ? "active" : ""
                            }`}
                            onClick={() => {
                              setSelectedSize(size);
                              // Reset color selection when size changes if the current color is not available for this size
                              const availableColors = getAvailableColorsForSize(size);
                              if (selectedColor && !availableColors.includes(selectedColor)) {
                                setSelectedColor("");
                              }
                            }}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* Color Selection */}
                  {[
                    ...new Set(
                      product.variants.map((v) => v.color).filter(Boolean)
                    ),
                  ].length > 0 && (
                    <div className="variant-group mb-3">
                      <label className="variant-label">Available Colors:</label>
                      <div className="color-options">
                        {(() => {
                          // Get available colors based on selected size
                          let availableColors;
                          if (selectedSize) {
                            availableColors = getAvailableColorsForSize(selectedSize);
                          } else {
                            // Show all colors if no size is selected
                            availableColors = [
                              ...new Set(
                                product.variants
                                  .map((v) => v.color)
                                  .filter(Boolean)
                              ),
                            ];
                          }

                          return availableColors.map((color) => {
                            const colorObj = DEFAULT_COLORS.find(
                              (c) =>
                                c.value.toLowerCase() ===
                                String(color).toLowerCase()
                            ) || {
                              hex: "#eee",
                              label: color,
                            };

                            function getContrastYIQ(hexcolor: string) {
                              let hexVal = hexcolor.replace("#", "");
                              if (hexVal.length === 8)
                                hexVal = hexVal.slice(0, 6);
                              if (hexVal.length === 3)
                                hexVal = hexVal
                                  .split("")
                                  .map((x) => x + x)
                                  .join("");
                              const r = parseInt(hexVal.substr(0, 2), 16);
                              const g = parseInt(hexVal.substr(2, 2), 16);
                              const b = parseInt(hexVal.substr(4, 2), 16);
                              const yiq = (r * 299 + g * 587 + b * 114) / 1000;
                              return yiq >= 128 ? "#222" : "#fff";
                            }

                            const isActive = selectedColor === color;
                            return (
                              <button
                                key={color}
                                type="button"
                                className={`color-option ${
                                  isActive ? "active" : ""
                                }`}
                                style={{
                                  backgroundColor: colorObj.hex,
                                  color: getContrastYIQ(colorObj.hex),
                                }}
                                onClick={() => {
                                  setSelectedColor(color);
                                }}
                                title={colorObj.label || color}
                              >
                                {colorObj.label || color}
                              </button>
                            );
                          });
                        })()}
                      </div>
                    </div>
                  )}

                 
                </div>
              )}

              {/* Quantity and Add to Cart */}
              <div className="purchase-section mb-4">
                <div className="quantity-wrapper">
                  <label className="quantity-label">Quantity:</label>
                  <div className="quantity-controls">
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      onClick={decreaseQty}
                      disabled={quantity <= 1}
                    >
                      <i className="bi bi-dash"></i>
                    </Button>
                    <span className="quantity-display">{quantity}</span>
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      onClick={increaseQty}
                    >
                      <i className="bi bi-plus"></i>
                    </Button>
                  </div>
                </div>
                <div className="action-buttons">
                  <Button
                    variant="outline-primary"
                    size="lg"
                    className="add-to-cart-btn"
                    onClick={handleAddToCart}
                    disabled={selectedVariant?.countInStock === 0}
                  >
                    <i className="bi bi-cart3 me-2"></i>
                    Add to Cart
                  </Button>
                  <Button
                    variant="primary"
                    size="lg"
                    className="buy-now-btn"
                    onClick={buyNow}
                    disabled={selectedVariant?.countInStock === 0}
                  >
                    Buy Now
                  </Button>
                </div>
              </div>

              {/* Wishlist */}
              <div className="wishlist-section mb-4">
                <Button
                  variant="link"
                  className={`wishlist-btn ${
                    selectedVariant && isInWishlist(selectedVariant.id)
                      ? "active"
                      : ""
                  }`}
                  onClick={handleWishlistToggle}
                  disabled={!selectedVariant}
                >
                  <i
                    className={`bi ${
                      selectedVariant && isInWishlist(selectedVariant.id)
                        ? "bi-heart-fill"
                        : "bi-heart"
                    } me-2`}
                  ></i>
                  {selectedVariant && isInWishlist(selectedVariant.id)
                    ? "Remove from wishlist"
                    : "Add to wishlist"}
                </Button>
              </div>

              {/* Product Meta */}
              <Card className="product-meta-card">
                <Card.Body>
                  <div className="meta-item">
                    <span className="meta-label">SKU:</span>
                    <span className="meta-value">
                      {selectedVariant?.sku || product.sku || "N/A"}
                    </span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Category:</span>
                    <span className="meta-value">
                      {product.category?.name || "N/A"}
                    </span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Brand:</span>
                    <span className="meta-value">
                      {product.brand?.name || "N/A"}
                    </span>
                  </div>
                  {selectedVariant &&
                    selectedVariant.countInStock !== undefined &&
                    selectedVariant.countInStock !== null && (
                      <div className="meta-item">
                        <span className="meta-label">Stock:</span>
                        <span
                          className={`meta-value ${
                            selectedVariant.countInStock <= 5
                              ? "text-warning"
                              : ""
                          }`}
                        >
                          {selectedVariant.countInStock > 0
                            ? `${selectedVariant.countInStock} in stock`
                            : "Out of stock"}
                        </span>
                      </div>
                    )}
                  {product.tags && (
                    <div className="meta-item">
                      <span className="meta-label">Tags:</span>
                      <div className="meta-tags">
                        {Array.isArray(product.tags) ? (
                          product.tags.map((tag, index) => (
                            <Badge key={index} className="me-1 tag-badge">
                              {tag}
                            </Badge>
                          ))
                        ) : (
                          <Badge bg="secondary">{product.tags}</Badge>
                        )}
                      </div>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </div>
          </Col>
        </Row>
      </Container>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="related-products-section py-5 bg-light">
          <Container>
            <div className="section-header text-center mb-5">
              <h2 className="section-title">Recommended Products</h2>
              <p className="section-subtitle text-muted">
                You might also like these products
              </p>
            </div>
            <Row>
              {relatedProducts.map((relatedProduct: any) => {
                const { price, originalPrice, priceRange } =
                  getRelatedProductPrice(relatedProduct);
                const hasDiscount = originalPrice > 0 && originalPrice > price;
                const defaultVariant =
                  relatedProduct.variants?.find((v: any) => v.isDefault) ||
                  relatedProduct.variants?.[0];
                const isInRelatedWishlist = defaultVariant
                  ? isInWishlist(defaultVariant.id)
                  : false;
                const averageRating = relatedProduct.averageRating || 0;

                return (
                  <Col key={relatedProduct.id} lg={3} md={6} className="mb-4">
                    <Card className="related-product-card h-100">
                      <div className="related-product-image-wrapper">
                        {hasDiscount && (
                          <Badge bg="danger" className="discount-badge">
                            {Math.round(
                              ((originalPrice - price) / originalPrice) * 100
                            )}
                            %
                          </Badge>
                        )}
                        <img
                          src={
                            getRelatedProductImage(relatedProduct) ||
                            "/placeholder.svg"
                           || "/placeholder.svg"}
                          alt={relatedProduct.name || "Product"}
                          className="related-product-image"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = "/images/shop-img-01.jpg";
                          }}
                        />
                        <div className="related-product-overlay">
                          <div className="related-product-actions">
                            <Button
                              variant="light"
                              size="sm"
                              className="action-btn"
                              onClick={() =>
                                handleRelatedProductQuickView(relatedProduct)
                              }
                              title="Quick View"
                            >
                              <i className="bi bi-eye"></i>
                            </Button>
                            <Button
                              variant="light"
                              size="sm"
                              className="action-btn"
                              onClick={() =>
                                handleRelatedProductWishlist(relatedProduct)
                              }
                              title={
                                isInRelatedWishlist
                                  ? "Remove from Wishlist"
                                  : "Add to Wishlist"
                              }
                            >
                              <i
                                className={`bi ${
                                  isInRelatedWishlist
                                    ? "bi-heart-fill text-danger"
                                    : "bi-heart"
                                }`}
                              ></i>
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              className="action-btn"
                              onClick={() =>
                                handleRelatedProductAddToCart(relatedProduct)
                              }
                              title="Add to Cart"
                            >
                              <i className="bi bi-cart3"></i>
                            </Button>
                          </div>
                        </div>
                      </div>
                      <Card.Body>
                        <h6 className="related-product-title">
                          <Link
                            to={`/shop-detail/${relatedProduct.id}`}
                            className="text-decoration-none text-dark"
                          >
                            {relatedProduct.name || "Unknown Product"}
                          </Link>
                        </h6>
                        <div className="related-product-rating mb-2">
                          {renderRelatedProductStars(averageRating)}
                        </div>
                        <div className="related-product-price">
                          {hasDiscount ? (
                            <>
                              <span className="text-decoration-line-through text-muted me-2">
                                USD {originalPrice}
                              </span>
                              <span className="text-primary fw-bold">
                                USD {price}
                              </span>
                            </>
                          ) : (
                            <span className="text-primary fw-bold">
                              {priceRange || `USD ${price}`}
                            </span>
                          )}
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                );
              })}
            </Row>
          </Container>
        </div>
      )}

      {/* Image Modal */}
      <Modal
        show={showImageModal}
        onHide={() => setShowImageModal(false)}
        zIndex={10000000}
        size="lg"
        centered
      >
        <Modal.Header closeButton className="border-0">
          <Modal.Title>Product Image</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center p-0 modal-fixed-body">
          <div className="main-image-wrapper modal-main-image-wrapper">
            <img
              src={modalImage || "/placeholder.svg"}
              alt="Product"
              className="img-fluid modal-main-img"
            />
          </div>
          {allImages.length > 1 && (
            <div className="thumbnail-wrapper thumbnail-scroll-container">
              <button
                className="thumb-nav prev rounded-circle btn-outline-light"
                onClick={() => scrollThumbnailsModal("prev")}
              >
                <i className="bi bi-arrow-left"></i>
              </button>
              <div
                className="thumbnail-scroll-container"
                ref={thumbnailModalRef}
              >
                <div className="thumbnail-container">
                  {allImages.map((src, idx) => (
                    <div
                      key={idx}
                      className={`thumbnail-item ${
                        activeThumbnailIndex === idx ? "active" : ""
                      }`}
                      onClick={() => handleImageClick(src, idx)}
                    >
                      <img
                        src={src || "/images/shop-img-01.jpg"}
                        alt={`Thumbnail ${idx + 1}`}
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = "/images/shop-img-01.jpg";
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <button
                className="thumb-nav next rounded-circle btn-outline-light"
                onClick={() => scrollThumbnailsModal("next")}
              >
                <i className="bi bi-arrow-right"></i>
              </button>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default ShopDetail;
