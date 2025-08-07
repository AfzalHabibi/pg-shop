import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { AppDispatch, RootState } from "../redux/store";
import { fetchFeaturedProductVariants, fetchPopularProducts, Product } from "../redux/slices/productSlice";
import { addToCart } from "../redux/slices/cartSlice";
import { useWishlist } from "../hooks/useWishlist";
import "../styles/home.css"

// Interface for popular product variant data
interface PopularVariant {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  primaryImage: string;
  primaryImageId: number;
  sku: string;
  size?: string;
  color?: string;
  countInStock: number;
  attributes?: any;
  salesCount: number;
  viewCount: number;
  isFeatured: boolean;
  product?: {
    id: number;
    name: string;
    brand?: any;
    category?: {
      name: string;
    };
  };
}

const Landing: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { featuredProducts, featuredProductsLoading } = useSelector((state: RootState) => state.products);
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { popularProducts, popularProductsLoading, popularProductsError } = useSelector((state: RootState) => state.products);

  // Type cast popularProducts to PopularVariant[] since that's what the API returns
  const popularVariants = popularProducts as unknown as PopularVariant[];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [currentProductSlide, setCurrentProductSlide] = useState(0);
  const [isProductAutoPlaying, setIsProductAutoPlaying] = useState(true);
  const [isSliding, setIsSliding] = useState(false);

  const carouselImages = [
    "h4-rev-img.jpg",
    "h4-rev-img2.jpg",
    "h4-rev-img3.jpg"
  ];

  useEffect(() => {
    // Fetch featured products on component mount
    dispatch(fetchFeaturedProductVariants({ limit: 10, variantIsFeatured: true }));
    // Fetch most popular products (by views/orders)
    dispatch(fetchPopularProducts()); // Fetch top 5 popular products
  }, [dispatch]);

  // Console log popular products data when it changes
  useEffect(() => {
    console.log("=== POPULAR PRODUCTS DEBUG ===");
    console.log("Popular Products Loading:", popularProductsLoading);
    console.log("Popular Products Error:", popularProductsError);
    console.log("Popular Products Data:", popularProducts);
    console.log("Popular Variants (typed):", popularVariants);
    console.log("Popular Products Length:", popularProducts?.length || 0);
    if (popularVariants && popularVariants.length > 0) {
      console.log("First Popular Variant:", popularVariants[0]);
      console.log("First Variant Image:", getVariantImage(popularVariants[0]));
      console.log("First Variant Name:", getVariantName(popularVariants[0]));
      console.log("First Variant Price:", getVariantPrice(popularVariants[0]));
    }
    console.log("===============================");
  }, [popularProducts, popularProductsLoading, popularProductsError, popularVariants]);

  // Auto-advance carousel
  useEffect(() => {
    if (!isAutoPlaying) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselImages.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [isAutoPlaying, carouselImages.length]);

  // Auto-advance product carousel
  useEffect(() => {
    if (!isProductAutoPlaying || !featuredProducts || featuredProducts.length === 0 || isSliding) return;

    const totalSlides = getTotalSlides();
    if (totalSlides <= 1) return;

    const timer = setInterval(() => {
      if (!isSliding) {
        handleNextSlide();
      }
    }, 3000);

    return () => clearInterval(timer);
  }, [isProductAutoPlaying, featuredProducts, isSliding]);

  // Handle Bootstrap carousel events
  useEffect(() => {
    const carousel = document.getElementById('featuredProductsCarousel');
    if (carousel) {
      const handleSlideEvent = (event: any) => {
        setCurrentProductSlide(event.to);
      };

      carousel.addEventListener('slid.bs.carousel', handleSlideEvent);

      return () => {
        carousel.removeEventListener('slid.bs.carousel', handleSlideEvent);
      };
    }
  }, []);

  // Handle window resize for responsive carousel
  useEffect(() => {
    const handleResize = () => {
      // Reset to first slide on resize to avoid issues
      setCurrentProductSlide(0);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Helper function to get items per slide based on screen size
  const getItemsPerSlide = () => {
    if (typeof window !== 'undefined') {
      if (window.innerWidth < 576) return 1; // xs
      if (window.innerWidth < 768) return 2; // sm
      if (window.innerWidth < 992) return 3; // md
      if (window.innerWidth < 1200) return 4; // lg
      return 5; // xl and above
    }
    return 5;
  };

  // Helper function to get visible items for the current slide (for one-by-one scrolling)
  const getVisibleProducts = () => {
    if (!featuredProducts || featuredProducts.length === 0) return [];
    
    const itemsPerSlide = getItemsPerSlide();
    const startIndex = currentProductSlide;
    const endIndex = Math.min(startIndex + itemsPerSlide, featuredProducts.length);
    
    return featuredProducts.slice(startIndex, endIndex);
  };

  // Helper function to get total possible slides (for one-by-one scrolling)
  const getTotalSlides = () => {
    if (!featuredProducts || featuredProducts.length === 0) return 0;
    const itemsPerSlide = getItemsPerSlide();
    return Math.max(0, featuredProducts.length - itemsPerSlide + 1);
  };

  // Navigation functions for one-by-one scrolling with smooth animation
  const handlePrevSlide = () => {
    const totalSlides = getTotalSlides();
    if (totalSlides > 1 && !isSliding) {
      setIsSliding(true);
      
      // Add sliding class for animation
      const carousel = document.getElementById('featuredProductsCarousel');
      if (carousel) {
        carousel.classList.add('sliding');
      }
      
      setTimeout(() => {
        setCurrentProductSlide((prev) => prev > 0 ? prev - 1 : totalSlides - 1);
        
        // Remove sliding class after transition
        setTimeout(() => {
          if (carousel) {
            carousel.classList.remove('sliding');
          }
          setIsSliding(false);
        }, 100);
      }, 50);
    }
  };

  const handleNextSlide = () => {
    const totalSlides = getTotalSlides();
    if (totalSlides > 1 && !isSliding) {
      setIsSliding(true);
      
      // Add sliding class for animation
      const carousel = document.getElementById('featuredProductsCarousel');
      if (carousel) {
        carousel.classList.add('sliding');
      }
      
      setTimeout(() => {
        setCurrentProductSlide((prev) => prev < totalSlides - 1 ? prev + 1 : 0);
        
        // Remove sliding class after transition
        setTimeout(() => {
          if (carousel) {
            carousel.classList.remove('sliding');
          }
          setIsSliding(false);
        }, 100);
      }, 50);
    }
  };

  // Smooth slide change for indicators
  const handleSlideChange = (slideIndex: number) => {
    if (slideIndex !== currentProductSlide && !isSliding) {
      setIsSliding(true);
      
      const carousel = document.getElementById('featuredProductsCarousel');
      if (carousel) {
        carousel.classList.add('sliding');
      }
      
      setTimeout(() => {
        setCurrentProductSlide(slideIndex);
        
        setTimeout(() => {
          if (carousel) {
            carousel.classList.remove('sliding');
          }
          setIsSliding(false);
        }, 100);
      }, 50);
    }
  };

  // Helper function to get product image
  const getProductImage = (product: Product) => {
    if (product.variants && product.variants.length > 0) {
      const featuredVariant = product.variants.find(v => v.isFeatured) || product.variants[0];

      if (featuredVariant.variantImages && featuredVariant.variantImages.length > 0) {
        return featuredVariant.variantImages[0].url;
      }

      if (featuredVariant.images) {
        const images = Array.isArray(featuredVariant.images) ? featuredVariant.images : JSON.parse(featuredVariant.images || '[]');
        if (images.length > 0) {
          return images[0];
        }
      }
    }

    return "/images/04-product-01.jpg";
  };

  // Helper function to get product price
  const getProductPrice = (product: Product) => {
    if (!product.variants || product.variants.length === 0) {
      return "USD 0";
    }

    const featuredVariant = product.variants.find(v => v.isFeatured) || product.variants[0];
    return `USD ${featuredVariant.price || 0}`;
  };

  // Helper function to get product name
  const getProductName = (product: Product) => {
    if (!product.variants || product.variants.length === 0) {
      return product.name || "Product";
    }

    const featuredVariant = product.variants.find(v => v.isFeatured) || product.variants[0];
    return featuredVariant.name || product.name || "Product";
  };

  // Helper functions for variant data (for popular products)
  const getVariantImage = (variant: PopularVariant) => {
    return variant?.primaryImage || "/images/04-product-01.jpg";
  };

  const getVariantPrice = (variant: PopularVariant) => {
    return `USD ${variant?.price || 0}`;
  };

  const getVariantName = (variant: PopularVariant) => {
    return variant?.name || variant?.product?.name || "Product";
  };

  // Handle add to cart functionality for variants (popular products)
  const handleAddVariantToCart = (variant: PopularVariant) => {
    if (!variant) {
      toast.error("Product variant not available");
      return;
    }

    if ((variant.countInStock || 0) <= 0) {
      toast.error("Product is out of stock");
      return;
    }

    const cartItem = {
      id: variant.id,
      productId: variant.product?.id || 0,
      variantId: variant.id,
      name: getVariantName(variant),
      price: variant.price || 0,
      originalPrice: variant.originalPrice,
      sku: variant.sku,
      quantity: 1,
      image: getVariantImage(variant),
      type: variant.product?.category?.name || "product",
      maxQuantity: variant.countInStock || 0,
      attributes: variant.attributes
    };

    dispatch(addToCart(cartItem));
    toast.success(`${getVariantName(variant)} added to cart!`);
  };

  // Handle add to cart functionality
  const handleAddToCart = (product: Product) => {
    const featuredVariant = product.variants?.find(v => v.isFeatured) || product.variants?.[0];
    if (!featuredVariant) {
      toast.error("Product variant not available");
      return;
    }

    if ((featuredVariant.countInStock || 0) <= 0) {
      toast.error("Product is out of stock");
      return;
    }

    const cartItem = {
      id: featuredVariant.id || product.id || 0,
      productId: product.id || 0,
      variantId: featuredVariant.id || 0,
      name: `${product.name}${featuredVariant.name ? ` - ${featuredVariant.name}` : ""}`,
      price: featuredVariant.price || 0,
      originalPrice: featuredVariant.originalPrice,
      sku: featuredVariant.sku,
      quantity: 1,
      image: getProductImage(product),
      type: product.category?.name || "product",
      maxQuantity: featuredVariant.countInStock || 0,
      attributes: featuredVariant.attributes
    };

    dispatch(addToCart(cartItem));
    toast.success(`${product.name} added to cart!`);
  };

  // Handle wishlist functionality
  const handleWishlistToggle = (product: Product) => {
    const featuredVariant = product.variants?.find(v => v.isFeatured) || product.variants?.[0];
    if (!featuredVariant) {
      toast.error("Product variant not available");
      return;
    }

    toggleWishlist(featuredVariant.id);
  };

  const images = [
    "h4-insta-img1.jpg",
    "h4-insta-img2.jpg",
    "h4-insta-img3.jpg",
    "h4-insta-img4.jpg",
    "h4-insta-img5.jpg",
    "h4-insta-img6.jpg",
    "h4-insta-img7.jpg",
    "h4-insta-img8.jpg",
    "h4-insta-img9.jpg",
    "h4-insta-img10.jpg",
  ];

  return (
    <main>
      {/* Enhanced Carousel Section */}
      <div
        id="carouselExampleIndicators"
        className="carousel slide position-relative"
        data-bs-ride="carousel"
        data-bs-interval="4000"
        style={{ marginTop: 0 }}
        onMouseEnter={() => setIsAutoPlaying(false)}
        onMouseLeave={() => setIsAutoPlaying(true)}
      >
        {/* Indicators */}
        <div className="carousel-indicators">
          {carouselImages.map((_, index) => (
            <button
              key={index}
              type="button"
              data-bs-target="#carouselExampleIndicators"
              data-bs-slide-to={index}
              className={`${index === currentSlide ? "active" : ""} rounded-pill`}
              aria-current={index === currentSlide ? "true" : undefined}
              aria-label={`Slide ${index + 1}`}
              onClick={() => setCurrentSlide(index)}
            />
          ))}
        </div>

        {/* Slides */}
        <div className="carousel-inner">
          {carouselImages.map((img, index) => (
            <div
              className={`carousel-item ${index === currentSlide ? "active" : ""}`}
              key={index}
            >
              <div className="position-relative ">
                <img
                  src={`/images/${img}`}
                  className="d-block w-100"
                  alt={`Slide ${index + 1}`}
                  style={{ height: '100vh', objectFit: 'cover' }}
                />
                {/* Enhanced overlay */}
                <div className="position-absolute top-0 start-0 w-100 h-100"
                  style={{ background: 'linear-gradient(45deg, rgba(0,0,0,0.4), rgba(0,0,0,0.2))' }}>
                </div>
              </div>

              {/* Enhanced Caption Overlay */}
              <div className="position-absolute top-50 start-0 translate-middle-y ps-5 text-white" style={{ zIndex: 10, marginLeft: "10%", maxWidth: '600px' }}>
                <div className="animate__animated animate__fadeInUp">
                  <h1 className="display-4 fw-bold mb-4 lh-1">
                    Pure, handcrafted smudge sticks for deep energy cleansing
                  </h1>
                  <p className="lead mb-4 opacity-90">
                    Discover our premium collection of smudge sticks sourced from the finest gardens around the world.
                  </p>
                  <div className="d-flex gap-3">
                    <button className="btn btn-light btn-lg rounded-pill px-4 py-2 fw-semibold">
                      Explore Collection
                    </button>
                    <button className="btn btn-outline-light btn-lg rounded-pill px-4 py-2">
                      Learn More
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Enhanced Navigation Arrows */}
        <button
          className="carousel-control-prev"
          type="button"
          data-bs-target="#carouselExampleIndicators"
          data-bs-slide="prev"
          style={{ width: '5%' }}
        >
          <div className="bg-white bg-opacity-25 rounded-circle p-3 hover-lift">
            <span className="carousel-control-prev-icon" aria-hidden="true"></span>
          </div>
          <span className="visually-hidden">Previous</span>
        </button>
        <button
          className="carousel-control-next"
          type="button"
          data-bs-target="#carouselExampleIndicators"
          data-bs-slide="next"
          style={{ width: '5%' }}
        >
          <div className="bg-white bg-opacity-25 rounded-circle p-3 hover-lift">
            <span className="carousel-control-next-icon" aria-hidden="true"></span>
          </div>
          <span className="visually-hidden">Next</span>
        </button>
      </div>

      {/* Enhanced Product Carousel */}
      <section className="product-slider py-5 bg-light">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="display-5 fw-bold mb-3">Featured Products</h2>
            <p className="lead text-muted">Handpicked selection of our finest spices and herbs</p>
          </div>

          {/* Product Carousel */}
          <div
            id="featuredProductsCarousel"
            className={`carousel slide ${isSliding ? 'sliding' : ''}`}
            data-bs-ride="false"
            data-bs-interval="false"
            onMouseEnter={() => setIsProductAutoPlaying(false)}
            onMouseLeave={() => setIsProductAutoPlaying(true)}
          >
            {/* Carousel Indicators */}
            {featuredProducts && getTotalSlides() > 1 && (
              <div className="carousel-indicators">
                {Array.from({ length: getTotalSlides() }).map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    className={`${index === currentProductSlide ? "active" : ""} rounded-pill`}
                    aria-current={index === currentProductSlide ? "true" : undefined}
                    aria-label={`Slide ${index + 1}`}
                    onClick={() => handleSlideChange(index)}
                    disabled={isSliding}
                  />
                ))}
              </div>
            )}

            {/* Carousel Content */}
            <div className="carousel-inner">
              {featuredProductsLoading ? (
                // Loading skeleton as single slide
                <div className="carousel-item active">
                  <div className="row g-4">
                    {Array.from({ length: getItemsPerSlide() }).map((_, index) => (
                      <div 
                        className={`col-6 col-sm-6 col-md-4 col-lg-${12/getItemsPerSlide()} col-xl-${Math.floor(12/5)}`} 
                        key={`loading-${index}`}
                      >
                        <div className="card border-0 shadow-sm h-100">
                          <div className="card-body p-3">
                            <div className="placeholder-glow">
                              <div className="placeholder bg-secondary rounded-circle mx-auto mb-3"
                                style={{ width: '170px', height: '170px' }}></div>
                              <div className="placeholder col-8 mx-auto mb-2"></div>
                              <div className="placeholder col-6 mx-auto"></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : featuredProducts.length > 0 && (
                // Single slide with visible products
                <div className="carousel-item active">
                  <div 
                    className="row g-4"
                    style={{
                      transform: `translateX(${isSliding ? '-20px' : '0'})`,
                      transition: 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
                    }}
                  >
                    {getVisibleProducts().map((product, index) => {
                      const itemsPerSlide = getItemsPerSlide();
                      const colClass = itemsPerSlide === 5 ? 'col-xl-2' : 
                                      itemsPerSlide === 4 ? 'col-lg-3' : 
                                      itemsPerSlide === 3 ? 'col-md-4' : 
                                      itemsPerSlide === 2 ? 'col-sm-6' : 'col-12';
                      
                      return (
                        <div 
                          className={`home-feature-card mb-3 col-6 col-sm-6 col-md-4 ${colClass}`}
                          key={product.id || `slide-${currentProductSlide}-${index}`}
                        >
                          <div className="image-wrapper mx-auto position-relative" style={{ width: '90%', aspectRatio: '1 / 1' }}>
                            <img
                              src={getProductImage(product) || "/placeholder.svg"}
                              alt={getProductName(product)}
                              className="img-fluid rounded-circle"
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e) => {
                                e.currentTarget.src = "/images/04-product-01.jpg";
                              }}
                            />

                            <div className="hover-icons-featured">
                              <button
                                className="btn btn-white btn-sm rounded-circle shadow-sm hover-lift"
                                onClick={() => handleAddToCart(product)}
                                title="Add to Cart"
                              >
                                <i className="bi bi-cart2 text-dark"></i>
                              </button>
                              <button
                                className="btn btn-white btn-sm rounded-circle shadow-sm hover-lift"
                                onClick={() => handleWishlistToggle(product)}
                                title={(() => {
                                  const featuredVariant = product.variants?.find(v => v.isFeatured) || product.variants?.[0];
                                  return featuredVariant && isInWishlist(featuredVariant.id) ? "Remove from Wishlist" : "Add to Wishlist";
                                })()}
                              >
                                <i className={`bi ${(() => {
                                  const featuredVariant = product.variants?.find(v => v.isFeatured) || product.variants?.[0];
                                  return featuredVariant && isInWishlist(featuredVariant.id) ? 'bi-heart-fill text-danger' : 'bi-heart text-dark';
                                })()}`}></i>
                              </button>
                              <Link to={`/shop-detail/${product.id}`} className="btn btn-white btn-sm rounded-circle shadow-sm hover-lift" title="View Details">
                                <i className="bi bi-eye"></i>
                              </Link>
                            </div>
                          </div>

                          <div className="text-center">
                            <h6 className="card-title mb-2 fw-semibold">{getProductName(product)}</h6>
                            <span className="fw-bold text-success fs-5">{getProductPrice(product)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Carousel Controls */}
            {featuredProducts && getTotalSlides() > 1 && (
              <>
                <button
                  className="carousel-control-prev"
                  type="button"
                  onClick={handlePrevSlide}
                  disabled={isSliding}
                  style={{ width: '5%' }}
                >
                  <div className="bg-white bg-opacity-75 rounded-circle p-3 hover-lift">
                    <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                  </div>
                  <span className="visually-hidden">Previous</span>
                </button>
                <button
                  className="carousel-control-next"
                  type="button"
                  onClick={handleNextSlide}
                  disabled={isSliding}
                  style={{ width: '5%' }}
                >
                  <div className="bg-white bg-opacity-75 rounded-circle p-3 hover-lift">
                    <span className="carousel-control-next-icon" aria-hidden="true"></span>
                  </div>
                  <span className="visually-hidden">Next</span>
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Enhanced About Section */}
      <section className="about-section py-5">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-md-6">
              <div className="pe-lg-4">
                <p className="text-uppercase text-muted fw-semibold mb-2 tracking-wider">since 1982</p>
                <h2 className="display-4 fw-bold mb-4 text-dark">Peony Apparel</h2>
                <p className="lead text-muted mb-4 lh-lg">
                  "Welcome to [Your Brand Name] – Where Comfort Meets Attitude
                  We craft laid-back, statement-making apparel for free spirits who love bold vibes and effortless style.
                  From cheeky graphic tees to whimsical, flowy pants, every piece is designed for comfort, self-expression,
                  and everyday magic. Whether you’re lounging, running errands, or making a statement, our unisex fits and
                  playful designs have you covered. Sustainable fabrics, easy care, and vibes that speak for themselves."
                </p>
                <Link to="#" className="btn btn-outline-success btn-lg rounded-pill px-4 py-2 hover-lift">
                  <span>Read more</span>
                </Link>
              </div>
            </div>
            <div className="col-md-6">
              <div className="row g-3">
                <div className="col-6">
                  <img
                    src="/images/bg-1.jpg"
                    alt="bg-1"
                    className="img-fluid rounded-3 shadow hover-lift"
                    style={{ height: '400px', objectFit: 'cover' }}
                  />
                </div>
                <div className="col-6">
                  <img
                    src="/images/bg-2.jpg"
                    alt="bg-2"
                    className="img-fluid rounded-3 shadow hover-lift mt-4"
                    style={{ height: '400px', objectFit: 'cover' }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Intro Section */}
      <section className="intro-section py-5 bg-light">
        <div className="container-fluid p-0">
          <div className="row g-0">
            <div className="col-lg-6">
              <div className="h-100">
                <img
                  src="/images/h4-img3.jpg"
                  alt="Herbs on spoons"
                  className="img-fluid w-100 h-100"
                  style={{ objectFit: 'cover', minHeight: '500px' }}
                />
              </div>
            </div>
            <div className="col-lg-6 d-flex align-items-center"
              style={{
                background: 'linear-gradient(135deg, #eaf6ec 0%, #f8f9fa 100%)',
                minHeight: '500px'
              }}>
              <div className="p-5 text-center w-100">
                <div className="mb-4">
                  <img
                    src="/images/testimonials-img1.jpg"
                    alt="Anna Maria Loren"
                    className="rounded-circle border border-3 border-white shadow-sm"
                    style={{ width: "80px", height: "80px", objectFit: "cover" }}
                  />
                </div>
                <blockquote className="blockquote mb-4">
                  <p className="fs-4 fst-italic text-muted lh-lg">
                    "Lorem ipsum dolor sit amet este, consecte adipiscing elit, sed do eiusmod tempor incid"
                  </p>
                </blockquote>
                <div className="mb-3">
                  {[...Array(5)].map((_, i) => (
                    <i key={i} className="bi bi-star-fill text-warning me-1"></i>
                  ))}
                </div>
                <cite className="fw-bold fs-5 text-dark">Anna Maria Loren</cite>
                <div className="d-flex align-items-center justify-content-center mt-4 pt-3 border-top">
                  <img
                    src="/images/h4-icon-img-100x100.png"
                    alt="Leaf Icon"
                    className="me-3"
                    style={{ width: "40px", height: "40px" }}
                  />
                  <span className="text-muted">Verified Customer</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Products Section */}
      <section className="collection-section py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="display-4 fw-bold mb-3">MOST POPULAR PRODUCTS</h2>
            <p className="lead text-muted mx-auto" style={{ maxWidth: '600px' }}>
              Discover our most viewed and most ordered products, loved by our customers!
            </p>
          </div>
          <div className="row g-4">
            {/* Left: Most popular product variant */}
            <div className="col-12 col-lg-6">
              <div className="collection-section-box-img rounded-3 shadow-lg overflow-hidden position-relative h-100">
                {popularProductsLoading ? (
                  <div className="bg-light d-flex align-items-center justify-content-center" style={{ height: '100%', minHeight: 400 }}>
                    <div className="spinner-border text-success" />
                  </div>
                ) : popularVariants && popularVariants.length > 0 ? (
                  <>
                    <img
                      src={getVariantImage(popularVariants[0])}
                      alt={getVariantName(popularVariants[0])}
                      className="img-fluid w-100 hover-scale"
                      style={{ height: '500px', objectFit: 'cover' }}
                    />
                    {/* Hover Icons */}
                    <div className="hover-icons">
                      <button
                        className="btn btn-white btn-sm rounded-circle shadow-sm"
                        onClick={() => handleAddVariantToCart(popularVariants[0])}
                        title="Add to Cart"
                      >
                        <i className="bi bi-cart2"></i>
                      </button>
                      <button
                        className="btn btn-white btn-sm rounded-circle shadow-sm"
                        onClick={() => toggleWishlist(popularVariants[0].id)}
                        title="Add to Wishlist"
                      >
                        <i className="bi bi-heart"></i>
                      </button>
                      <Link
                        to={`/shop-detail/${popularVariants[0].product?.id || popularVariants[0].id}`}
                        className="btn btn-white btn-sm rounded-circle shadow-sm"
                        title="View Details"
                      >
                        <i className="bi bi-eye"></i>
                      </Link>
                    </div>
                    <div className="position-absolute bottom-0 start-0 w-100 p-4 text-white"
                      style={{
                        background: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
                        backgroundSize: '100% 200%',
                        backgroundPosition: 'bottom'
                      }}>
                      <h3 className="fw-bold mb-2">{getVariantName(popularVariants[0])}</h3>
                      <div className="d-flex align-items-center gap-2">
                        <span className="fs-5 fw-semibold">{getVariantPrice(popularVariants[0])}</span>
                        {popularVariants[0]?.originalPrice && popularVariants[0].originalPrice > popularVariants[0].price && (
                          <span className="text-decoration-line-through text-light opacity-75">
                            USD {popularVariants[0].originalPrice}
                          </span>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <img
                    src="/images/h4-img9-600x796.png"
                    alt="Main Collection"
                    className="img-fluid w-100 hover-scale"
                    style={{ height: '500px', objectFit: 'cover' }}
                  />
                )}
              </div>
            </div>
            {/* Right: Next 4 most popular product variants */}
            <div className="col-12 col-lg-6">
              <div className="row g-4">
                {popularProductsLoading
                  ? Array.from({ length: 4 }).map((_, idx) => (
                    <div className="col-6" key={`popular-loading-${idx}`}>
                      <div className="card border-0 shadow-sm h-100">
                        <div className="card-body p-3">
                          <div className="placeholder-glow">
                            <div className="placeholder bg-secondary rounded mb-3" style={{ width: '100%', height: '200px' }}></div>
                            <div className="placeholder col-8 mx-auto mb-2"></div>
                            <div className="placeholder col-6 mx-auto"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                  : (popularVariants?.slice(1, 5).length > 0
                    ? popularVariants.slice(1, 5)
                    : [null, null, null, null]
                  ).map((variant, idx) => (
                    <div className="col-6" key={`popular-item-${idx}`}>
                      <div className="card border-0 shadow-sm hover-lift position-relative overflow-hidden spice-card h-100">
                        <div className="position-relative">
                          <img
                            src={variant ? getVariantImage(variant) : "/images/04-product-10.jpg"}
                            alt={variant ? getVariantName(variant) : "Product"}
                            className="card-img-top"
                            style={{ height: '200px', objectFit: 'cover' }}
                          />
                          <div className="hover-icons" style={{ zIndex: 15 }}>
                            <button
                              className="btn btn-white btn-sm rounded-circle shadow-sm"
                              onClick={() => handleAddVariantToCart(variant)}
                              disabled={!variant}
                            >
                              <i className="bi bi-cart2"></i>
                            </button>
                            <button
                              className="btn btn-white btn-sm rounded-circle shadow-sm"
                              onClick={() => {
                                if (variant) {
                                  toggleWishlist(variant.id);
                                }
                              }}
                              disabled={!variant}
                            >
                              <i className="bi bi-heart"></i>
                            </button>
                            <Link
                              to={variant ? `/shop-detail/${variant.product?.id || variant.id}` : "#"}
                              className="btn btn-white btn-sm rounded-circle shadow-sm"
                            >
                              <i className="bi bi-eye"></i>
                            </Link>
                          </div>
                        </div>
                        <div className="card-body text-center">
                          <h6 className="card-title fw-semibold text-truncate">
                            {variant ? getVariantName(variant) : "Product"}
                          </h6>
                          <div className="d-flex align-items-center justify-content-center gap-2">
                            <span className="fw-bold text-success fs-5">
                              {variant ? getVariantPrice(variant) : "USD 37"}
                            </span>
                            {variant?.originalPrice && variant.originalPrice > variant.price && (
                              <span className="text-muted text-decoration-line-through small">
                                USD {variant.originalPrice}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Clients Section */}
      <section className="client-section py-5 bg-light">
        <div className="container text-center">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <h3 className="display-6 fw-normal mb-5 text-muted lh-lg">
                "From classic blends to rare and exotic finds, we strive to offer something for everyone to enjoy."
              </h3>
            </div>
          </div>
          <div className="row align-items-center justify-content-center g-4">
            {[
              "h4-client1.png",
              "h4-client2.png",
              "h4-client3.png",
              "h4-client4.png",
              "h4-client5.png",
            ].map((img, index) => (
              <div className="col-6 col-md-4 col-lg-2" key={index}>
                <div className="client-card p-3">
                  <img
                    src={`/images/${img}`}
                    alt={`Client ${index + 1}`}
                    className="img-fluid opacity-75 hover-opacity-100 transition-all"
                    style={{ filter: 'grayscale(100%)', transition: 'all 0.3s ease' }}
                    onMouseEnter={(e) => e.currentTarget.style.filter = 'grayscale(0%)'}
                    onMouseLeave={(e) => e.currentTarget.style.filter = 'grayscale(100%)'}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced Shop Section */}
      <section className="shop-section py-5">
        <div className="container-fluid p-0">
          <div className="row g-0 shadow-lg rounded-3 overflow-hidden mx-3">
            <div className="col-lg-4">
              <img
                src="/images/h4-img5.png"
                alt="Left Image"
                className="img-fluid w-100 h-100"
                style={{ objectFit: 'cover', minHeight: '400px' }}
              />
            </div>
            <div className="col-lg-4 d-flex align-items-center justify-content-center text-center text-white"
              style={{
                background: 'linear-gradient(135deg, #18534b 0%, #2d6a5f 100%)',
                minHeight: '400px'
              }}>
              <div className="p-4">
                <img
                  src="/images/h4-img6.png"
                  alt="Center Plate"
                  className="rounded-circle mb-4 border border-3 border-white shadow"
                  style={{ width: '150px', height: '150px', objectFit: 'cover' }}
                />
                <h2 className="display-6 fw-bold mb-4">Paradise on your plate</h2>
                <Link
                  to="/shop"
                  className="btn btn-light btn-lg rounded-pill px-4 py-2 fw-semibold hover-lift"
                >
                  Shop now
                </Link>
              </div>
            </div>
            <div className="col-lg-4">
              <img
                src="/images/h4-img7.jpg"
                alt="Right Image"
                className="img-fluid w-100 h-100"
                style={{ objectFit: 'cover', minHeight: '400px' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Line Section */}
      <section className="line-section py-5 bg-light">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-center align-items-center gap-4 text-center">
            <img src="/images/h1-img4.jpg" alt="img1" className="line-img rounded-circle shadow-sm" />
            <span className="line-text fw-semibold fs-4">PEONY FRAGRANCES</span>
            <img src="/images/h1-img6.jpg" alt="img2" className="line-img rounded-circle shadow-sm" />
            <span className="line-text fw-semibold fs-4">ARE MADE FROM 100% PURE</span>
            <img src="/images/h1-img3.jpg" alt="img3" className="line-img rounded-circle shadow-sm" />
            <span className="line-text fw-semibold fs-4">ORGANIC SAGES FROM CHINA, CHILE, ARABICA</span>
            <img src="/images/h1-img5.jpg" alt="img4" className="line-img rounded-circle shadow-sm" />
            <span className="line-text fw-semibold fs-4">PEONY SAGES</span>
          </div>
        </div>
      </section>

      {/* Enhanced Picture Section */}
      <section className="pictures-section py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="display-5 fw-bold mb-3">Follow Us on Instagram</h2>
            <p className="lead text-muted">@peonysices</p>
          </div>
          <div className="row g-3">
            {images.map((img, idx) => (
              <div className="col-6 col-sm-4 col-md-3 col-lg-3" key={idx}>
                <div className="picture-card position-relative overflow-hidden rounded-3 shadow-sm hover-lift">
                  <img
                    src={`/images/${img}`}
                    alt={`pic-${idx + 1}`}
                    className="img-fluid w-100"
                    style={{ aspectRatio: '1/1', objectFit: 'cover' }}
                  />
                  <div className="position-absolute top-0 start-0 w-100 h-100 bg-dark bg-opacity-25 opacity-0 hover-opacity-100 d-flex align-items-center justify-content-center transition-all">
                    <i className="bi bi-instagram text-white fs-3"></i>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};

export default Landing;
