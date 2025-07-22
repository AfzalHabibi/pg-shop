import React, { useState, useEffect, useMemo } from "react";
import { Container } from "react-bootstrap";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { fetchProducts } from "../redux/slices/productSlice";
import { fetchCategories } from "../redux/slices/categorySlice";
import { fetchBrands } from "../redux/slices/brandSlice";
import { addToCart } from "../redux/slices/cartSlice";
import type { RootState, AppDispatch } from "../redux/store";
import type { Product } from "../redux/slices/productSlice";
import "../../public/css/shop.css";

const Shop: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { products, loading, error, pagination } = useSelector((state: RootState) => state.products);
  const { categories } = useSelector((state: RootState) => state.categories);
  const { brands } = useSelector((state: RootState) => state.brands);
  
  const [searchParams, setSearchParams] = useSearchParams();
  const [minPrice, setMinPrice] = useState(10);
  const [maxPrice, setMaxPrice] = useState(250);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState<number | null>(null);
  const [selectedBrandId, setSelectedBrandId] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState("default");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState(""); // For immediate UI update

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

  // Fetch initial data
  useEffect(() => {
    dispatch(fetchProducts({}));
    dispatch(fetchCategories());
    dispatch(fetchBrands());
  }, [dispatch]);

  // Fetch products with filters - Note: subcategory filter is done client-side for better UX
  useEffect(() => {
    const filters: any = {
      page: currentPage,
      limit: 9,
      isVisible: true,
    };
    
    // Only apply category filter on server-side, subcategory will be filtered client-side
    if (selectedCategoryId && !selectedSubCategoryId) {
      filters.categoryId = selectedCategoryId;
    }
    if (selectedBrandId) filters.brandId = selectedBrandId;
    if (searchQuery) filters.search = searchQuery;
    
    dispatch(fetchProducts(filters));
  }, [dispatch, currentPage, selectedCategoryId, selectedSubCategoryId, selectedBrandId, searchQuery]);
  // Filter products by price, subcategory, and other filters (client-side)
  const filteredProducts = useMemo(() => {
    let filtered = products.filter((product: Product) => {
      // Price filter
      const productMinPrice = product.minPrice || product.variants?.[0]?.price || 0;
      const priceInRange = productMinPrice >= minPrice && productMinPrice <= maxPrice;
      
      // Category filter (only if not already filtered server-side)
      const categoryMatch = selectedCategoryId 
        ? product.categoryId === selectedCategoryId 
        : true;
      
      // Subcategory filter (always done client-side for better performance)
      const subcategoryMatch = selectedSubCategoryId 
        ? product.subCategoryId === selectedSubCategoryId 
        : true;
      
      // Brand filter (backup client-side filter)
      const brandMatch = selectedBrandId 
        ? product.brandId === selectedBrandId 
        : true;
      
      // Search filter (backup client-side filter)
      const searchMatch = searchQuery
        ? (product.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
           product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
           product.brand?.name?.toLowerCase().includes(searchQuery.toLowerCase()))
        : true;
      
      return priceInRange && categoryMatch && subcategoryMatch && brandMatch && searchMatch;
    });
    
    // Sort products
    switch (sortBy) {
      case "price-low":
        return filtered.sort((a, b) => (a.minPrice || a.variants?.[0]?.price || 0) - (b.minPrice || b.variants?.[0]?.price || 0));
      case "price-high":
        return filtered.sort((a, b) => (b.minPrice || b.variants?.[0]?.price || 0) - (a.minPrice || a.variants?.[0]?.price || 0));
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

  // Get featured products for sidebar
  const featuredProducts = useMemo(() => {
    return products.filter((product: Product) => product.isFeatured).slice(0, 3);
  }, [products]);

  // Get subcategories for selected category with product counts
  const subcategories = useMemo(() => {
    if (!selectedCategoryId) return [];
    const category = categories.find(cat => cat.id === selectedCategoryId);
    return category?.subCategories || [];
  }, [categories, selectedCategoryId]);

  // Calculate product counts for categories
  const getCategoryProductCount = (categoryId: number) => {
    return products.filter(product => product.categoryId === categoryId).length;
  };

  // Calculate product counts for subcategories
  const getSubCategoryProductCount = (subCategoryId: number) => {
    return products.filter(product => product.subCategoryId === subCategoryId).length;
  };

  // Calculate product counts for brands
  const getBrandProductCount = (brandId: number) => {
    return products.filter(product => product.brandId === brandId).length;
  };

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
    setMinPrice(10);
    setMaxPrice(250);
    setSelectedCategoryId(null);
    setSelectedSubCategoryId(null);
    setSelectedBrandId(null);
    setSortBy("default");
    setCurrentPage(1);
    setSearchQuery("");
    setSearchInput("");
    setSearchParams({});
  };

  const getProductImage = (product: Product) => {
    if (product.variants && product.variants.length > 0) {
      const variant = product.variants[0];
      if (variant.productVariantImages && variant.productVariantImages.length > 0) {
        return variant.productVariantImages[0].url;
      }
      if (variant.images && Array.isArray(variant.images) && variant.images.length > 0) {
        return variant.images[0];
      }
    }
    return "/images/shop-img-01.jpg"; // Fallback image
  };

  const getProductPrice = (product: Product) => {
    if (product.minPrice && product.maxPrice && product.minPrice !== product.maxPrice) {
      return `$${product.minPrice} - $${product.maxPrice}`;
    }
    return `$${product.minPrice || product.variants?.[0]?.price || 0}`;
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
    const defaultVariant = product.variants?.[0];
    if (!defaultVariant) {
      toast.error("Product variant not found");
      return;
    }

    const cartItem = {
      id: product.id || 0,
      name: product.name || "",
      price: defaultVariant.price || 0,
      quantity: 1,
      image: getProductImage(product),
      type: product.category?.name || "product"
    };

    dispatch(addToCart(cartItem));
    toast.success(`${product.name} added to cart!`);
  };

  const handleQuickView = (product: Product) => {
    // This would open a modal with quick product details
    // For now, we'll just navigate to the product detail page
    window.location.href = `/product/${product.id}`;
  };

  const handleWishlist = (product: Product) => {
    // Implement wishlist functionality here
    toast.info(`${product.name} added to wishlist!`);
  };
  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMin = parseInt(e.target.value);
    if (maxPrice - newMin <= 10) {
      setMinPrice(maxPrice - 10);
    } else {
      setMinPrice(newMin);
    }
  };
  
  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMax = parseInt(e.target.value);
    if (newMax - minPrice <= 10) {
      setMaxPrice(minPrice + 10);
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
                  {categories.map((category) => (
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
              {brands.length > 0 && (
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
                    {brands.map((brand) => (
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
                            <Link to={`/product/${product.id}`} className="text-decoration-none">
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
                    min={10}
                    max={250}
                    value={minPrice}
                    onChange={handleMinChange}
                  />
                  <input
                    type="range"
                    min={10}
                    max={250}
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
                      setMinPrice(10);
                      setMaxPrice(250);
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
                    {selectedCategoryId && (
                      <span className="badge bg-secondary d-flex align-items-center">
                        {categories.find(cat => cat.id === selectedCategoryId)?.name}
                        <button 
                          className="btn-close btn-close-white ms-2" 
                          style={{ fontSize: '0.6rem' }}
                          onClick={() => handleCategoryChange(null)}
                        ></button>
                      </span>
                    )}
                    {selectedSubCategoryId && (
                      <span className="badge bg-secondary d-flex align-items-center">
                        {subcategories.find(sub => sub.id === selectedSubCategoryId)?.name}
                        <button 
                          className="btn-close btn-close-white ms-2" 
                          style={{ fontSize: '0.6rem' }}
                          onClick={() => handleSubCategoryChange(null)}
                        ></button>
                      </span>
                    )}
                    {selectedBrandId && (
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
                  Showing {filteredProducts.length > 0 ? 1 : 0}–{Math.min(filteredProducts.length, 9)} of {pagination?.total || filteredProducts.length} results
                  {selectedCategoryId && (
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
                  {/* Product Cards */}
                  <div className="row tea-cards g-5">
                    {filteredProducts.map((product) => (
                      <div key={product.id} className="col-xl-4 col-md-4 col-sm-6 col-12">
                        <div className="tea-card-inner position-relative">
                          {product.variants?.[0]?.originalPrice && 
                           product.variants[0].originalPrice > (product.variants[0].price || 0) && (
                            <span className="sale-badge">Sale</span>
                          )}
                          {product.isFeatured && <span className="new-badge">Featured</span>}
                          <Link to={`/product/${product.id}`}>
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
                              className="bi bi-heart"
                              title="Add to Wishlist"
                              onClick={(e) => {
                                e.preventDefault();
                                handleWishlist(product);
                              }}
                            ></i>
                            <i 
                              className="bi bi-cart3"
                              title="Add to Cart"
                              onClick={(e) => {
                                e.preventDefault();
                                handleAddToCart(product);
                              }}
                            ></i>
                          </div>
                        </div>
                        <div className="mt-2">
                          <div className="d-flex justify-content-between">
                            <Link 
                              to={`/product/${product.id}`}
                              className="tea-title text-decoration-none text-dark"
                            >
                              {product.name}
                            </Link>
                            <span className="tea-price">{getProductPrice(product)}</span>
                          </div>
                          <div className="tea-stars text-warning">
                            {renderStars(product.averageRating || 0)}
                            {product.reviewCount && (
                              <span className="text-muted ms-2">({product.reviewCount})</span>
                            )}
                          </div>
                          {product.brand && (
                            <small className="text-muted">by {product.brand.name}</small>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pagination */}
                  {pagination && pagination.pages > 1 && (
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
                        
                        {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => {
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
                        
                        {pagination.pages > 5 && currentPage < pagination.pages - 2 && (
                          <li className="page-item disabled">
                            <span className="page-link">...</span>
                          </li>
                        )}
                        
                        {currentPage < pagination.pages && (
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
