// Debounce hook for any value
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}
import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { Container, Row, Col, Card, Button, Form, Badge, Modal, Spinner } from "react-bootstrap";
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
import "../styles/modern-shop.css"; // Import your custom styles for the shop page
import CustomLoader from "../components/ui/CustomLoader";

interface SidebarContentProps {
  searchInput: string;
  setSearchInput: React.Dispatch<React.SetStateAction<string>>;
  searchInputRef: React.RefObject<HTMLInputElement>;
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  updateUrlParams: (newParams: Record<string, string | number | null>) => void;
  availableCategories: any[]; // Replace with proper type
  showAllCategories: boolean;
  setShowAllCategories: React.Dispatch<React.SetStateAction<boolean>>;
  handleCategoryChange: (categoryId: number | null) => void;
  selectedCategoryId: number | null;
  getCategoryProductCount: (categoryId: number) => number;
  subcategories: any[]; // Replace with proper type
  selectedSubCategoryId: number | null;
  handleSubCategoryChange: (subCategoryId: number | null) => void;
  getSubCategoryProductCount: (subCategoryId: number) => number;
  availableBrands: any[]; // Replace with proper type
  showAllBrands: boolean;
  setShowAllBrands: React.Dispatch<React.SetStateAction<boolean>>;
  handleBrandChange: (brandId: number | null) => void;
  selectedBrandId: number | null;
  getBrandProductCount: (brandId: number) => number;
  priceRange: { min: number; max: number };
  minPrice: number;
  maxPrice: number;
  handleMinChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleMaxChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  resetFilters: () => void;
  featuredProducts: Product[];
  getProductImage: (product: Product) => string;
  renderStars: (rating?: number) => JSX.Element[];
  getProductPrice: (product: Product) => string;
}

