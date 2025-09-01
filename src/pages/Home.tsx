"use client"

import type React from "react"
import { useEffect, useState, useRef } from "react"
import { Link } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { toast } from "react-toastify"
import type { AppDispatch, RootState } from "../redux/store"
import { fetchFeaturedProductVariants, fetchPopularProducts, type Product, setFeaturedProducts, setPopularProducts } from "../redux/slices/productSlice"
import { addToCart } from "../redux/slices/cartSlice"
import { useWishlist } from "../hooks/useWishlist"
import "../styles/home.css"
import CustomLoader from "../components/ui/CustomLoader"
import type { ProductVariant as PopularVariant } from "../redux/slices/productSlice"
import { useScrollAnimation } from "../hooks/useScrollAnimation";

// Slide content interface
interface SlideContent {
  image: string
  title: string
  subtitle: string
  primaryButton: string
  secondaryButton: string
}

const FEATURED_CACHE_KEY = 'featuredProducts_v1';
const POPULAR_CACHE_KEY = 'popularProducts_v1';

const Landing: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { featuredProducts, featuredProductsLoading } = useSelector((state: RootState) => state.products)
  const { isInWishlist, toggleWishlist } = useWishlist()
  const { popularProducts, popularProductsLoading, popularProductsError } = useSelector(
    (state: RootState) => state.products,
  )

  const hasFetchedFeatured = useRef(false)
  const hasFetchedPopular = useRef(false)

  const [isInitialFeaturedLoad, setIsInitialFeaturedLoad] = useState(true)
  const [isInitialPopularLoad, setIsInitialPopularLoad] = useState(true)
  const [showFeaturedLoader, setShowFeaturedLoader] = useState(false)
  const [showPopularLoader, setShowPopularLoader] = useState(false)
  const mountedRef = useRef(false)

  // For page title
  useEffect(() => {
    document.title = "Home | Parisian Gypsy";
  }, []);

  // animation on scroll (generic)
  const refs = {
    about: useRef(null),
    line: useRef(null),
    popProduct: useRef(null),
    brand: useRef(null),
    picture: useRef(null),
  };
  const visible = useScrollAnimation(refs);

  // Type cast popularProducts to PopularVariant[] since that's what the API returns
  const popularVariants = popularProducts as unknown as PopularVariant[]

  const [currentSlide, setCurrentSlide] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)
  const [currentProductSlide, setCurrentProductSlide] = useState(0)
  const [isProductAutoPlaying, setIsProductAutoPlaying] = useState(true)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [windowWidth, setWindowWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1200)

  // Dynamic slide content
  const slideContent: SlideContent[] = [
    {
      image: "h4-rev-img.jpg",
      title: "Pure, handcrafted smudge sticks for deep energy cleansing",
      subtitle: "Discover our premium collection of smudge sticks sourced from the finest gardens around the world.",
      primaryButton: "Explore Collection",
      secondaryButton: "Learn More",
    },
    {
      image: "h4-rev-img2.jpg",
      title: "Organic herbs and spices for mindful living",
      subtitle: "Experience the power of nature with our carefully curated selection of organic wellness products.",
      primaryButton: "Shop Herbs",
      secondaryButton: "View Benefits",
    },
    {
      image: "h4-rev-img3.jpg",
      title: "Sacred rituals meet modern wellness",
      subtitle: "Transform your daily routine with our authentic ceremonial products and healing Botanicals.",
      primaryButton: "Start Journey",
      secondaryButton: "Read Stories",
    },
  ]

  // Preload hero images
  useEffect(() => {
    slideContent.forEach((slide) => {
      const img = new Image();
      img.src = `/images/${slide.image}`;
    });
  }, []);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true

      // Load cached featured products
      const cachedFeatured = localStorage.getItem(FEATURED_CACHE_KEY)
      if (cachedFeatured) {
        try {
          const parsed = JSON.parse(cachedFeatured)
          dispatch(setFeaturedProducts(parsed))
          setIsInitialFeaturedLoad(false)
          setShowFeaturedLoader(false)
        } catch (e) {
          console.error('Invalid featured products cache', e)
          setShowFeaturedLoader(true)
        }
      } else {
        setShowFeaturedLoader(true)
      }

      // Always fetch to update featured products
      dispatch(fetchFeaturedProductVariants({ limit: 10, variantIsFeatured: true }))

      // Load cached popular products
      const cachedPopular = localStorage.getItem(POPULAR_CACHE_KEY)
      if (cachedPopular) {
        try {
          const parsed = JSON.parse(cachedPopular)
          dispatch(setPopularProducts(parsed))
          setIsInitialPopularLoad(false)
          setShowPopularLoader(false)
        } catch (e) {
          console.error('Invalid popular products cache', e)
          setShowPopularLoader(true)
        }
      } else {
        setShowPopularLoader(true)
      }

      // Always fetch to update popular products
      dispatch(fetchPopularProducts())
    }
  }, [dispatch])

  // Cache featured products when updated
  useEffect(() => {
    if (featuredProducts && featuredProducts.length > 0) {
      localStorage.setItem(FEATURED_CACHE_KEY, JSON.stringify(featuredProducts))
    }
  }, [featuredProducts])

  // Cache popular products when updated
  useEffect(() => {
    if (popularProducts && popularProducts.length > 0) {
      localStorage.setItem(POPULAR_CACHE_KEY, JSON.stringify(popularProducts))
    }
  }, [popularProducts])

  useEffect(() => {
    if (isInitialFeaturedLoad && featuredProducts && featuredProducts.length > 0) {
      // Add small delay to prevent jerk effect
      const timer = setTimeout(() => {
        setIsInitialFeaturedLoad(false)
        setShowFeaturedLoader(false)
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [featuredProducts, isInitialFeaturedLoad])

  useEffect(() => {
    if (isInitialPopularLoad && popularVariants && popularVariants.length > 0) {
      // Add small delay to prevent jerk effect
      const timer = setTimeout(() => {
        setIsInitialPopularLoad(false)
        setShowPopularLoader(false)
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [popularVariants, isInitialPopularLoad])

  useEffect(() => {
    if (!featuredProductsLoading && showFeaturedLoader) {
      const timer = setTimeout(() => {
        setShowFeaturedLoader(false)
        setIsInitialFeaturedLoad(false)
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [featuredProductsLoading, showFeaturedLoader])

  useEffect(() => {
    if (!popularProductsLoading && showPopularLoader) {
      const timer = setTimeout(() => {
        setShowPopularLoader(false)
        setIsInitialPopularLoad(false)
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [popularProductsLoading, showPopularLoader])

  // Handle window resize for responsive carousel
  useEffect(() => {
    const handleResize = () => {
      // Update window width state
      setWindowWidth(window.innerWidth)
      // Reset to first slide on resize to prevent layout issues
      setCurrentProductSlide(0)
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  // Auto-advance main carousel
  useEffect(() => {
    if (!isAutoPlaying) return

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slideContent.length)
    }, 4000)

    return () => clearInterval(timer)
  }, [isAutoPlaying, slideContent.length])

  // Auto-advance product carousel (one-by-one movement)
  useEffect(() => {
    if (!isProductAutoPlaying || !featuredProducts || featuredProducts.length === 0 || isTransitioning) return

    const maxSlides = getMaxSlides()
    if (maxSlides <= 1) return

    const timer = setInterval(() => {
      if (!isTransitioning) {
        setCurrentProductSlide((prev) => Math.min(prev + 1, maxSlides - 1))
      }
    }, 4000) // Increased interval for better UX

    return () => clearInterval(timer)
  }, [isProductAutoPlaying, featuredProducts, isTransitioning, windowWidth])

  // Helper function to get items per slide based on screen size
  const getItemsPerSlide = () => {
    const width = windowWidth
    if (width < 576) {
      return 2 // xs
    }
    if (width < 768) {
      return 3 // sm
    }
    if (width < 992) {
      return 4 // md
    }
    if (width < 1200) {
      return 4 // lg
    }
    return 5 // xl and above
  }

  // Helper function to get maximum slides (one-by-one movement)
  const getMaxSlides = () => {
    if (!featuredProducts || featuredProducts.length === 0) return 0
    const itemsPerSlide = getItemsPerSlide()

    // If we have fewer or equal products than items per slide, show only 1 slide
    if (featuredProducts.length <= itemsPerSlide) return 1

    // For one-by-one movement, we can slide until we reach the last full set
    // This ensures we always show the full itemsPerSlide count
    return featuredProducts.length - itemsPerSlide + 1
  }

  // Navigation functions with smooth transitions (one-by-one movement)
  const handlePrevSlide = () => {
    if (isTransitioning || currentProductSlide === 0) return

    setIsTransitioning(true)
    setCurrentProductSlide((prev) => Math.max(prev - 1, 0))

    setTimeout(() => setIsTransitioning(false), 600)
  }

  const handleNextSlide = () => {
    const maxSlides = getMaxSlides()
    if (isTransitioning || currentProductSlide >= maxSlides - 1) return

    setIsTransitioning(true)
    setCurrentProductSlide((prev) => Math.min(prev + 1, maxSlides - 1))

    setTimeout(() => setIsTransitioning(false), 600)
  }

  // Helper function to get product image
  const getProductImage = (product: Product) => {
    if (product.variants && product.variants.length > 0) {
      const featuredVariant = product.variants.find((v) => v.isFeatured) || product.variants[0]
      if (featuredVariant.variantImages && featuredVariant.variantImages.length > 0) {
        return featuredVariant.variantImages[0].url
      }
      if (featuredVariant.images) {
        const images = Array.isArray(featuredVariant.images)
          ? featuredVariant.images
          : JSON.parse(featuredVariant.images || "[]")
        if (images.length > 0) {
          return images[0]
        }
      }
    }
    return "./images/no-image.png"
  }

  // Helper function to get product price
  const getProductPrice = (product: Product) => {
    if (!product.variants || product.variants.length === 0) {
      return "USD 0"
    }
    const featuredVariant = product.variants.find((v) => v.isFeatured) || product.variants[0]
    return `USD ${featuredVariant.price || 0}`
  }

  // Helper function to get product name
  const getProductName = (product: Product) => {
    if (!product.variants || product.variants.length === 0) {
      return product.name || "Product"
    }
    const featuredVariant = product.variants.find((v) => v.isFeatured) || product.variants[0]
    return featuredVariant.name || product.name || "Product"
  }

  // Helper functions for variant data (for popular products)
  const getVariantImage = (variant: PopularVariant) => {
    return variant?.primaryImage || "/images/04-product-01.jpg"
  }

  const getVariantPrice = (variant: PopularVariant) => {
    return `USD ${variant?.price || 0}`
  }

  const getVariantName = (variant: PopularVariant) => {
    return variant?.name || variant?.product?.name || "Product"
  }

  // Handle add to cart functionality for variants (popular products)
  const handleAddVariantToCart = (variant: PopularVariant) => {
    if (!variant) {
      toast.error("Product variant not available")
      return
    }

    if ((variant.countInStock || 0) <= 0) {
      toast.error("Product is out of stock")
      return
    }

    const cartItem = {
      id: variant.id,
      productId: variant.product?.id || 0,
      variantId: variant.id,
      name: getVariantName(variant),
      price: variant.price || 0,
      originalPrice: variant.originalPrice,
      sku: variant.sku,
      width: variant.width,
      height: variant.height,
      length: variant.length,
      weight: variant.weight,
      quantity: 1,
      image: getVariantImage(variant),
      type: variant.product?.category?.name || "product",
      maxQuantity: variant.countInStock || 0,
      attributes: variant.attributes,
    }

    dispatch(addToCart(cartItem))
    toast.success(`${getVariantName(variant)} added to cart!`)
  }

  // Handle add to cart functionality
  const handleAddToCart = (product: Product) => {
    const featuredVariant = product.variants?.find((v) => v.isFeatured) || product.variants?.[0]
    if (!featuredVariant) {
      toast.error("Product variant not available")
      return
    }

    if ((featuredVariant.countInStock || 0) <= 0) {
      toast.error("Product is out of stock")
      return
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
      attributes: featuredVariant.attributes,
      width: featuredVariant.width,
      height: featuredVariant.height,
      length: featuredVariant.length,
      weight: featuredVariant.weight,
    }

    dispatch(addToCart(cartItem))
    toast.success(`${product.name} added to cart!`)
  }

  // Handle wishlist functionality
  const handleWishlistToggle = (product: Product) => {
    const featuredVariant = product.variants?.find((v) => v.isFeatured) || product.variants?.[0]
    if (!featuredVariant) {
      toast.error("Product variant not available")
      return
    }

    toggleWishlist(featuredVariant.id)
  }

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
  ]

  const shouldShowFeaturedLoader = showFeaturedLoader || (featuredProductsLoading && isInitialFeaturedLoad && (!featuredProducts || featuredProducts.length === 0))
  const shouldShowPopularLoader = showPopularLoader || (popularProductsLoading && isInitialPopularLoad && (!popularProducts || popularProducts.length === 0))

  return (
    <main>
      {/* Enhanced Carousel Section with Dynamic Content */}
      {/* Hero-section start */}
      <section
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
          {slideContent.map((_, index) => (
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

        {/* Slides with Dynamic Content */}
        <div className="carousel-inner home-carousel">
          {slideContent.map((slide, index) => (
            <div className={`carousel-item ${index === currentSlide ? "active" : ""}`} key={index}>
              <div className="position-relative">
                <img
                  src={`/images/${slide.image}`}
                  className="d-block w-100"
                  alt={`Slide ${index + 1}`}
                  style={{ objectFit: "cover" }}
                />
                {/* Enhanced overlay */}
                <div
                  className="position-absolute top-0 start-0 w-100 h-100"
                  style={{ background: "linear-gradient(45deg, rgba(0,0,0,0.4), rgba(0,0,0,0.2))" }}
                ></div>
              </div>

              {/* Dynamic Caption Overlay */}
              <div
                className="position-absolute top-50 start-0 translate-middle-y ps-5 text-white hero-caption"
                style={{ zIndex: 10, maxWidth: "600px" }}
              >
                <div className={`animate__animated ${index === currentSlide ? "animate__fadeInUp" : ""}`}>
                  <h1 className="display-4 fw-bold mb-4 lh-1 text-white">{slide.title}</h1>
                  <p className="lead mb-4 opacity-90 text-white">{slide.subtitle}</p>
                  <div className="d-flex gap-3">
                    <Link to="/shop" className="btn btn-light btn-lg rounded-pill px-4 py-2 fw-semibold hover-lift">
                      {slide.primaryButton}
                    </Link>
                    <Link to="/about-us" className="btn btn-outline-light btn-lg rounded-pill px-4 py-2">
                      {slide.secondaryButton}
                    </Link>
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
        >
          <div className="bg-white bg-opacity-25 rounded-circle p-3 hover-lift">
            <span className="carousel-control-next-icon" aria-hidden="true"></span>
          </div>
          <span className="visually-hidden">Next</span>
        </button>
      </section>
      {/* Hero-section end */}
      {/* Enhanced Product Carousel with Smooth Transitions */}
      <section className="product-slider py-5 bg-light">
        <div className="custom-container">
          <div className="text-center mb-5">
            <h2 className="display-5 fw-bold mb-3">Featured Products</h2>
            <p className="lead custom-text-primary">Handpicked selection of our finest Apparels and Sages</p>
          </div>

          {/* Product Carousel */}
          <div
            id="featuredProductsCarousel"
            className={`product-carousel-wrapper ${isTransitioning ? "transitioning" : ""}`}
            onMouseEnter={() => setIsProductAutoPlaying(false)}
            onMouseLeave={() => setIsProductAutoPlaying(true)}
          >
            {/* Carousel Content */}
            <div className="carousel-track-container ">
              {shouldShowFeaturedLoader ? (
                // Loading skeleton
                <div className="carousel-track">
                  {Array.from({ length: getItemsPerSlide() }).map((_, index) => (
                    <div className="product-slide" key={`loading-${index}`}>
                      <div className="product-card-wrapper">
                        <div className="product-image-container">
                          <div className="placeholder-glow">
                            <div
                              className="placeholder bg-secondary rounded-circle"
                              style={{ width: "180px", height: "180px" }}
                            ></div>
                          </div>
                        </div>
                        <div className="product-info text-center mt-3">
                          <div className="placeholder-glow">
                            <div className="placeholder col-8 mx-auto mb-2"></div>
                            <div className="placeholder col-6 mx-auto"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : featuredProducts && featuredProducts.length > 0 ? (
                // Products carousel
                <div
                  className="carousel-track"
                  style={{
                    transform: `translateX(-${currentProductSlide * (100 / getItemsPerSlide())}%)`,
                    width: `100%`,
                    transition: isTransitioning ? "transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)" : "none",
                  }}
                >
                  {featuredProducts.map((product, index) => (
                    <div
                      className="product-slide"
                      key={`product-${product.id}-${index}`}
                      style={{
                        width: `${100 / getItemsPerSlide()}%`,
                        minWidth: `${100 / getItemsPerSlide()}%`,
                        flexShrink: 0,
                      }}
                    >
                      <div className="product-card-wrapper">
                        <div className="product-image-container position-relative">
                          <img
                            src={getProductImage(product) || "/placeholder.svg"}
                            alt={getProductName(product)}
                            className="product-image"
                            onError={(e) => {
                              e.currentTarget.src = "/images/04-product-01.jpg"
                            }}
                          />
                          <div className="product-hover-overlay">
                            <div className="product-actions">
                              <button
                                className="action-btn"
                                onClick={() => handleAddToCart(product)}
                                title="Add to Cart"
                              >
                                <i className="bi bi-cart2"></i>
                              </button>
                              <button
                                className="action-btn"
                                onClick={() => handleWishlistToggle(product)}
                                title={(() => {
                                  const featuredVariant =
                                    product.variants?.find((v) => v.isFeatured) || product.variants?.[0]
                                  return featuredVariant && isInWishlist(featuredVariant.id)
                                    ? "Remove from Wishlist"
                                    : "Add to Wishlist"
                                })()}
                              >
                                <i
                                  className={`bi ${(() => {
                                    const featuredVariant =
                                      product.variants?.find((v) => v.isFeatured) || product.variants?.[0]
                                    return featuredVariant && isInWishlist(featuredVariant.id)
                                      ? "bi-heart-fill text-danger"
                                      : "bi-heart"
                                  })()}`}
                                ></i>
                              </button>
                              <Link to={`/shop-detail/${product.id}`} className="action-btn" title="View Details">
                                <i className="bi bi-eye"></i>
                              </Link>
                            </div>
                          </div>
                        </div>
                        <div className="product-info text-center mt-3">
                          <h6 className="product-name">{getProductName(product)}</h6>
                          <span className="product-price">{getProductPrice(product)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-5">
                  <p className="custom-text-primary">No featured products available</p>
                </div>
              )}
            </div>

            {/* Carousel Controls */}
            {featuredProducts && getMaxSlides() > 1 && (
              <>
                <button
                  className="carousel-control carousel-control-prev"
                  type="button"
                  onClick={handlePrevSlide}
                  disabled={isTransitioning || currentProductSlide === 0}
                >
                  <div className="control-icon">
                    <i className="bi bi-chevron-left"></i>
                  </div>
                </button>

                <button
                  className="carousel-control carousel-control-next"
                  type="button"
                  onClick={handleNextSlide}
                  disabled={isTransitioning || currentProductSlide >= getMaxSlides() - 1}
                >
                  <div className="control-icon">
                    <i className="bi bi-chevron-right"></i>
                  </div>
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Enhanced About Section */}
      <section
        ref={refs.about}
        className={`about-section py-5 ${visible.about ? 'animate-fade-in' : 'hidden-section loading'}`}
      >
        <div className="custom-container py-5">
          <div className="row align-items-center g-5 py-5 px-3">
            <div className="col-md-6">
              <div className="pe-lg-4 px-3">
                <p className="text-uppercase custom-text-primary fw-semibold mb-2 tracking-wider">since 2010</p>
                <h2 className="display-4 fw-bold mb-4 text-dark">Parisian Gypsy Apparel</h2>
                <p className="lead custom-text-primary mb-4 lh-lg">
                  "Welcome to Parisian Gypsy – Where Comfort Meets Attitude We craft laid-back, statement-making apparel
                  for free spirits who love bold vibes and effortless style. From cheeky graphic tees to whimsical,
                  flowy pants, every piece is designed for comfort, self-expression, and everyday magic. Whether you're
                  lounging, running errands, or making a statement, our unisex fits and playful designs have you
                  covered. Sustainable fabrics, easy care, and vibes that speak for themselves."
                </p>
                <Link to="/about-us" className="btn btn-outline-success btn-lg rounded-pill px-4 py-2 hover-lift">
                  <span>Read more</span>
                </Link>
              </div>
            </div>
            <div className="col-md-6">
              <div className="row g-3">
                <div className="col-md-6">
                  <img
                    src="/images/bg-1.jpg"
                    alt="bg-1"
                    className="img-fluid rounded-3 shadow hover-lift"
                    style={{ height: "400px", objectFit: "cover" }}
                  />
                </div>
                <div className="col-md-6">
                  <img
                    src="/images/bg-2.jpg"
                    alt="bg-2"
                    className="img-fluid rounded-3 shadow hover-lift mt-4"
                    style={{ height: "400px", objectFit: "cover" }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Line Section */}
  <section ref={refs.line} className={`line-section bg-light ${visible.line ? 'animate-fade-from-bottom' : 'hidden-section loading'}`}>
        <div className="custom-container py-5">
          <div className="line-section-content d-flex flex-wrap justify-content-center align-items-center gap-3 text-center py-3">
            <span className="display-6 fw-normal text-muted" style={{ fontFamily: "serif", fontStyle: "italic" }}>
              &ldquo;
            </span>
            <img src="/images/h1-img4.jpg" alt="img1" className="line-img" />
            <span className="line-text">Parisian Gypsy Goods</span>

            <img src="/images/h1-img6.jpg" alt="img2" className="line-img" />
            <span className="line-text">Made with Care</span>

            <img src="/images/h1-img3.jpg" alt="img3" className="line-img" />
            <span className="line-text">Organic and responsibly sourced materials</span>

            <img src="/images/h1-img5.jpg" alt="img4" className="line-img" />
            <span className="line-text">Smudge, Apparel, Jewelry &amp; More</span>
            <span className="display-6 fw-normal text-muted" style={{ fontFamily: "serif", fontStyle: "italic" }}>
              &rdquo;
            </span>
          </div>
        </div>
      </section>

      {/* Popular Products Section */}
  <section ref={refs.popProduct} className={`collection-section py-5 ${visible.popProduct ? 'animate-fade-from-bottom' : 'hidden-section loading'}`}>
        <div className="custom-container py-5">
          <div className="text-center mb-5">
            <h2 className="display-4 fw-bold mb-3">MOST POPULAR PRODUCTS</h2>
            <p className="lead custom-text-primary mx-auto" style={{ maxWidth: "600px" }}>
              Discover our most viewed and most ordered products, loved by our customers!
            </p>
          </div>

          <div className="popular-products-container">
            {/* Left: Most popular product variant */}
            <div className="left-popular-section">
              <div className="collection-section-box-img rounded-3 shadow-lg position-relative h-100">
                {shouldShowPopularLoader ? (
                  <div
                    className="bg-light d-flex align-items-center justify-content-center"
                    style={{ height: "100%", minHeight: 400 }}
                  >
                    <CustomLoader />
                  </div>
                ) : popularVariants && popularVariants.length > 0 ? (
                  <>
                    <img
                      src={getVariantImage(popularVariants[0]) || "/placeholder.svg"}
                      alt={getVariantName(popularVariants[0])}
                      className="img-fluid w-100 hover-scale"
                      style={{ height: "500px", objectFit: "cover" }}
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
                    <div
                      className="position-absolute bottom-0 start-0 w-100 p-4 text-white"
                      style={{
                        background: "linear-gradient(transparent, rgba(0,0,0,0.7))",
                        backgroundSize: "100% 200%",
                        backgroundPosition: "bottom",
                      }}
                    >
                      <h3 className="fw-bold mb-2">{getVariantName(popularVariants[0])}</h3>
                      <div className="d-flex align-items-center gap-2">
                        <span className="fs-5 fw-semibold">{getVariantPrice(popularVariants[0])}</span>
                        {popularVariants[0]?.originalPrice &&
                          popularVariants[0].originalPrice > popularVariants[0].price && (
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
                    style={{ height: "500px", objectFit: "cover" }}
                  />
                )}
              </div>
            </div>

            {/* Right: Next 4 most popular product variants */}
            <div className="right-popular-section">
              <div className="row g-4">
                {shouldShowPopularLoader
                  ? Array.from({ length: 4 }).map((_, idx) => (
                      <div className="col-md-6" key={`popular-loading-${idx}`}>
                        <div className="card border-0 shadow-sm h-100">
                          <div className="card-body p-3">
                            <div className="placeholder-glow">
                              <div
                                className="placeholder bg-secondary rounded mb-3"
                                style={{ width: "100%", height: "200px" }}
                              ></div>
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
                      <div className="col-md-6" key={`popular-item-${idx}`}>
                        <div className="card border-0 shadow-sm hover-lift position-relative overflow-hidden spice-card h-100">
                          <div className="position-relative">
                            <img
                              src={variant ? getVariantImage(variant) : "/images/04-product-10.jpg"}
                              alt={variant ? getVariantName(variant) : "Product"}
                              className="card-img-top"
                              style={{ height: "200px", objectFit: "cover" }}
                            />
                            <div className="hover-icons" style={{ zIndex: 15 }}>
                              <button
                                className="btn btn-white btn-sm rounded-circle shadow-sm"
                                onClick={() => variant && handleAddVariantToCart(variant)}
                                disabled={!variant}
                              >
                                <i className="bi bi-cart2"></i>
                              </button>
                              <button
                                className="btn btn-white btn-sm rounded-circle shadow-sm"
                                onClick={() => {
                                  if (variant) {
                                    toggleWishlist(variant.id)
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
                                <span className="custom-text-primary text-decoration-line-through small">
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
  <section ref={refs.brand} className={`client-section py-5 bg-light ${visible.brand ? 'animate-fade-in' : 'hidden-section loading'}`}>
        <div className="custom-container text-center py-5">
          <div className="row justify-content-center ">
            <div className="col-lg-8">
              <h3 className="display-6 fw-normal mb-5 custom-text-primary lh-lg">
                "From classic blends to rare and exotic finds, we strive to offer something for everyone to enjoy."
              </h3>
            </div>
          </div>
          <div className="row align-items-center justify-content-center g-4">
            {["h4-client1.png", "h4-client2.png", "h4-client3.png", "h4-client4.png", "h4-client5.png"].map(
              (img, index) => (
                <div className="col-6 col-md-4 col-lg-2" key={index}>
                  <div className="client-card p-3">
                    <img
                      src={`/images/${img}`}
                      alt={`Client ${index + 1}`}
                      className="img-fluid opacity-75 hover-opacity-100 transition-all"
                      style={{ filter: "grayscale(100%)", transition: "all 0.3s ease" }}
                      onMouseEnter={(e) => (e.currentTarget.style.filter = "grayscale(0%)")}
                      onMouseLeave={(e) => (e.currentTarget.style.filter = "grayscale(100%)")}
                    />
                  </div>
                </div>
              ),
            )}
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
                style={{ objectFit: "fill", minHeight: "400px" }}
              />
            </div>
            <div
              className="col-lg-4 d-flex align-items-center justify-content-center text-center text-white"
              style={{
                minHeight: "400px",
              }}
            >
              <div className="p-4">
                <img
                  src="/images/h4-img6.png"
                  alt="Center Plate"
                  className="rounded-circle mb-4 border border-3 border-white shadow"
                  style={{ width: "150px", height: "150px", objectFit: "cover" }}
                />
                <h2 className="display-6 fw-bold mb-4">Paradise on your plate</h2>
                <Link to="/shop" className="btn btn-light btn-lg rounded-pill px-4 py-2 fw-semibold hover-lift hover-lift">
                  Shop now
                </Link>
              </div>
            </div>
            <div className="col-lg-4">
              <img
                src="/images/h4-img7.jpg"
                alt="Right Image"
                className="img-fluid w-100 h-100"
                style={{ objectFit: "cover", minHeight: "400px" }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Picture Section */}
      <section ref={refs.picture} className={`pictures-section py-5 ${visible.picture ? 'animate-fade-in' : 'hidden-section loading'}`}>
        <div className="custom-container py-5">
          <div className="text-center mb-5">
            <h2 className="display-5 fw-bold mb-3">Follow Us on Instagram</h2>
            <p className="lead custom-text-primary">@parisian_gypsy</p>
          </div>
          <div className="row g-3">
            {images.map((img, idx) => (
              <div className="col-6 col-sm-4 col-md-3 col-lg-3" key={idx}>
                <div className="picture-card position-relative overflow-hidden rounded-3 shadow-sm hover-lift">
                  <img
                    src={`/images/${img}`}
                    alt={`pic-${idx + 1}`}
                    className="img-fluid w-100"
                    style={{ aspectRatio: "1/1", objectFit: "contain" }}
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
  )
}

export default Landing