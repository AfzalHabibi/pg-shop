import React, { useState, useEffect } from "react";
import { Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../redux/slices/productSlice";
import type { RootState, AppDispatch } from "../redux/store";

const Shop: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { products, loading, error } = useSelector((state: RootState) => state.products);
  
  const [minPrice, setMinPrice] = useState(10);
  const [maxPrice, setMaxPrice] = useState(250);

  // Fetch products when component mounts
  useEffect(() => {
    if (products.length === 0) {
      console.log("Dispatching fetchProducts from Shop component");
      dispatch(fetchProducts({}));
    }
  }, [dispatch, products.length]);

  // Console log products data whenever it changes
  useEffect(() => {
    if (products.length > 0) {
      console.log("Products data in Shop component:", products);
    }
  }, [products]);

  // Console log loading and error states
  useEffect(() => {
    console.log("Shop component - Loading:", loading, "Error:", error);
  }, [loading, error]);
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
  return (
    <>
      {/* Breadcrumb Area */}
      <section className="breadcrum-area py-3">
        <Container>
          <div className="main-area">
            <Link to="/">Home</Link>
            <span> / Shop</span>
          </div>
        </Container>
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
                  {[
                    "Tea (9)",
                    "Aromatherapy (3)",
                    "Essential Oils (5)",
                    "Fragrances (3)",
                    "Herbal (4)",
                    "Loose Tea (2)",
                    "Natural (3)",
                    "Perfumes (3)",
                    "Scents (1)",
                    "Spices (6)",
                  ].map((item, idx) => (
                    <li key={idx}>
                      <Link to="#">{item}</Link>
                      <ul>
                        {["Subcategory 1", "Subcategory 2"].map((subItem, subIdx) => (
                          <li key={subIdx}>
                            <Link to="#">{subItem}</Link>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Featured Products */}
              <div className="mb-4">
                <h5 className="fw-bold">Featured products</h5>
                <ul className="list-unstyled">
                  {[
                    {
                      name: "Lime Tea",
                      price: "$55",
                      img: "/images/shop-img-01.jpg",
                    },
                    {
                      name: "Herbs",
                      price: "$30",
                      img: "/images/shop-img-03.jpg",
                    },
                    {
                      name: "Oil Drops",
                      price: "$87",
                      img: "/images/shop-img-09.jpg",
                    },
                  ].map((product, idx) => (
                    <li key={idx} className="d-flex align-items-center mb-3">
                      <img
                        src={product.img}
                        width="76"
                        className="me-2"
                        alt={product.name}
                      />
                      <div>
                        <small>{product.name}</small>
                        <br />
                        <div
                          className="tea-stars text-warning"
                          style={{ lineHeight: 0 }}
                        >
                          {[...Array(4)].map((_, i) => (
                            <i key={i} className="bi bi-star-fill"></i>
                          ))}
                          <i className="bi bi-star"></i>
                        </div>
                        <strong>{product.price}</strong>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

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
                  <button className="btn">Apply</button>
                </div>
              </div>
            </div>

            {/* Product Grid (Right Column) */}
            <div className="col-lg-9 shop-section-list order-1 order-lg-2">
              {/* Top Bar */}
              <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
                <div>Showing 1–9 of 72 results</div>
                <select className="form-select w-auto">
                  <option defaultValue="">Default sorting</option>
                  <option value="1">Sort by price</option>
                  <option value="2">Sort by rating</option>
                </select>
              </div>

              {/* Product Cards */}
              <div className="row tea-cards g-5">
                {Array.from({ length: 9 }).map((_, idx) => (
                  <div key={idx} className="col-xl-4 col-md-4 col-sm-6 col-12">
                    <div className="tea-card-inner position-relative">
                      {idx === 0 && <span className="sale-badge">Sale</span>}
                      {idx === 1 && <span className="new-badge">New</span>}
                      <Link to="/shop-detail">
                        <img
                          src="/images/shop-img-01.jpg"
                          className="tea-img w-100"
                          alt="product"
                        />
                      </Link>
                      <div className="hover-icons gap-2">
                        <i className="bi bi-eye"></i>
                        <i className="bi bi-heart"></i>
                        <i className="bi bi-cart3"></i>
                      </div>
                    </div>
                    <div className="mt-2">
                      <div className="d-flex justify-content-between">
                        <span className="tea-title">Oriental Mix</span>
                        <span className="tea-price">$39</span>
                      </div>
                      <div className="tea-stars text-warning">
                        {[...Array(3)].map((_, i) => (
                          <i key={i} className="bi bi-star-fill"></i>
                        ))}
                        {[...Array(2)].map((_, i) => (
                          <i key={i} className="bi bi-star"></i>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              <nav className="mt-5 d-flex justify-content-center">
                <ul className="pagination">
                  <li className="page-item">
                    <Link className="page-link" to="#">
                      1
                    </Link>
                  </li>
                  <li className="page-item">
                    <Link className="page-link" to="#">
                      2
                    </Link>
                  </li>
                  <li className="page-item disabled">
                    <Link className="page-link" to="#">
                      ...
                    </Link>
                  </li>
                  <li className="page-item">
                    <Link className="page-link" to="#">
                      8
                    </Link>
                  </li>
                  <li className="page-item">
                    <Link className="page-link" to="#">
                      &gt;
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Shop;