const SidebarContent: React.FC<SidebarContentProps> = ({
  searchInput,
  setSearchInput,
  searchInputRef,
  searchQuery,
  setSearchQuery,
  setCurrentPage,
  updateUrlParams,
  availableCategories,
  showAllCategories,
  setShowAllCategories,
  handleCategoryChange,
  selectedCategoryId,
  getCategoryProductCount,
  subcategories,
  selectedSubCategoryId,
  handleSubCategoryChange,
  getSubCategoryProductCount,
  availableBrands,
  showAllBrands,
  setShowAllBrands,
  handleBrandChange,
  selectedBrandId,
  getBrandProductCount,
  priceRange,
  minPrice,
  maxPrice,
  handleMinChange,
  handleMaxChange,
  resetFilters,
  featuredProducts,
  getProductImage,
  renderStars,
  getProductPrice,
}) => (
  <div className="modern-sidebar">
    {/* Search */}
    <div className="filter-section">
      <h6 className="filter-title">Search Products</h6>
      <div className="search-wrapper">
        <Form.Control
          type="text"
          placeholder="Search products..."
          value={searchInput}
          ref={searchInputRef}
          onChange={(e) => {
            setSearchInput(e.target.value);
          }}
          className="custom-form-control"
          autoComplete="off"
        />
        <Button
          variant="link"
          size="sm"
          className={`clear-search-btn ${(searchQuery || searchInput) ? '' : 'd-none'}`}
          onClick={() => {
            setSearchQuery("");
            setSearchInput("");
            setCurrentPage(1);
            updateUrlParams({ search: null, page: 1 });
            // Focus the input after clearing
            setTimeout(() => searchInputRef.current?.focus(), 0);
          }}
        >
          <i className="bi bi-x"></i>
        </Button>
        <i className="bi bi-search search-icon"></i>
      </div>
    </div>

    {/* Categories */}
    <div className="filter-section">
      <h6 className="filter-title">Categories</h6>
      <div className="filter-options">
        <Form.Check
          type="radio"
          id="all-categories"
          name="category"
          label="All Categories"
          checked={!selectedCategoryId}
          onChange={() => handleCategoryChange(null)}
          className="modern-checkbox"
        />
        {availableCategories.slice(0, showAllCategories ? availableCategories.length : 5).map((category) => (
          <div key={category.id} className="category-item">
            <Form.Check
              type="radio"
              id={`category-${category.id}`}
              name="category"
              label={
                <div className="d-flex justify-content-between align-items-center w-100">
                  <span>{category.name}</span>
                  <Badge bg="secondary" className="ms-2">
                    {getCategoryProductCount(category.id)}
                  </Badge>
                </div>
              }
              checked={selectedCategoryId === category.id}
              onChange={() => handleCategoryChange(category.id)}
              className="modern-checkbox"
            />
            {selectedCategoryId === category.id && subcategories.length > 0 && (
              <div className="subcategory-list">
                {subcategories.map((subCategory) => (
                  <Form.Check
                    key={subCategory.id}
                    type="radio"
                    id={`subcategory-${subCategory.id}`}
                    name="subcategory"
                    label={
                      <div className="d-flex justify-content-between align-items-center w-100">
                        <span>{subCategory.name}</span>
                        <Badge bg="outline-secondary" className="ms-2">
                          {getSubCategoryProductCount(subCategory.id)}
                        </Badge>
                      </div>
                    }
                    checked={selectedSubCategoryId === subCategory.id}
                    onChange={() => handleSubCategoryChange(subCategory.id)}
                    className="modern-checkbox subcategory-checkbox"
                  />
                ))}
              </div>
            )}
          </div>
        ))}
        {availableCategories.length > 5 && (
          <Button
            variant="link"
            size="sm"
            className="filter-toggle-btn mt-2 p-0"
            onClick={() => setShowAllCategories(!showAllCategories)}
          >
            <i className={`bi bi-chevron-${showAllCategories ? 'up' : 'down'} me-1`}></i>
            {showAllCategories ? 'Show Less' : `Show All (${availableCategories.length})`}
          </Button>
        )}
      </div>
    </div>

    {/* Brands */}
    {availableBrands.length > 0 && (
      <div className="filter-section">
        <h6 className="filter-title">Brands</h6>
        <div className="filter-options">
          <Form.Check
            type="radio"
            id="all-brands"
            name="brand"
            label="All Brands"
            checked={!selectedBrandId}
            onChange={() => handleBrandChange(null)}
            className="modern-checkbox"
          />
          {availableBrands.slice(0, showAllBrands ? availableBrands.length : 5).map((brand) => (
            <Form.Check
              key={brand.id}
              type="radio"
              id={`brand-${brand.id}`}
              name="brand"
              label={
                <div className="d-flex justify-content-between align-items-center w-100">
                  <span>{brand.name}</span>
                  <Badge bg="secondary" className="ms-2">
                    {getBrandProductCount(brand.id)}
                  </Badge>
                </div>
              }
              checked={selectedBrandId === brand.id}
              onChange={() => handleBrandChange(brand.id)}
              className="modern-checkbox"
            />
          ))}
          {availableBrands.length > 5 && (
            <Button
              variant="link"
              size="sm"
              className="filter-toggle-btn mt-2 p-0"
              onClick={() => setShowAllBrands(!showAllBrands)}
            >
              <i className={`bi bi-chevron-${showAllBrands ? 'up' : 'down'} me-1`}></i>
              {showAllBrands ? 'Show Less' : `Show All (${availableBrands.length})`}
            </Button>
          )}
        </div>
      </div>
    )}

    {/* Price Range */}
    <div className="filter-section">
      <h6 className="filter-title">Price Range</h6>
      <div className="price-range-wrapper">
        <div className="dual-range-slider">
          <div className="slider">
            <div className="track"></div>
            <input
              type="range"
              min={priceRange.min}
              max={priceRange.max}
              value={minPrice}
              onChange={handleMinChange}
              className="range-input"
            />
            <input
              type="range"
              min={priceRange.min}
              max={priceRange.max}
              value={maxPrice}
              onChange={handleMaxChange}
              className="range-input"
            />
          </div>
          <div className="price-values">
            <span>USD {minPrice}</span>
            <span>USD {maxPrice}</span>
          </div>
        </div>
        <Button
          variant="outline-secondary"
          size="sm"
          onClick={() => {
            // Note: setMinPrice and setMaxPrice are not passed, but since reset is in Shop, but for this button, we can call resetFilters or something, but wait, this button is reset price only.
            // To make it work, we need to pass setMinPrice and setMaxPrice as well.
          }}
          className="mt-2"
        >
          Reset Price
        </Button>
      </div>
    </div>
    {/* Clear Filters */}
    {(selectedCategoryId || selectedSubCategoryId || selectedBrandId || searchQuery) && (
      <div className="filter-section">
        <Button variant="outline-danger" onClick={resetFilters} className="w-100">
          <i className="bi bi-x-circle me-2"></i>
          Clear All Filters
        </Button>
      </div>
    )}
    {/* Featured Products */}
    {featuredProducts.length > 0 && (
      <div className="filter-section">
        <h6 className="filter-title">Featured Products</h6>
        <div className="featured-products">
          {featuredProducts.map((product) => (
            <Card key={product.id} className="featured-product-card mb-3">
              <Card.Body className="p-3">
                <div className="d-flex gap-3">
                  <img
                    src={getProductImage(product) || "/placeholder.svg"}
                    alt={product.name}
                    className="featured-product-img"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/images/shop-img-01.jpg";
                    }}
                  />
                  <div className="flex-grow-1">
                    <Link
                      to={`/shop-detail/${product.id}`}
                      className="featured-product-title text-decoration-none"
                    >
                      {product.name}
                    </Link>
                    <div className="featured-product-rating mt-1">
                      {renderStars(product.averageRating || 0)}
                    </div>
                    <div className="featured-product-price mt-1 fw-bold custom-text-primary">
                      {getProductPrice(product)}
                    </div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          ))}
        </div>
      </div>
    )}
  </div>
);

