import React, { useState, useEffect, useMemo } from "react";
import { Container } from "react-bootstrap";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { fetchProducts } from "../redux/slices/productSlice";
import { fetchCategories } from "../redux/slices/categorySlice";
import { fetchBrands } from "../redux/slices/brandSlice";
import { addToCart } from "../redux/slices/cartSlice";
import { useWishlist } from "../hooks/useWishlist";
import type { RootState, AppDispatch } from "../redux/store";
import type { Product } from "../redux/slices/productSlice";
import "../../public/css/shop.css";

const Shop: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { products, loading, error, pagination } = useSelector((state: RootState) => state.products);
  const { categories } = useSelector((state: RootState) => state.categories);
  const { brands } = useSelector((state: RootState) => state.brands);
  const { isInWishlist, toggleWishlist } = useWishlist();
  
  const [searchParams, setSearchParams] = useSearchParams();
  const [minPrice, setMinPrice] = useState(0);  // Changed from 10 to 0
  const [maxPrice, setMaxPrice] = useState(1000); // Changed from 250 to 1000
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState<number | null>(null);
  const [selectedBrandId, setSelectedBrandId] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState("default");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState(""); // For immediate UI update

  // Calculate dynamic price range from all products
  const priceRange = useMemo(() => {
    if (!products || products.length === 0) return { min: 0, max: 1000 };
    
    const allPrices: number[] = [];
    products.forEach(product => {
      if (product.variants && product.variants.length > 0) {
        product.variants.forEach(variant => {
          if (variant.status === "ACTIVE" && variant.isVisible !== false && variant.price) {
            allPrices.push(variant.price);
          }
        });
      }
    });
    
    if (allPrices.length === 0) return { min: 0, max: 1000 };
    
    const min = Math.floor(Math.min(...allPrices));
    const max = Math.ceil(Math.max(...allPrices));
    return { min, max };
  }, [products]);

  // Update price range when products load
  useEffect(() => {
    if (priceRange.min !== undefined && priceRange.max !== undefined) {
      setMinPrice(priceRange.min);
      setMaxPrice(priceRange.max);
    }
  }, [priceRange]);

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Initialize filters from URL params
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    const subCategoryParam = searchParams.get('subcategory');
    const brandParam = searchParams.get('brand');
    const pageParam = searchParams.get('page');
    const searchParam = searchParams.get('search');
    
    if (categoryParam) setSelectedCategoryId(parseInt(categoryParam));
    if (subCategoryParam) setSelectedSubCategoryId(parseInt(subCategoryParam));
    if (brandParam) setSelectedBrandId(parseInt(brandParam));
    if (pageParam) setCurrentPage(parseInt(pageParam));
    if (searchParam) {
      setSearchQuery(searchParam);
      setSearchInput(searchParam);
    }
  }, [searchParams]);

  // Fetch initial data - get all products and do filtering client-side
  useEffect(() => {
    dispatch(fetchProducts({})); // Get all products without server-side filters
    dispatch(fetchCategories());
    dispatch(fetchBrands());
  }, [dispatch]);

  // No need for server-side filtering effect since we handle everything client-side
  // Filter products by price, subcategory, and other filters (all client-side)
  const filteredProducts = useMemo(() => {
    let filtered = products.filter((product: Product) => {
      // Basic checks - ensure product has valid variants
      if (!product.variants || product.variants.length === 0) return false;
      
      // Check if product has at least one valid variant (same logic as counting functions)
      const hasValidVariants = product.variants.some(variant => 
        variant.status === "ACTIVE" &&
        variant.isVisible !== false &&
        (variant.countInStock !== undefined ? variant.countInStock >= 0 : true)
      );
      if (!hasValidVariants) return false;
      
      // Search filter - search in product and variant data
      if (searchQuery.trim()) {
        const searchTerm = searchQuery.toLowerCase();
        const productMatches = 
          product.name?.toLowerCase().includes(searchTerm) ||
          product.description?.toLowerCase().includes(searchTerm) ||
          product.shortDescription?.toLowerCase().includes(searchTerm) ||
          product.sku?.toLowerCase().includes(searchTerm) ||
          product.brand?.name?.toLowerCase().includes(searchTerm) ||
          product.category?.name?.toLowerCase().includes(searchTerm);
        
        const variantMatches = product.variants.some(variant => 
          variant.name?.toLowerCase().includes(searchTerm) ||
          variant.sku?.toLowerCase().includes(searchTerm)
        );
        
        if (!productMatches && !variantMatches) return false;
      }

      // Category filter - ensure categoryId matches
      if (selectedCategoryId && product.categoryId !== selectedCategoryId) {
        return false;
      }

      // Subcategory filter - ensure subCategoryId matches
      if (selectedSubCategoryId && product.subCategoryId !== selectedSubCategoryId) {
        return false;
      }

      // Brand filter - ensure brandId matches
      if (selectedBrandId && product.brandId !== selectedBrandId) {
        return false;
      }

      // Price range filter - check all VALID variants for price within range
      const hasVariantInPriceRange = product.variants.some(variant => {
        // Only check variants that are active and visible
        if (variant.status !== "ACTIVE" || variant.isVisible === false) return false;
        
        const price = variant.price || 0;
        return price >= minPrice && price <= maxPrice;
      });
      if (!hasVariantInPriceRange) return false;

      return true;
    });
    
    // Sort products client-side
    switch (sortBy) {
      case "price-low":
        return filtered.sort((a, b) => {
          const aPrice = Math.min(...(a.variants?.map(v => v.price || 0) || [0]));
          const bPrice = Math.min(...(b.variants?.map(v => v.price || 0) || [0]));
          return aPrice - bPrice;
        });
      case "price-high":
        return filtered.sort((a, b) => {
          const aPrice = Math.max(...(a.variants?.map(v => v.price || 0) || [0]));
          const bPrice = Math.max(...(b.variants?.map(v => v.price || 0) || [0]));
          return bPrice - aPrice;
        });
      case "name":
        return filtered.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
      case "rating":
        return filtered.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
      case "newest":
        return filtered.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      case "sales":
        return filtered.sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0));
      default:
        return filtered;
    }
  }, [products, minPrice, maxPrice, selectedCategoryId, selectedSubCategoryId, selectedBrandId, searchQuery, sortBy]);

  // Client-side pagination
  const itemsPerPage = 9;
  const totalFilteredProducts = filteredProducts.length;
  const totalPages = Math.ceil(totalFilteredProducts / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

  // Update pagination info
  const paginationInfo = {
    total: totalFilteredProducts,
    pages: totalPages,
    page: currentPage,
    limit: itemsPerPage,
  };

  // Get featured products for sidebar - now based on featured variants
  const featuredProducts = useMemo(() => {
    return products.filter((product: Product) => {
      // Check if any variant is featured and product has valid variants
      return product.variants?.some(variant => 
        variant.isFeatured && 
        variant.status === "ACTIVE" &&
        variant.isVisible !== false &&
        (variant.countInStock !== undefined ? variant.countInStock >= 0 : true)
      );
    }).slice(0, 3);
  }, [products]);

  // Get subcategories for selected category with product counts - only show subcategories with products that have variants
  const subcategories = useMemo(() => {
    if (!selectedCategoryId) return [];
    const category = categories.find(cat => cat.id === selectedCategoryId);
    const availableSubCategories = category?.subCategories || [];
    
    // Filter subcategories that have products with variants
    return availableSubCategories.filter(subCategory => {
      const productCount = products.filter(product => 
        product.subCategoryId === subCategory.id && 
        product.variants && 
        product.variants.length > 0 &&
        product.variants.some(variant => 
          variant.status === "ACTIVE" &&
          variant.isVisible !== false &&
          (variant.countInStock !== undefined ? variant.countInStock >= 0 : true) &&
          // Check if variant price is within current price range
          (variant.price || 0) >= minPrice && (variant.price || 0) <= maxPrice
        )
      ).length;
      return productCount > 0;
    });
  }, [categories, selectedCategoryId, products, minPrice, maxPrice]);

  // Calculate product counts for categories (client-side) - only count products with valid variants
  const getCategoryProductCount = (categoryId: number) => {
    return products.filter(product => 
      product.categoryId === categoryId && 
      product.variants && 
      product.variants.length > 0 &&
      product.variants.some(variant => 
        variant.status === "ACTIVE" &&
        variant.isVisible !== false &&
        (variant.countInStock !== undefined ? variant.countInStock >= 0 : true) &&
        // Check if variant price is within current price range
        (variant.price || 0) >= minPrice && (variant.price || 0) <= maxPrice
      )
    ).length;
  };

  // Calculate product counts for subcategories (client-side) - only count products with valid variants
  const getSubCategoryProductCount = (subCategoryId: number) => {
    return products.filter(product => 
      product.subCategoryId === subCategoryId && 
      product.variants && 
      product.variants.length > 0 &&
      product.variants.some(variant => 
        variant.status === "ACTIVE" &&
        variant.isVisible !== false &&
        (variant.countInStock !== undefined ? variant.countInStock >= 0 : true) &&
        // Check if variant price is within current price range
        (variant.price || 0) >= minPrice && (variant.price || 0) <= maxPrice
      )
    ).length;
  };

  // Calculate product counts for brands (client-side) - only count products with valid variants
  const getBrandProductCount = (brandId: number) => {
    return products.filter(product => 
      product.brandId === brandId && 
      product.variants && 
      product.variants.length > 0 &&
      product.variants.some(variant => 
        variant.status === "ACTIVE" &&
        variant.isVisible !== false &&
        (variant.countInStock !== undefined ? variant.countInStock >= 0 : true) &&
        // Check if variant price is within current price range
        (variant.price || 0) >= minPrice && (variant.price || 0) <= maxPrice
      )
    ).length;
  };

  // Filter categories that have products with variants
  const availableCategories = useMemo(() => {
    return categories.filter(category => getCategoryProductCount(category.id) > 0);
  }, [categories, products, minPrice, maxPrice]);

  // Filter brands that have products with variants
  const availableBrands = useMemo(() => {
    return brands.filter(brand => getBrandProductCount(brand.id) > 0);
  }, [brands, products, minPrice, maxPrice]);

  // Update URL params when filters change
  const updateUrlParams = (newParams: Record<string, string | number | null>) => {
    const params = new URLSearchParams(searchParams);
    
    Object.entries(newParams).forEach(([key, value]) => {
      if (value) {
        params.set(key, value.toString());
      } else {
        params.delete(key);
      }
    });
    
    setSearchParams(params);
  };

  const handleCategoryChange = (categoryId: number | null) => {
    setSelectedCategoryId(categoryId);
    setSelectedSubCategoryId(null); // Reset subcategory
    setCurrentPage(1);
    updateUrlParams({ category: categoryId, subcategory: null, page: 1 });
  };

  const handleSubCategoryChange = (subCategoryId: number | null) => {
    setSelectedSubCategoryId(subCategoryId);
    setCurrentPage(1);
    updateUrlParams({ subcategory: subCategoryId, page: 1 });
  };

  const handleBrandChange = (brandId: number | null) => {
    setSelectedBrandId(brandId);
    setCurrentPage(1);
    updateUrlParams({ brand: brandId, page: 1 });
  };

  const handlePriceFilter = () => {
    setCurrentPage(1);
    // Price filtering is done client-side
  };

  const handleSortChange = (newSort: string) => {
    setSortBy(newSort);
  };

  const resetFilters = () => {
    setMinPrice(priceRange.min);
    setMaxPrice(priceRange.max);
    setSelectedCategoryId(null);
    setSelectedSubCategoryId(null);
    setSelectedBrandId(null);
    setSortBy("default");
    setCurrentPage(1);
    setSearchQuery("");
    setSearchInput("");
    setSearchParams({});
  };

  // Auto-reset invalid filters when categories/brands change
  useEffect(() => {
    // Check if selected category still exists and has products with variants
    if (selectedCategoryId && !availableCategories.find(cat => cat.id === selectedCategoryId)) {
      setSelectedCategoryId(null);
      setSelectedSubCategoryId(null);
    }
    
    // Check if selected subcategory still exists
    if (selectedSubCategoryId && !subcategories.find(sub => sub.id === selectedSubCategoryId)) {
      setSelectedSubCategoryId(null);
    }
    
    // Check if selected brand still exists and has products with variants
    if (selectedBrandId && !availableBrands.find(brand => brand.id === selectedBrandId)) {
      setSelectedBrandId(null);
    }
  }, [selectedCategoryId, selectedSubCategoryId, selectedBrandId, availableCategories, subcategories, availableBrands]);

  // Reset page to 1 when filtered products change but current page is beyond available pages
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
      updateUrlParams({ page: 1 });
    }
  }, [currentPage, totalPages]);

  const getProductImage = (product: Product) => {
    if (product.variants && product.variants.length > 0) {
      // Get the default variant or first variant
      const defaultVariant = product.variants.find(v => v.isDefault) || product.variants[0];
      
      // Check for variant images first - prioritize variantImages[0].url
      if (defaultVariant.variantImages && defaultVariant.variantImages.length > 0) {
        return defaultVariant.variantImages[0].url;
      }
      
      // Check for images array in variant as fallback
      if (defaultVariant.images) {
        const images = Array.isArray(defaultVariant.images) ? defaultVariant.images : JSON.parse(defaultVariant.images || '[]');
        if (images.length > 0) {
          return images[0];
        }
      }
    }
    
    // Fallback to a default image
    return "/images/shop-img-01.jpg";
  };

  const getProductPrice = (product: Product) => {
    if (!product.variants || product.variants.length === 0) {
      return "$0";
    }
    
    const prices = product.variants.map(v => v.price || 0).filter(p => p > 0);
    if (prices.length === 0) return "$0";
    
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    
    if (minPrice === maxPrice) {
      return `$${minPrice}`;
    } else {
      return `$${minPrice} - $${maxPrice}`;
    }
  };

  // Get variant with best deal (considering original price vs current price)
  const getBestVariantDeal = (product: Product) => {
    if (!product.variants || product.variants.length === 0) return null;
    
    return product.variants.reduce((best, variant) => {
      const currentDiscount = variant.originalPrice && variant.price 
        ? ((variant.originalPrice - variant.price) / variant.originalPrice) * 100 
        : 0;
      
      const bestDiscount = best?.originalPrice && best?.price 
        ? ((best.originalPrice - best.price) / best.originalPrice) * 100 
        : 0;
      
      return currentDiscount > bestDiscount ? variant : best;
    }, product.variants[0]);
  };

  const renderStars = (rating: number = 0) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<i key={i} className="bi bi-star-fill"></i>);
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

  const handleAddToCart = (product: Product) => {
    // Get the best variant (default or first available)
    const defaultVariant = product.variants?.find(v => v.isDefault) || product.variants?.[0];
    if (!defaultVariant) {
      toast.error("Product variant not available");
      return;
    }

    // Check stock availability
    if ((defaultVariant.countInStock || 0) <= 0) {
      toast.error("Product is out of stock");
      return;
    }

    const cartItem = {
      id: defaultVariant.id || product.id || 0,
      productId: product.id || 0,
      variantId: defaultVariant.id || 0,
      name: `${product.name}${defaultVariant.name ? ` - ${defaultVariant.name}` : ""}`,
      price: defaultVariant.price || 0,
      originalPrice: defaultVariant.originalPrice,
      sku: defaultVariant.sku,
      quantity: 1,
      image: getProductImage(product),
      type: product.category?.name || "product",
      maxQuantity: defaultVariant.countInStock || 0,
      attributes: defaultVariant.attributes
    };

    dispatch(addToCart(cartItem));
    toast.success(`${product.name} added to cart!`);
  };

  const handleQuickView = (product: Product) => {
    // This would open a modal with quick product details
    // For now, we'll just navigate to the product detail page
    window.location.href = `/shop-detail/${product.id}`;
  };

  const handleWishlist = (product: Product) => {
    // Get the featured variant or first available variant
    const featuredVariant = product.variants?.find(v => v.isFeatured) || product.variants?.[0];
    if (!featuredVariant) {
      toast.error("Product variant not available");
      return;
    }
    
    toggleWishlist(featuredVariant.id);
  };
  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMin = parseInt(e.target.value);
    const minGap = 5; // Minimum gap between min and max
    if (maxPrice - newMin <= minGap) {
      setMinPrice(maxPrice - minGap);
    } else {
      setMinPrice(newMin);
    }
  };
  
  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMax = parseInt(e.target.value);
    const minGap = 5; // Minimum gap between min and max
    if (newMax - minPrice <= minGap) {
      setMaxPrice(minPrice + minGap);
    } else {
      setMaxPrice(newMax);
    }
  };

  if (loading && products.length === 0) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="spinner-border text-secondary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Breadcrumb Area */}
      <section className="breadcrum-area py-3">
        <div className="container ps-0">
          <div className="main-area ps-0">
            <Link to="/">Home</Link>
            <span> / Shop</span>
          </div>
        </div>
      </section>

      <section className="shop-section py-5">
        <div className="container">
          <div className="row gx-5 gy-4">
            {/* Sidebar (Left Column) */}
            <div className="col-lg-3 mb-4 shop-section-side-bar order-2 order-lg-1">
              {/* Categories */}
              <div className="mb-4">
                <h5 className="fw-bold">Categories</h5>
                <ul className="list-unstyled">
                  <li>
                    <button
                      className={`btn btn-link text-start p-0 ${!selectedCategoryId ? 'text-secondary fw-bold' : ''}`}
                      onClick={() => handleCategoryChange(null)}
                    >
                      All Categories
                    </button>
                  </li>
                  {availableCategories.map((category) => (
                    <li key={category.id}>
                      <button
                        className={`btn btn-link text-start p-0 ${selectedCategoryId === category.id ? 'text-secondary fw-bold' : ''}`}
                        onClick={() => handleCategoryChange(category.id)}
                      >
                        {category.name} ({getCategoryProductCount(category.id)})
                      </button>
                      {selectedCategoryId === category.id && subcategories.length > 0 && (
                        <ul className="ms-3">
                          {subcategories.map((subCategory) => (
                            <li key={subCategory.id}>
                              <button
                                className={`btn btn-link text-start p-0 ${selectedSubCategoryId === subCategory.id ? 'text-secondary fw-bold' : ''}`}
                                onClick={() => handleSubCategoryChange(subCategory.id)}
                              >
                                {subCategory.name} ({getSubCategoryProductCount(subCategory.id)})
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Brands */}
              {availableBrands.length > 0 && (
                <div className="mb-4">
                  <h5 className="fw-bold">Brands</h5>
                  <ul className="list-unstyled">
                    <li>
                      <button
                        className={`btn btn-link text-start p-0 ${!selectedBrandId ? 'text-secondary fw-bold' : ''}`}
                        onClick={() => handleBrandChange(null)}
                      >
                        All Brands
                      </button>
                    </li>
                    {availableBrands.map((brand) => (
                      <li key={brand.id}>
                        <button
                          className={`btn btn-link text-start p-0 ${selectedBrandId === brand.id ? 'text-secondary fw-bold' : ''}`}
                          onClick={() => handleBrandChange(brand.id)}
                        >
                          {brand.name} ({getBrandProductCount(brand.id)})
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Featured Products */}
              {featuredProducts.length > 0 && (
                <div className="mb-4">
                  <h5 className="fw-bold">Featured products</h5>
                  <ul className="list-unstyled">
                    {featuredProducts.map((product) => (
                      <li key={product.id} className="d-flex align-items-center mb-3">
                        <img
                          src={getProductImage(product)}
                          width="76"
                          className="me-2"
                          alt={product.name}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/images/shop-img-01.jpg";
                          }}
                        />
                        <div>
                          <small>
                            <Link to={`/shop-detail/${product.id}`} className="text-decoration-none">
                              {product.name}
                            </Link>
                          </small>
                          <br />
                          <div className="tea-stars text-warning" style={{ lineHeight: 0 }}>
                            {renderStars(product.averageRating || 0)}
                          </div>
                          <strong>{getProductPrice(product)}</strong>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Price Filter */}
              <div className="dual-range-slider">
                <label>Price Range</label>
                <div className="slider">
                  <div className="track"></div>
                  <input
                    type="range"
                    min={priceRange.min}
                    max={priceRange.max}
                    value={minPrice}
                    onChange={handleMinChange}
                  />
                  <input
                    type="range"
                    min={priceRange.min}
                    max={priceRange.max}
                    value={maxPrice}
                    onChange={handleMaxChange}
                  />
                </div>
                <div className="price-values mt-2">
                  <span>
                    $<span id="minValue">{minPrice}</span>
                  </span>
                  <span>
                    $<span id="maxValue">{maxPrice}</span>
                  </span>
                </div>
                <div className="buttons border-buttons">
                  <button
                    className="btn"
                    onClick={() => {
                      setMinPrice(priceRange.min);
                      setMaxPrice(priceRange.max);
                    }}
                  >
                    Reset
                  </button>
                  <button className="btn" onClick={handlePriceFilter}>
                    Apply
                  </button>
                </div>
              </div>

              {/* Clear All Filters */}
              {(selectedCategoryId || selectedSubCategoryId || selectedBrandId || searchQuery || searchInput) && (
                <div className="mt-3">
                  <button 
                    className="btn btn-outline-secondary btn-sm w-100"
                    onClick={resetFilters}
                  >
                    Clear All Filters
                  </button>
                </div>
              )}
            </div>

            {/* Product Grid (Right Column) */}
            <div className="col-lg-9 shop-section-list order-1 order-lg-2">
              {/* Search Bar */}
              <div className="mb-4">
                <div className="row">
                  <div className="col-md-8">
                    <div className="input-group">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Search products..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            setSearchQuery(searchInput);
                            setCurrentPage(1);
                            updateUrlParams({ search: searchInput, page: 1 });
                          }
                        }}
                      />
                      <button 
                        className="btn btn-outline-secondary" 
                        type="button"
                        onClick={() => {
                          setSearchQuery(searchInput);
                          setCurrentPage(1);
                          updateUrlParams({ search: searchInput, page: 1 });
                        }}
                      >
                        <i className="bi bi-search"></i>
                      </button>
                      {(searchQuery || searchInput) && (
                        <button 
                          className="btn btn-outline-secondary" 
                          type="button"
                          onClick={() => {
                            setSearchQuery("");
                            setSearchInput("");
                            setCurrentPage(1);
                            updateUrlParams({ search: null, page: 1 });
                          }}
                        >
                          <i className="bi bi-x"></i>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Active Filters Summary */}
              {(selectedCategoryId || selectedSubCategoryId || selectedBrandId || searchQuery) && (
                <div className="mb-4">
                  <h6 className="fw-bold mb-3">Active Filters</h6>
                  <div className="d-flex flex-wrap gap-2">
                    {searchQuery && (
                      <span className="badge bg-secondary d-flex align-items-center">
                        Search: "{searchQuery}"
                        <button 
                          className="btn-close btn-close-white ms-2" 
                          style={{ fontSize: '0.6rem' }}
                          onClick={() => {
                            setSearchQuery("");
                            setSearchInput("");
                            setCurrentPage(1);
                            updateUrlParams({ search: null, page: 1 });
                          }}
                        ></button>
                      </span>
                    )}
                    {selectedCategoryId && categories.find(cat => cat.id === selectedCategoryId) && (
                      <span className="badge bg-secondary d-flex align-items-center">
                        {categories.find(cat => cat.id === selectedCategoryId)?.name}
                        <button 
                          className="btn-close btn-close-white ms-2" 
                          style={{ fontSize: '0.6rem' }}
                          onClick={() => handleCategoryChange(null)}
                        ></button>
                      </span>
                    )}
                    {selectedSubCategoryId && subcategories.find(sub => sub.id === selectedSubCategoryId) && (
                      <span className="badge bg-secondary d-flex align-items-center">
                        {subcategories.find(sub => sub.id === selectedSubCategoryId)?.name}
                        <button 
                          className="btn-close btn-close-white ms-2" 
                          style={{ fontSize: '0.6rem' }}
                          onClick={() => handleSubCategoryChange(null)}
                        ></button>
                      </span>
                    )}
                    {selectedBrandId && brands.find(brand => brand.id === selectedBrandId) && (
                      <span className="badge bg-secondary d-flex align-items-center">
                        {brands.find(brand => brand.id === selectedBrandId)?.name}
                        <button 
                          className="btn-close btn-close-white ms-2" 
                          style={{ fontSize: '0.6rem' }}
                          onClick={() => handleBrandChange(null)}
                        ></button>
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Top Bar */}
              <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
                <div>
                  Showing {paginatedProducts.length > 0 ? startIndex + 1 : 0}–{startIndex + paginatedProducts.length} of {filteredProducts.length} results
                  {selectedCategoryId && categories.find(cat => cat.id === selectedCategoryId) && (
                    <span className="text-muted ms-2">
                      in {categories.find(cat => cat.id === selectedCategoryId)?.name}
                    </span>
                  )}
                </div>
                <select 
                  className="form-select w-auto"
                  value={sortBy}
                  onChange={(e) => handleSortChange(e.target.value)}
                >
                  <option value="default">Default sorting</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                  <option value="rating">Rating: High to Low</option>
                  <option value="newest">Newest First</option>
                  <option value="sales">Best Selling</option>
                </select>
              </div>

              {/* Error State */}
              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              {/* No Products Found */}
              {filteredProducts.length === 0 && !loading ? (
                <div className="text-center py-5">
                  <h3>No products found</h3>
                  <p className="text-muted">Try adjusting your filters or search terms.</p>
                  <button 
                    className="btn btn-secondary"
                    onClick={resetFilters}
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <>
                  {/* Product Cards - Now properly showing variants */}
                  <div className="row tea-cards g-2">
                    {filteredProducts.map((product) => {
                      const bestVariant = getBestVariantDeal(product);
                      const hasDiscount = bestVariant?.originalPrice && 
                                         bestVariant.originalPrice > (bestVariant.price || 0);
                      const discountPercent = hasDiscount 
                        ? Math.round(((bestVariant.originalPrice! - (bestVariant.price || 0)) / bestVariant.originalPrice!) * 100)
                        : 0;

                      return (
                        <div key={product.id} className="col-xl-4 col-md-4 col-sm-6 col-12">
                          <div className="tea-card-inner position-relative">
                            {hasDiscount && discountPercent > 0 && (
                              <span className="sale-badge">-{discountPercent}%</span>
                            )}
                            {/* Check if any variant is featured */}
                            {product.variants?.some(variant => variant.isFeatured) && (
                              <span className="new-badge">Featured</span>
                            )}
                            
                            {/* Stock status indicator */}
                            {bestVariant && (bestVariant.countInStock || 0) <= (bestVariant.lowStockThreshold || 5) && (
                              <span className="stock-badge bg-warning text-dark">
                                {(bestVariant.countInStock || 0) <= 0 ? 'Out of Stock' : 'Low Stock'}
                              </span>
                            )}
                            
                            <Link to={`/shop-detail/${product.id}`}>
                              <img
                                src={getProductImage(product)}
                                className="tea-img w-100"
                                alt={product.name}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = "/images/shop-img-01.jpg";
                                }}
                              />
                            </Link>
                            <div className="hover-icons gap-2">
                              <i 
                                className="bi bi-eye"
                                title="Quick View"
                                onClick={(e) => {
                                  e.preventDefault();
                                  handleQuickView(product);
                                }}
                              ></i>
                              <i 
                                className={`bi ${bestVariant && isInWishlist(bestVariant.id) ? 'bi-heart-fill text-danger' : 'bi-heart'}`}
                                title={bestVariant && isInWishlist(bestVariant.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                                onClick={(e) => {
                                  e.preventDefault();
                                  handleWishlist(product);
                                }}
                              ></i>
                              <i 
                                className={`bi bi-cart3 ${(bestVariant?.countInStock || 0) <= 0 ? 'text-muted' : ''}`}
                                title={(bestVariant?.countInStock || 0) <= 0 ? "Out of Stock" : "Add to Cart"}
                                onClick={(e) => {
                                  e.preventDefault();
                                  if ((bestVariant?.countInStock || 0) > 0) {
                                    handleAddToCart(product);
                                  }
                                }}
                                style={{ 
                                  cursor: (bestVariant?.countInStock || 0) <= 0 ? 'not-allowed' : 'pointer',
                                  opacity: (bestVariant?.countInStock || 0) <= 0 ? 0.5 : 1
                                }}
                              ></i>
                            </div>
                          </div>
                          <div className="mt-2">
                            <div className="d-flex justify-content-between align-items-start">
                              <Link 
                                to={`/shop-detail/${product.id}`}
                                className="tea-title text-decoration-none text-dark flex-grow-1"
                              >
                                {product.name}
                                {bestVariant?.name && bestVariant.name !== product.name && (
                                  <small className="text-muted d-block">{bestVariant.name}</small>
                                )}
                              </Link>
                              <div className="text-end">
                                <span className="tea-price fw-bold">{getProductPrice(product)}</span>
                                {hasDiscount && (
                                  <div>
                                    <small className="text-muted text-decoration-line-through">
                                      ${bestVariant?.originalPrice}
                                    </small>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="tea-stars text-warning">
                              {renderStars(product.averageRating || 0)}
                              {product.reviewCount && (
                                <span className="text-muted ms-2">({product.reviewCount})</span>
                              )}
                            </div>
                            <div className="d-flex justify-content-between align-items-center mt-1">
                              {product.brand && (
                                <small className="text-muted">by {product.brand.name}</small>
                              )}
                              {bestVariant?.sku && (
                                <small className="text-muted">SKU: {bestVariant.sku}</small>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <nav className="mt-5 d-flex justify-content-center">
                      <ul className="pagination">
                        {currentPage > 1 && (
                          <li className="page-item">
                            <button
                              className="page-link"
                              onClick={() => {
                                setCurrentPage(currentPage - 1);
                                updateUrlParams({ page: currentPage - 1 });
                              }}
                            >
                              &lt;
                            </button>
                          </li>
                        )}
                        
                        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                          const pageNum = i + 1;
                          return (
                            <li key={pageNum} className={`page-item ${currentPage === pageNum ? 'active' : ''}`}>
                              <button
                                className="page-link"
                                onClick={() => {
                                  setCurrentPage(pageNum);
                                  updateUrlParams({ page: pageNum });
                                }}
                              >
                                {pageNum}
                              </button>
                            </li>
                          );
                        })}
                        
                        {totalPages > 5 && currentPage < totalPages - 2 && (
                          <li className="page-item disabled">
                            <span className="page-link">...</span>
                          </li>
                        )}
                        
                        {totalPages > 5 && (
                          <li className={`page-item ${currentPage === totalPages ? 'active' : ''}`}>
                            <button
                              className="page-link"
                              onClick={() => {
                                setCurrentPage(totalPages);
                                updateUrlParams({ page: totalPages });
                              }}
                            >
                              {totalPages}
                            </button>
                          </li>
                        )}
                        
                        {currentPage < totalPages && (
                          <li className="page-item">
                            <button
                              className="page-link"
                              onClick={() => {
                                setCurrentPage(currentPage + 1);
                                updateUrlParams({ page: currentPage + 1 });
                              }}
                            >
                              &gt;
                            </button>
                          </li>
                        )}
                      </ul>
                    </nav>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Shop;
