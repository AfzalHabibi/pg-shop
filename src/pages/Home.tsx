import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import $ from "jquery";
import "slick-carousel";
import { AppDispatch, RootState } from "../redux/store";
import { fetchFeaturedProductVariants, Product } from "../redux/slices/productSlice";
import { addToCart } from "../redux/slices/cartSlice";
import { useWishlist } from "../hooks/useWishlist";

// Type declaration for jQuery Slick plugin
declare global {
  interface JQuery {
    slick(options?: any): JQuery;
  }
}

const Landing: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { featuredProducts, featuredProductsLoading } = useSelector((state: RootState) => state.products);
  const { isInWishlist, toggleWishlist } = useWishlist();

  useEffect(() => {
    // Fetch featured products on component mount
    dispatch(fetchFeaturedProductVariants({ limit: 10, variantIsFeatured: true }));
  }, [dispatch]);

  // Cleanup slick on component unmount
  useEffect(() => {
    return () => {
      const $slider = $(".product-slider-cards");
      if ($slider.hasClass('slick-initialized')) {
        $slider.slick('unslick');
      }
    };
  }, []);

  useEffect(() => {
    let timeoutId: number;
    
    const initializeSlick = () => {
      const $slider = $(".product-slider-cards");
      
      // Check if slick is already initialized and destroy it
      if ($slider.hasClass('slick-initialized')) {
        $slider.slick('unslick');
      }
      
      if ($slider.length > 0 && featuredProducts.length > 0) {
        $slider.slick({
          slidesToShow: 6,
          slidesToScroll: 1,
          autoplay: true,
          autoplaySpeed: 2000,
          arrows: false,
          dots: false,
          infinite: true,
          responsive: [
            { breakpoint: 1400, settings: { slidesToShow: 6 } },
            { breakpoint: 1200, settings: { slidesToShow: 4 } },
            { breakpoint: 992, settings: { slidesToShow: 3 } },
            { breakpoint: 768, settings: { slidesToShow: 2 } },
            { breakpoint: 576, settings: { slidesToShow: 1 } },
          ],
        });
      }
    };

    // Only initialize slick if we have featured products
    if (featuredProducts.length > 0) {
      timeoutId = setTimeout(initializeSlick, 100);
    }

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      // Cleanup slick on component unmount or before re-initialization
      const $slider = $(".product-slider-cards");
      if ($slider.hasClass('slick-initialized')) {
        $slider.slick('unslick');
      }
    };
  }, [featuredProducts]);

  // Helper function to get product image
  const getProductImage = (product: Product) => {
    if (product.variants && product.variants.length > 0) {
      // Get the featured variant or first variant
      const featuredVariant = product.variants.find(v => v.isFeatured) || product.variants[0];
      
      // Check for variant images first - prioritize variantImages[0].url
      if (featuredVariant.variantImages && featuredVariant.variantImages.length > 0) {
        return featuredVariant.variantImages[0].url;
      }
      
      // Check for images array in variant as fallback
      if (featuredVariant.images) {
        const images = Array.isArray(featuredVariant.images) ? featuredVariant.images : JSON.parse(featuredVariant.images || '[]');
        if (images.length > 0) {
          return images[0];
        }
      }
    }
    
    // Fallback to a default image
    return "/images/04-product-01.jpg";
  };

  // Helper function to get product price
  const getProductPrice = (product: Product) => {
    if (!product.variants || product.variants.length === 0) {
      return "$0";
    }
    
    // Get the featured variant or first variant
    const featuredVariant = product.variants.find(v => v.isFeatured) || product.variants[0];
    return `$${featuredVariant.price || 0}`;
  };

  // Helper function to get product name
  const getProductName = (product: Product) => {
    if (!product.variants || product.variants.length === 0) {
      return product.name || "Product";
    }
    
    // Get the featured variant or first variant
    const featuredVariant = product.variants.find(v => v.isFeatured) || product.variants[0];
    return featuredVariant.name || product.name || "Product";
  };

  // Handle add to cart functionality
  const handleAddToCart = (product: Product) => {
    // Get the featured variant or first available variant
    const featuredVariant = product.variants?.find(v => v.isFeatured) || product.variants?.[0];
    if (!featuredVariant) {
      toast.error("Product variant not available");
      return;
    }

    // Check stock availability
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
    // Get the featured variant or first available variant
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
    "h4-insta-img3-300x300.jpg",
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
      {/* Carousel Section */}
      <div
        id="carouselExampleIndicators"
        className="carousel slide"
        data-bs-ride="carousel"
        data-bs-interval="3000"
        style={{ marginTop: 0 }}
      >
        {/* Indicators */}
        <div className="carousel-indicators">
          {["h4-rev-img.jpg", "h4-rev-img2.jpg", "h4-rev-img3.jpg"].map(
            (_, index) => (
              <button
                key={index}
                type="button"
                data-bs-target="#carouselExampleIndicators"
                data-bs-slide-to={index}
                className={index === 0 ? "active" : ""}
                aria-current={index === 0 ? "true" : undefined}
                aria-label={`Slide ${index + 1}`}
              />
            )
          )}
        </div>

        {/* Slides */}
        <div className="carousel-inner">
          {["h4-rev-img.jpg", "h4-rev-img2.jpg", "h4-rev-img3.jpg"].map(
            (img, index) => (
              <div
                className={`carousel-item ${index === 0 ? "active" : ""}`}
                key={index}
              >
                <img
                  src={`/images/${img}`}
                  className="d-block w-100"
                  alt={`Slide ${index + 1}`}
                />

                {/* Caption Overlay */}
                <div className=" mainSection">
                  <h1>
                    Grinding spice can really give your food authentic taste
                  </h1>
                  <div className="button">
                    <button className="btn">Read More</button>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </div>

      {/* Product Slider */}
      <section className="product-slider py-5">
        <div className="container">
          <div className="product-slider-cards row">
            {featuredProductsLoading ? (
              // Loading skeleton
              Array.from({ length: 6 }).map((_, index) => (
                <div
                  className="product-slider-card col-6 col-sm-4 col-md-3 col-lg-2 col-xxl-2"
                  key={`loading-${index}`}
                >
                  <div className="image-wrapper">
                    <div 
                      style={{ 
                        width: '100%', 
                        height: '200px', 
                        backgroundColor: '#f0f0f0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <div className="spinner-border text-secondary" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  </div>
                  <div className="product-slider-card-title">
                    <span>Loading...</span>
                  </div>
                  <div className="product-slider-card-price">
                    <span>$--</span>
                  </div>
                </div>
              ))
            ) : featuredProducts.length > 0 ? (
              // Actual featured products
              featuredProducts.map((product, index) => (
                <div
                  className="product-slider-card col-6 col-sm-4 col-md-3 col-lg-2 col-xxl-2"
                  key={product.id || index}
                >
                  <div className="image-wrapper">
                    <img 
                      src={getProductImage(product)} 
                      alt={getProductName(product)}
                      onError={(e) => {
                        e.currentTarget.src = "/images/04-product-01.jpg";
                      }}
                    />
                    <div className="hover-icons">
                      <div 
                        className="hover-cart-icon"
                        onClick={() => handleAddToCart(product)}
                        style={{ cursor: 'pointer' }}
                        title="Add to Cart"
                      >
                        <i className="bi bi-cart2"></i>
                      </div>
                      <div 
                        className="hover-wishlist-icon"
                        onClick={() => handleWishlistToggle(product)}
                        style={{ cursor: 'pointer' }}
                        title={(() => {
                          const featuredVariant = product.variants?.find(v => v.isFeatured) || product.variants?.[0];
                          return featuredVariant && isInWishlist(featuredVariant.id) ? "Remove from Wishlist" : "Add to Wishlist";
                        })()}
                      >
                        <i className={`bi ${(() => {
                          const featuredVariant = product.variants?.find(v => v.isFeatured) || product.variants?.[0];
                          return featuredVariant && isInWishlist(featuredVariant.id) ? 'bi-heart-fill text-danger' : 'bi-heart';
                        })()}`}></i>
                      </div>
                    </div>
                  </div>
                  <div className="product-slider-card-title">
                    <span>{getProductName(product)}</span>
                  </div>
                  <div className="product-slider-card-price">
                    <span>{getProductPrice(product)}</span>
                  </div>
                </div>
              ))
            ) : (
              // Fallback when no featured products
              [
                "bay-leaf.jpg",
                "04-product-01.jpg",
                "04-product-02.jpg",
                "04-product-03.jpg",
                "04-product-05.jpg",
                "04-product-06.jpg",
              ].map((img, index) => (
                <div
                  className="product-slider-card col-6 col-sm-4 col-md-3 col-lg-2 col-xxl-2"
                  key={index}
                >
                  <div className="image-wrapper">
                    <img src={`/images/${img}`} alt="product" />
                    <div className="hover-cart-icon">
                      <i className="bi bi-cart2"></i>
                    </div>
                  </div>
                  <div className="product-slider-card-title">
                    <span>Bay Leaf</span>
                  </div>
                  <div className="product-slider-card-price">
                    <span>$21</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="about-section py-5">
        <div className="container">
          <div className="row">
            <div className="about-section-info col-md-6">
              <p className="about-section-info-start">since 1982</p>
              <h2 className="about-section-info-title">Peony Spices</h2>
              <p className="about-section-info-descrip">
                Pellentesque elit eget gravida cum sociis natoque penatibus.
                Quis viverra nibh cras pulvinar. Nulla facilisi nullam vehicula
                ipsum. Turpis massa sed elementum tempus. Lorem sed risus
                ultricies tristique nulla aliquet enim. Urna id volutpat lacus
                laoreet dolore.
              </p>
              <Link to="#" className="about-section-btn">
                <span>Read more</span>
              </Link>
            </div>
            <div className="about-section-img col-md-6">
              <img width="280" height="380" src="/images/bg-1.jpg" alt="bg-1" />
              <img
                className="hide-below-1025"
                width="280"
                height="380"
                src="/images/bg-2.jpg"
                alt="bg-2"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Intro Section */}
      <section className="intro-section py-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6 p-0">
              <div className="intro-section-img w-100 h-100">
                <img
                  src="/images/h4-img3.jpg"
                  alt="Herbs on spoons"
                  className="img-fluid w-100 h-100 object-fit-cover"
                />
              </div>
            </div>

            <div className="col-lg-6 intro-section-info bg-light">
              <div className="text-center px-4 intro-section-info-main">
                <img
                  src="/images/testimonials-img1.jpg"
                  alt="Anna Maria Loren"
                  className="rounded-circle mb-3"
                  style={{ width: "60px", height: "60px", objectFit: "cover" }}
                />
                <p className="fs-5 fst-italic">
                  "Lorem ipsum dolor sit amet este, consecte adipiscing elit,
                  sed do eiusmod tempor incid"
                </p>
                <span className="fw-bold d-block mt-2">Anna Maria Loren</span>
              </div>
              <div className="intro-section-info-bottom d-flex align-items-center ps-4">
                <div className="me-2">
                  <img
                    src="/images/h4-icon-img-100x100.png"
                    alt="Leaf Icon"
                    style={{ width: "35px", height: "35px" }}
                  />
                </div>
                <span className="px-2 py-1">Anna Maria Loren</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Collection Section */}
      <section className="collection-section py-5">
        <div className="container">
          <h2 className="text-center mb-3">SPICES COLLECTION</h2>
          <h6 className="text-center mb-5">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua
          </h6>

          <div className="row g-4">
            <div className="col-12 col-lg-6">
              <div className="collection-section-box-img">
                <img
                  src="/images/h4-img9-600x796.png"
                  alt="Main Collection"
                  className="img-fluid w-100"
                />
              </div>
            </div>

            <div className="col-12 col-lg-6">
              <div className="row g-4">
                {[1, 2, 3, 4].map((_, idx) => (
                  <div
                    className="col-6 col-sm-4 col-md-6 hover-effect position-relative"
                    style={{ cursor: "pointer" }}
                    key={`item-${idx}`}
                  >
                    <div className="hover-icons">
                      <i className="bi bi-cart2"></i>
                      <i className="bi bi-heart"></i>
                      <i className="bi bi-eye"></i>
                    </div>
                    <img
                      src="/images/04-product-10.jpg"
                      alt="Dry Basil"
                      className="img-fluid mb-2"
                    />
                    <div className="collection-section-box-info text-center">
                      <div className="title">Dry Basil</div>
                      <div className="price">$37</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clients Section */}
      <section className="client-section py-5">
        <div className="container text-center">
          <h4 className="mb-4">
            “From classic blends to rare and exotic finds, we strive to offer
            something for everyone to enjoy.”
          </h4>
          <div className="client-section-list d-flex justify-content-center flex-wrap gap-3">
            {[
              "h4-client1.png",
              "h4-client2.png",
              "h4-client3.png",
              "h4-client4.png",
              "h4-client5.png",
            ].map((img, index) => (
              <div className="client-card" key={index}>
                <img src={`/images/${img}`} alt={`Client ${index + 1}`} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Shop Section */}
      <section className="shop-section">
        <div className="container">
          <div className="shop-row">
            <div className="shop-col">
              <img src="/images/h4-img5.jpg" alt="Left Image" />
            </div>

            <div className="middle">
              <img
                src="/images/h4-img6.png"
                alt="Center Plate"
                className="center-image"
              />
              <div className="shop-section-info-shop">
                <h2>Paradise on your plate</h2>
                <Link to="/shop" className="shop-section-info-shop-btn">
                  Shop now
                </Link>
              </div>
            </div>

            <div className="shop-col">
              <img src="/images/h4-img7.jpg" alt="Right Image" />
            </div>
          </div>
        </div>
      </section>
      {/* Line Section */}
      <section className="line-section py-5">
        <div className="container">
          <div className="line-section-content d-flex flex-wrap justify-content-center align-items-center gap-3 text-center">
            <img src="/images/h1-img4.jpg" alt="img1" className="line-img" />
            <span className="line-text">PEONY SPICES</span>

            <img src="/images/h1-img6.jpg" alt="img2" className="line-img" />
            <span className="line-text">ARE MADE FROM 100% PURE</span>

            <img src="/images/h1-img3.jpg" alt="img3" className="line-img" />
            <span className="line-text">
              ORGANIC INGREDIENS FROM CHINE, CHILE, ARABICA
            </span>

            <img src="/images/h1-img5.jpg" alt="img4" className="line-img" />
            <span className="line-text">PEONY SPICES</span>
          </div>
        </div>
      </section>
      {/* Picture Section */}
      <section className="pictures-section">
        <div className="container">
          <div className="picture-cards">
            {images.map((img, idx) => (
              <div className="picture-card" key={idx}>
                <img src={`/images/${img}`} alt={`pic-${idx + 1}`} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};

export default Landing;