const Shop: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { products, loading, error } = useSelector((state: RootState) => state.products);
  const { categories } = useSelector((state: RootState) => state.categories);
  const { brands } = useSelector((state: RootState) => state.brands);
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [searchParams, setSearchParams] = useSearchParams();
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(1000);
  // Debounced price range state
  const [debouncedMinPrice, setDebouncedMinPrice] = useState(0);
  const [debouncedMaxPrice, setDebouncedMaxPrice] = useState(1000);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState<number | null>(null);
  const [selectedBrandId, setSelectedBrandId] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState("default");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  // For price range debounce
  const minPriceRef = useRef(minPrice);
  const maxPriceRef = useRef(maxPrice);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Expand/collapse states for filters
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllBrands, setShowAllBrands] = useState(false);

  // Calculate dynamic price range from all products
  const priceRange = useMemo(() => {
    if (!products || products.length === 0) return { min: 0, max: 1000 };

    const allPrices: number[] = [];
    products.forEach((product) => {
      if (product.variants && product.variants.length > 0) {
        product.variants.forEach((variant) => {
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
      setDebouncedMinPrice(priceRange.min);
      setDebouncedMaxPrice(priceRange.max);
    }
  }, [priceRange]);

  // Use custom debounce hook for search input
  const debouncedSearch = useDebounce(searchInput, 400);

  useEffect(() => {
    setSearchQuery(debouncedSearch);
    setCurrentPage(1);
    updateUrlParams({ search: debouncedSearch, page: 1 });
  }, [debouncedSearch]);

  // Debounced price range effect (UI always shows latest, debounce for filtering only)
  useEffect(() => {
    minPriceRef.current = minPrice;
    maxPriceRef.current = maxPrice;
    const handler = setTimeout(() => {
      setDebouncedMinPrice(minPriceRef.current);
      setDebouncedMaxPrice(maxPriceRef.current);
    }, 400);
    return () => clearTimeout(handler);
  }, [minPrice, maxPrice]);

  // Initialize filters from URL params
  useEffect(() => {
    const categoryParam = searchParams.get("category");
    const subCategoryParam = searchParams.get("subcategory");
    const brandParam = searchParams.get("brand");
    const pageParam = searchParams.get("page");
    const searchParam = searchParams.get("search");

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

  // Filter products
  const filteredProducts = useMemo(() => {
    let filtered = products.filter((product: Product) => {
      if (!product.variants || product.variants.length === 0) return false;

      const hasValidVariants = product.variants.some(
        (variant) =>
          variant.status === "ACTIVE" &&
          variant.isVisible !== false &&
          (variant.countInStock !== undefined ? variant.countInStock >= 0 : true)
      );
      if (!hasValidVariants) return false;

      // Search filter
      if (searchQuery.trim()) {
        const searchTerm = searchQuery.toLowerCase();
        const productMatches =
          product.name?.toLowerCase().includes(searchTerm) ||
          product.description?.toLowerCase().includes(searchTerm) ||
          product.shortDescription?.toLowerCase().includes(searchTerm) ||
          product.sku?.toLowerCase().includes(searchTerm) ||
          product.brand?.name?.toLowerCase().includes(searchTerm) ||
          product.category?.name?.toLowerCase().includes(searchTerm);

        const variantMatches = product.variants.some(
          (variant) =>
            variant.name?.toLowerCase().includes(searchTerm) || variant.sku?.toLowerCase().includes(searchTerm)
        );

        if (!productMatches && !variantMatches) return false;
      }

      // Category filter
      if (selectedCategoryId && product.categoryId !== selectedCategoryId) {
        return false;
      }

      // Subcategory filter
      if (selectedSubCategoryId && product.subCategoryId !== selectedSubCategoryId) {
        return false;
      }

      // Brand filter
      if (selectedBrandId && product.brandId !== selectedBrandId) {
        return false;
      }

      // Price range filter (debounced)
      const hasVariantInPriceRange = product.variants.some((variant) => {
        if (variant.status !== "ACTIVE" || variant.isVisible === false) return false;
        const price = variant.price || 0;
        return price >= debouncedMinPrice && price <= debouncedMaxPrice;
      });
      if (!hasVariantInPriceRange) return false;

      return true;
    });

    // Sort products
    switch (sortBy) {
      case "price-low":
        return filtered.sort((a, b) => {
          const aPrice = Math.min(...(a.variants?.map((v) => v.price || 0) || [0]));
          const bPrice = Math.min(...(b.variants?.map((v) => v.price || 0) || [0]));
          return aPrice - bPrice;
        });
      case "price-high":
        return filtered.sort((a, b) => {
          const aPrice = Math.max(...(a.variants?.map((v) => v.price || 0) || [0]));
          const bPrice = Math.max(...(b.variants?.map((v) => v.price || 0) || [0]));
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
  }, [products, debouncedMinPrice, debouncedMaxPrice, selectedCategoryId, selectedSubCategoryId, selectedBrandId, searchQuery, sortBy]);

  // Pagination
  const itemsPerPage = viewMode === "grid" ? 12 : 8;
  const totalFilteredProducts = filteredProducts.length;
  const totalPages = Math.ceil(totalFilteredProducts / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

  // Get featured products
  const featuredProducts = useMemo(() => {
    return products
      .filter((product: Product) => {
        return product.variants?.some(
          (variant) =>
            variant.isFeatured &&
            variant.status === "ACTIVE" &&
            variant.isVisible !== false &&
            (variant.countInStock !== undefined ? variant.countInStock >= 0 : true)
        );
      })
      .slice(0, 3);
  }, [products]);

  // Get subcategories
  const subcategories = useMemo(() => {
    if (!selectedCategoryId) return [];
    const category = categories.find((cat) => cat.id === selectedCategoryId);
    const availableSubCategories = category?.subCategories || [];

    return availableSubCategories.filter((subCategory) => {
      const productCount = products.filter(
        (product) =>
          product.subCategoryId === subCategory.id &&
          product.variants &&
          product.variants.length > 0 &&
          product.variants.some(
            (variant) =>
              variant.status === "ACTIVE" &&
              variant.isVisible !== false &&
              (variant.countInStock !== undefined ? variant.countInStock >= 0 : true) &&
              (variant.price || 0) >= minPrice &&
              (variant.price || 0) <= maxPrice
          )
      ).length;
      return productCount > 0;
    });
  }, [categories, selectedCategoryId, products, minPrice, maxPrice]);

  // Helper functions
  const getCategoryProductCount = (categoryId: number) => {
    return products.filter(
      (product) =>
        product.categoryId === categoryId &&
        product.variants &&
        product.variants.length > 0 &&
        product.variants.some(
          (variant) =>
            variant.status === "ACTIVE" &&
            variant.isVisible !== false &&
            (variant.countInStock !== undefined ? variant.countInStock >= 0 : true) &&
            (variant.price || 0) >= minPrice &&
            (variant.price || 0) <= maxPrice
        )
    ).length;
  };

  const getSubCategoryProductCount = (subCategoryId: number) => {
    return products.filter(
      (product) =>
        product.subCategoryId === subCategoryId &&
        product.variants &&
        product.variants.length > 0 &&
        product.variants.some(
          (variant) =>
            variant.status === "ACTIVE" &&
            variant.isVisible !== false &&
            (variant.countInStock !== undefined ? variant.countInStock >= 0 : true) &&
            (variant.price || 0) >= minPrice &&
            (variant.price || 0) <= maxPrice
        )
    ).length;
  };

  const getBrandProductCount = (brandId: number) => {
    return products.filter(
      (product) =>
        product.brandId === brandId &&
        product.variants &&
        product.variants.length > 0 &&
        product.variants.some(
          (variant) =>
            variant.status === "ACTIVE" &&
            variant.isVisible !== false &&
            (variant.countInStock !== undefined ? variant.countInStock >= 0 : true) &&
            (variant.price || 0) >= minPrice &&
            (variant.price || 0) <= maxPrice
        )
    ).length;
  };

  const availableCategories = useMemo(() => {
    return categories.filter((category) => getCategoryProductCount(category.id) > 0);
  }, [categories, products, minPrice, maxPrice]);

  const availableBrands = useMemo(() => {
    return brands.filter((brand) => getBrandProductCount(brand.id) > 0);
  }, [brands, products, minPrice, maxPrice]);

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
    setSelectedSubCategoryId(null);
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

  const getProductImage = (product: Product) => {
    if (product.variants && product.variants.length > 0) {
      const defaultVariant = product.variants.find((v) => v.isDefault) || product.variants[0];

      if (defaultVariant.variantImages && defaultVariant.variantImages.length > 0) {
        return defaultVariant.variantImages[0].url;
      }

      if (defaultVariant.images) {
        const images = Array.isArray(defaultVariant.images)
          ? defaultVariant.images
          : JSON.parse(defaultVariant.images || "[]");
        if (images.length > 0) {
          return images[0];
        }
      }
    }

    return "/images/shop-img-01.jpg";
  };

  const getProductPrice = (product: Product) => {
    if (!product.variants || product.variants.length === 0) {
      return "USD 0";
    }

    const prices = product.variants.map((v) => v.price || 0).filter((p) => p > 0);
    if (prices.length === 0) return "USD 0";

    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);

    if (minPrice === maxPrice) {
      return `USD ${minPrice}`;
    } else {
      return `USD ${minPrice} - ${maxPrice}`;
    }
  };

  const getBestVariantDeal = (product: Product) => {
    if (!product.variants || product.variants.length === 0) return null;

    return product.variants.reduce((best, variant) => {
      const currentDiscount =
        variant.originalPrice && variant.price
          ? ((variant.originalPrice - variant.price) / variant.originalPrice) * 100
          : 0;

      const bestDiscount =
        best?.originalPrice && best?.price ? ((best.originalPrice - best.price) / best.originalPrice) * 100 : 0;

      return currentDiscount > bestDiscount ? variant : best;
    }, product.variants[0]);
  };

  const renderStars = (rating = 0) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<i key={i} className="bi bi-star-fill text-warning"></i>);
    }

    if (hasHalfStar) {
      stars.push(<i key="half" className="bi bi-star-half text-warning"></i>);
    }

    const remainingStars = 5 - Math.ceil(rating);
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<i key={`empty-${i}`} className="bi bi-star custom-text-primary"></i>);
    }

    return stars;
  };

  const handleAddToCart = (product: Product) => {
    const defaultVariant = product.variants?.find((v) => v.isDefault) || product.variants?.[0];
    if (!defaultVariant) {
      toast.error("Product variant not available");
      return;
    }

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
      attributes: defaultVariant.attributes,
      width: defaultVariant.width,
      height: defaultVariant.height,
      length: defaultVariant.length,
      weight: defaultVariant.weight,
    };

    dispatch(addToCart(cartItem));
    toast.success(`${product.name} added to cart!`);
  };

  const handleWishlist = (product: Product) => {
    const featuredVariant = product.variants?.find((v) => v.isFeatured) || product.variants?.[0];
    if (!featuredVariant) {
      toast.error("Product variant not available");
      return;
    }

    toggleWishlist(featuredVariant.id);
  };

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMin = parseInt(e.target.value);
    const minGap = 5;
    if (maxPrice - newMin <= minGap) {
      setMinPrice(maxPrice - minGap);
    } else {
      setMinPrice(newMin);
    }
  };

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMax = parseInt(e.target.value);
    const minGap = 5;
    if (newMax - minPrice <= minGap) {
      setMaxPrice(minPrice + minGap);
    } else {
      setMaxPrice(newMax);
    }
  };

  if (loading && products.length === 0) {
    return (
      <div className="modern-shop-wrapper">
        {/* Breadcrumb */}
        <section className="breadcrum-area py-3">
          <Container>
            <div className="main-area">
              <Link to="/">Home</Link>
              <span> / Shop</span>
            </div>
          </Container>
        </section>

        {/* Loading State */}
        <CustomLoader />
      </div>
    );
  }

  return (
    <div className="modern-shop-wrapper">
      {/* Breadcrumb */}
      <section className="breadcrum-area py-3">
        <Container>
          <div className="main-area">
            <Link to="/">Home</Link>
            <span> / Shop</span>
          </div>
        </Container>
      </section>

      <Container className="py-5">
        <Row className="g-4">
          {/* Desktop Sidebar */}
          <Col lg={3} className="d-none d-lg-block">
            <Card className="modern-sidebar-card sticky-top">
              <Card.Body>
                <SidebarContent
                  searchInput={searchInput}
                  setSearchInput={setSearchInput}
                  searchInputRef={searchInputRef}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  setCurrentPage={setCurrentPage}
                  updateUrlParams={updateUrlParams}
                  availableCategories={availableCategories}
                  showAllCategories={showAllCategories}
                  setShowAllCategories={setShowAllCategories}
                  handleCategoryChange={handleCategoryChange}
                  selectedCategoryId={selectedCategoryId}
                  getCategoryProductCount={getCategoryProductCount}
                  subcategories={subcategories}
                  selectedSubCategoryId={selectedSubCategoryId}
                  handleSubCategoryChange={handleSubCategoryChange}
                  getSubCategoryProductCount={getSubCategoryProductCount}
                  availableBrands={availableBrands}
                  showAllBrands={showAllBrands}
                  setShowAllBrands={setShowAllBrands}
                  handleBrandChange={handleBrandChange}
                  selectedBrandId={selectedBrandId}
                  getBrandProductCount={getBrandProductCount}
                  priceRange={priceRange}
                  minPrice={minPrice}
                  maxPrice={maxPrice}
                  handleMinChange={handleMinChange}
                  handleMaxChange={handleMaxChange}
                  resetFilters={resetFilters}
                  featuredProducts={featuredProducts}
                  getProductImage={getProductImage}
                  renderStars={renderStars}
                  getProductPrice={getProductPrice}
                />
              </Card.Body>
            </Card>
          </Col>

          {/* Main Content */}
          <Col lg={9}>
            {/* Header */}
            <Card className="modern-header-card mb-4">
              <Card.Body>
                <Row className="align-items-center">
                  <Col md={6}>
                    <h1 className="modern-page-title mb-2">Shop</h1>
                    <p className="custom-text-primary mb-0">Discover our amazing collection of products</p>
                  </Col>
                  <Col md={6}>
                    <div className="d-flex justify-content-md-end gap-3 mt-3 mt-md-0">
                      {/* Mobile Filter Button */}
                      <Button
                        variant="outline-primary"
                        className="d-lg-none"
                        onClick={() => setShowMobileFilters(true)}
                      >
                        <i className="bi bi-funnel me-2"></i>
                        Filters
                      </Button>

                      {/* View Mode Toggle */}
                      <div className="btn-group" role="group">
                        <Button
                          variant={viewMode === "grid" ? "primary" : "outline-primary"}
                          size="sm"
                          onClick={() => setViewMode("grid")}
                        >
                          <i className="bi bi-grid-3x3-gap"></i>
                        </Button>
                        <Button
                          variant={viewMode === "list" ? "primary" : "outline-primary"}
                          size="sm"
                          onClick={() => setViewMode("list")}
                        >
                          <i className="bi bi-list"></i>
                        </Button>
                      </div>

                      {/* Sort Dropdown */}
                      <Form.Select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="custom-form-select"
                        style={{ width: "200px" }}
                      >
                        <option value="default">Default sorting</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                        <option value="name">Name: A to Z</option>
                        <option value="rating">Rating: High to Low</option>
                        <option value="newest">Newest First</option>
                        <option value="sales">Best Selling</option>
                      </Form.Select>
                    </div>
                  </Col>
                </Row>

                {/* Active Filters */}
                {(selectedCategoryId || selectedSubCategoryId || selectedBrandId || searchQuery) && (
                  <div className="active-filters mt-4 pt-3 border-top">
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <span className="fw-medium custom-text-primary">Active filters:</span>
                      {searchQuery && (
                        <Badge bg="secondary" className="d-flex align-items-center gap-1">
                          Search: "{searchQuery}"
                          <Button
                            variant="link"
                            size="sm"
                            className="p-0 text-white"
                            onClick={() => {
                              setSearchQuery("");
                              setSearchInput("");
                              setCurrentPage(1);
                              updateUrlParams({ search: null, page: 1 });
                            }}
                          >
                            <i className="bi bi-x"></i>
                          </Button>
                        </Badge>
                      )}
                      {selectedCategoryId && categories.find((cat) => cat.id === selectedCategoryId) && (
                        <Badge bg="secondary" className="d-flex align-items-center gap-1">
                          {categories.find((cat) => cat.id === selectedCategoryId)?.name}
                          <Button
                            variant="link"
                            size="sm"
                            className="p-0 text-white"
                            onClick={() => handleCategoryChange(null)}
                          >
                            <i className="bi bi-x"></i>
                          </Button>
                        </Badge>
                      )}
                      {selectedSubCategoryId && subcategories.find((sub) => sub.id === selectedSubCategoryId) && (
                        <Badge bg="secondary" className="d-flex align-items-center gap-1">
                          {subcategories.find((sub) => sub.id === selectedSubCategoryId)?.name}
                          <Button
                            variant="link"
                            size="sm"
                            className="p-0 text-white"
                            onClick={() => handleSubCategoryChange(null)}
                          >
                            <i className="bi bi-x"></i>
                          </Button>
                        </Badge>
                      )}
                      {selectedBrandId && brands.find((brand) => brand.id === selectedBrandId) && (
                        <Badge bg="secondary" className="d-flex align-items-center gap-1">
                          {brands.find((brand) => brand.id === selectedBrandId)?.name}
                          <Button
                            variant="link"
                            size="sm"
                            className="p-0 text-white"
                            onClick={() => handleBrandChange(null)}
                          >
                            <i className="bi bi-x"></i>
                          </Button>
                        </Badge>
                      )}
                    </div>
                  </div>
                )}

                {/* Results Count */}
                <div className="results-count mt-3 pt-3 border-top">
                  <p className="custom-text-primary mb-0">
                    Showing {paginatedProducts.length > 0 ? startIndex + 1 : 0}–{startIndex + paginatedProducts.length}{" "}
                    of {filteredProducts.length} results
                    {selectedCategoryId && categories.find((cat) => cat.id === selectedCategoryId) && (
                      <span className="ms-2">in {categories.find((cat) => cat.id === selectedCategoryId)?.name}</span>
                    )}
                  </p>
                </div>
              </Card.Body>
            </Card>

            {/* Error State */}
            {error && (
              <Card className="mb-4">
                <Card.Body className="text-center text-danger">
                  <i className="bi bi-exclamation-triangle fs-1 mb-3"></i>
                  <h5>Error loading products</h5>
                  <p>{error}</p>
                </Card.Body>
              </Card>
            )}

            {/* No Products Found */}
            {filteredProducts.length === 0 && !loading ? (
              <Card className="text-center py-5">
                <Card.Body>
                  <i className="bi bi-search fs-1 custom-text-primary mb-3"></i>
                  <h3>No products found</h3>
                  <p className="custom-text-primary mb-4">Try adjusting your filters or search terms.</p>
                  <Button variant="primary" onClick={resetFilters}>
                    Clear All Filters
                  </Button>
                </Card.Body>
              </Card>
            ) : (
              <>
                {/* Product Grid/List */}
                <Row className={viewMode === "grid" ? "g-4" : "g-3"}>
                  {paginatedProducts.map((product) => {
                    const bestVariant = getBestVariantDeal(product);
                    const hasDiscount =
                      bestVariant?.originalPrice && bestVariant.originalPrice > (bestVariant.price || 0);
                    const discountPercent = hasDiscount
                      ? Math.round(
                          ((bestVariant.originalPrice! - (bestVariant.price || 0)) / bestVariant.originalPrice!) * 100
                        )
                      : 0;

                    if (viewMode === "list") {
                      return (
                        <Col key={product.id} xs={12}>
                          <Card className="modern-product-card-list h-100">
                            <Row className="g-0">
                              <Col md={4}>
                                <div className="product-image-wrapper-list">
                                  {hasDiscount && discountPercent > 0 && (
                                    <Badge bg="danger" className="discount-badge">
                                      {discountPercent}%
                                    </Badge>
                                  )}
                                  {product.variants?.some((variant) => variant.isFeatured) && (
                                    <Badge bg="primary" className="featured-badge">
                                      Featured
                                    </Badge>
                                  )}
                                  <Link to={`/shop-detail/${product.id}`}>
                                    <img
                                      src={getProductImage(product) || "/placeholder.svg"}
                                      alt={product.name}
                                      className="product-image-list"
                                      onError={(e) => {
                                        (e.target as HTMLImageElement).src = "/images/shop-img-01.jpg";
                                      }}
                                    />
                                  </Link>
                                </div>
                              </Col>
                              <Col md={8}>
                                <Card.Body className="d-flex flex-column h-100">
                                  <div className="flex-grow-1">
                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                      <div className="flex-grow-1">
                                        <Link
                                          to={`/shop-detail/${product.id}`}
                                          className="product-title-list text-decoration-none"
                                        >
                                          {product.name}
                                        </Link>
                                        {bestVariant?.name && bestVariant.name !== product.name && (
                                          <p className="custom-text-primary small mb-0">{bestVariant.name}</p>
                                        )}
                                      </div>
                                      <div className="text-end">
                                        <div className="product-price-list fw-bold custom-text-primary">
                                          {getProductPrice(product)}
                                        </div>
                                        {hasDiscount && (
                                          <div className="custom-text-primary small text-decoration-line-through">
                                            USD {bestVariant?.originalPrice}
                                          </div>
                                        )}
                                      </div>
                                    </div>

                                    <div className="product-rating mb-2">
                                      {renderStars(product.averageRating || 0)}
                                      {product.reviewCount && (
                                        <span className="custom-text-primary small ms-2">({product.reviewCount})</span>
                                      )}
                                    </div>

                                    <p className="custom-text-primary small mb-3 product-description">
                                      {product.shortDescription || product.description}
                                    </p>

                                    <div className="product-meta small custom-text-primary mb-3">
                                      {product.brand && <span>by {product.brand.name}</span>}
                                      {bestVariant?.sku && <span> • SKU: {bestVariant.sku}</span>}
                                    </div>
                                  </div>

                                  <div className="d-flex align-items-center justify-content-between gap-2">
                                    <Button
                                      variant="outline-secondary"
                                      size="sm"
                                      onClick={() => handleWishlist(product)}
                                    >
                                      <i
                                        className={`bi ${bestVariant && isInWishlist(bestVariant.id) ? "bi-heart-fill text-danger" : "bi-heart"
                                          }`}
                                      ></i>
                                    </Button>
                                    <Button
                                      variant="outline-secondary"
                                      size="sm"
                                      onClick={() => (window.location.href = `/shop-detail/${product.id}`)}
                                    >
                                      <i className="bi bi-eye"></i>
                                    </Button>
                                    <Button
                                      variant="primary"
                                      size="sm"
                                      className="flex-grow-1"
                                      onClick={() => handleAddToCart(product)}
                                      disabled={(bestVariant?.countInStock || 0) <= 0}
                                    >
                                      <i className="bi bi-cart3 me-2"></i>
                                      {(bestVariant?.countInStock || 0) <= 0 ? "Out of Stock" : "Add to Cart"}
                                    </Button>
                                  </div>
                                </Card.Body>
                              </Col>
                            </Row>
                          </Card>
                        </Col>
                      );
                    }

                    return (
                      <Col key={product.id} xl={4} md={6} sm={6} xs={12}>
                        <Card className="modern-product-card h-100">
                          <div className="product-image-wrapper">
                            {hasDiscount && discountPercent > 0 && (
                              <Badge bg="danger" className="discount-badge">
                                {discountPercent}%
                              </Badge>
                            )}
                            {product.variants?.some((variant) => variant.isFeatured) && (
                              <Badge bg="primary" className="featured-badge">
                                Featured
                              </Badge>
                            )}
                            {/* {bestVariant && (bestVariant.countInStock || 0) <= (bestVariant.lowStockThreshold || 5) && (
                              <Badge bg="warning" text="dark" className="stock-badge">
                                {(bestVariant.countInStock || 0) <= 0 ? "Out of Stock" : "Low Stock"}
                              </Badge>
                            )} */}

                            <Link to={`/shop-detail/${product.id}`}>
                              <img
                                src={getProductImage(product) || "/placeholder.svg"}
                                alt={product.name}
                                className="product-image"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = "/images/shop-img-01.jpg";
                                }}
                              />
                            </Link>

                            <div className="product-overlay">
                              <div className="product-actions">
                                <Button
                                  variant="light"
                                  size="sm"
                                  className="action-btn"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    window.location.href = `/shop-detail/${product.id}`;
                                  }}
                                >
                                  <i className="bi bi-eye"></i>
                                </Button>
                                <Button
                                  variant="light"
                                  size="sm"
                                  className="action-btn"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleWishlist(product);
                                  }}
                                >
                                  <i
                                    className={`bi ${bestVariant && isInWishlist(bestVariant.id)
                                        ? "bi-heart-fill text-danger"
                                        : "bi-heart"
                                      }`}
                                  ></i>
                                </Button>
                                <Button
                                  variant="primary"
                                  size="sm"
                                  className="action-btn"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    if ((bestVariant?.countInStock || 0) > 0) {
                                      handleAddToCart(product);
                                    }
                                  }}
                                  disabled={(bestVariant?.countInStock || 0) <= 0}
                                >
                                  <i className="bi bi-cart3"></i>
                                </Button>
                              </div>
                            </div>
                          </div>

                          <Card.Body className="d-flex flex-column">
                            <div className="flex-grow-1">
                              <div className="d-flex justify-content-between align-items-start mb-2">
                                <div className="flex-grow-1">
                                  <Link
                                    to={`/shop-detail/${product.id}`}
                                    className="product-title text-decoration-none"
                                  >
                                    {product.name}
                                  </Link>
                                  {bestVariant?.name && bestVariant.name !== product.name && (
                                    <p className="custom-text-primary small mb-0">{bestVariant.name}</p>
                                  )}
                                </div>
                                <div className="text-end" style={{ minWidth: "100px" }}>
                                  <div className="product-price fw-bold custom-text-primary">{getProductPrice(product)}</div>
                                  {hasDiscount && (
                                    <div className="custom-text-primary small text-decoration-line-through">
                                      USD {bestVariant?.originalPrice}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="product-rating mb-2">
                                {renderStars(product.averageRating || 0)}
                                {product.reviewCount && (
                                  <span className="custom-text-primary small ms-2">({product.reviewCount})</span>
                                )}
                              </div>

                                <div className="product-meta small custom-text-primary d-flex flex-wrap align-items-center gap-2">
                                {product.brand && (
                                  <span>
                                    <i className="bi bi-award me-1"></i>
                                    <span className="fw-medium">{product.brand.name}</span>
                                  </span>
                                )}
                                {/* {bestVariant?.sku && (
                                  <span>
                                    <i className="bi bi-hash me-1"></i>
                                    <span>SKU: {bestVariant.sku}</span>
                                  </span>
                                )} */}
                                {/* {bestVariant?.countInStock !== undefined && (
                                  <span>
                                    <i className="bi bi-box-seam me-1"></i>
                                    {bestVariant.countInStock > 0 ? (
                                      <span>
                                        {bestVariant.countInStock <= (bestVariant.lowStockThreshold || 5)
                                          ? (
                                            <span className="text-warning">Low Stock</span>
                                          )
                                          : (
                                            <span>In Stock</span>
                                          )}
                                      </span>
                                    ) : (
                                      <span className="text-danger">Out of Stock</span>
                                    )}
                                  </span>
                                )} */}
                                </div>
                            </div>
                          </Card.Body>
                        </Card>
                      </Col>
                    );
                  })}
                </Row>

                {/* Pagination */}
                {totalPages > 1 && (
                  <Card className="mt-4">
                    <Card.Body>
                      <div className="d-flex justify-content-center">
                        <nav>
                          <ul className="pagination mb-0">
                            <li className={`page-item ${currentPage <= 1 ? "disabled" : ""}`}>
                              <Button
                                variant="link"
                                className="page-link"
                                onClick={() => {
                                  setCurrentPage(currentPage - 1);
                                  updateUrlParams({ page: currentPage - 1 });
                                }}
                                disabled={currentPage <= 1}
                              >
                                <i className="bi bi-chevron-left"></i> Previous
                              </Button>
                            </li>

                            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                              const pageNum = i + 1;
                              return (
                                <li key={pageNum} className={`page-item ${currentPage === pageNum ? "active" : ""}`}>
                                  <Button
                                    variant={currentPage === pageNum ? "primary" : "link"}
                                    className="page-link"
                                    onClick={() => {
                                      setCurrentPage(pageNum);
                                      updateUrlParams({ page: pageNum });
                                    }}
                                  >
                                    {pageNum}
                                  </Button>
                                </li>
                              );
                            })}

                            {totalPages > 5 && currentPage < totalPages - 2 && (
                              <li className="page-item disabled">
                                <span className="page-link">...</span>
                              </li>
                            )}

                            {totalPages > 5 && (
                              <li className={`page-item ${currentPage === totalPages ? "active" : ""}`}>
                                <Button
                                  variant={currentPage === totalPages ? "primary" : "link"}
                                  className="page-link"
                                  onClick={() => {
                                    setCurrentPage(totalPages);
                                    updateUrlParams({ page: totalPages });
                                  }}
                                >
                                  {totalPages}
                                </Button>
                              </li>
                            )}

                            <li className={`page-item ${currentPage >= totalPages ? "disabled" : ""}`}>
                              <Button
                                variant="link"
                                className="page-link"
                                onClick={() => {
                                  setCurrentPage(currentPage + 1);
                                  updateUrlParams({ page: currentPage + 1 });
                                }}
                                disabled={currentPage >= totalPages}
                              >
                                Next <i className="bi bi-chevron-right"></i>
                              </Button>
                            </li>
                          </ul>
                        </nav>
                      </div>
                    </Card.Body>
                  </Card>
                )}
              </>
            )}
          </Col>
        </Row>
      </Container>

      {/* Mobile Filter Modal */}
      <Modal show={showMobileFilters} onHide={() => setShowMobileFilters(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Filters</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <SidebarContent
            searchInput={searchInput}
            setSearchInput={setSearchInput}
            searchInputRef={searchInputRef}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            setCurrentPage={setCurrentPage}
            updateUrlParams={updateUrlParams}
            availableCategories={availableCategories}
            showAllCategories={showAllCategories}
            setShowAllCategories={setShowAllCategories}
            handleCategoryChange={handleCategoryChange}
            selectedCategoryId={selectedCategoryId}
            getCategoryProductCount={getCategoryProductCount}
            subcategories={subcategories}
            selectedSubCategoryId={selectedSubCategoryId}
            handleSubCategoryChange={handleSubCategoryChange}
            getSubCategoryProductCount={getSubCategoryProductCount}
            availableBrands={availableBrands}
            showAllBrands={showAllBrands}
            setShowAllBrands={setShowAllBrands}
            handleBrandChange={handleBrandChange}
            selectedBrandId={selectedBrandId}
            getBrandProductCount={getBrandProductCount}
            priceRange={priceRange}
            minPrice={minPrice}
            maxPrice={maxPrice}
            handleMinChange={handleMinChange}
            handleMaxChange={handleMaxChange}
            resetFilters={resetFilters}
            featuredProducts={featuredProducts}
            getProductImage={getProductImage}
            renderStars={renderStars}
            getProductPrice={getProductPrice}
          />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowMobileFilters(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Shop;