"use client";

import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../redux/slices/productSlice";
import { fetchCategories } from "../redux/slices/categorySlice";
import { fetchBrands } from "../redux/slices/brandSlice";
import { RootState, AppDispatch } from "../redux/store";
import ProductCard from "../components/ProductCard";
import Faq from "../components/Faq";
import DroneCategory from "../components/DroneCategory";

const ProductListing: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  const {
    products,
    loading: productLoading,
    error: productError,
  } = useSelector((state: RootState) => state.products);
  const { categories } = useSelector((state: RootState) => state.categories);
  const { brands } = useSelector((state: RootState) => state.brands);

  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null
  );

  useEffect(() => {
    if (products.length === 0) {
      console.log("Dispatching fetchProducts");
      dispatch(fetchProducts());
    }

    dispatch(fetchCategories());
    dispatch(fetchBrands());
  }, [dispatch]);
  useEffect(() => {
    if (products.length > 0) {
      console.log("All Products:", products);

      const product6 = products.find((p) => p.id === 6);
      if (product6) {
        console.log("Product with ID 6:", product6);
      } else {
        console.warn("❌ Product with ID 6 not found.");
      }
    }
  }, [products]);
  useEffect(() => {
    if (products.length > 0) console.log("Fetched Products:", products);
  }, [products]);

  useEffect(() => {
    if (categories.length > 0) console.log("Fetched Categories:", categories);
  }, [categories]);

  useEffect(() => {
    if (brands.length > 0) console.log("Fetched Brands:", brands);
  }, [brands]);

  const handleCategorySelect = (categoryId: number) => {
    setSelectedCategoryId(categoryId);
  };

  const filteredProducts = selectedCategoryId
    ? products.filter((product) => product.categoryId === selectedCategoryId)
    : products;

  return (
    <main>
      <section className="hero-section product-page-image pt-5 my-5 text-center">
        <div className="container-fluid">
          <div className="row justify-content-center align-items-center">
            <div className="col-md-12">
              <h1 className="hero-section-heading text-gradient">
                PREMIUM Drones
              </h1>
            </div>
            <div className="col-lg-6">
              <p className="fs-36">
                Capture your moments from above with a mini drone, FPV, or
                professional aerial camera.
              </p>
            </div>
          </div>
        </div>
        <div className="container d-flex flex-column justify-content-center align-items-end mt-5">
          <DroneCategory type="Drone" onCategorySelect={handleCategorySelect} />
        </div>
      </section>

      <section className="container py-100 pt-0">
        {productLoading ? (
          <div className="loading-container">
            <div className="spinner"></div>
          </div>
        ) : productError ? (
          <div className="error-alert">{productError}</div>
        ) : filteredProducts.length > 0 ? (
          <div className="row">
            {filteredProducts.map((product, index) => (
              <div
                className={
                  index === 0 && !selectedCategoryId ? "col-lg-12" : "col-lg-6"
                }
                key={product.id}
              >
                <ProductCard
                  id={product.id ?? 0}
                  imageUrl={
                    product.variants?.[0]?.images?.[0] ||
                    "/images/default-drone.png"
                  }
                  title={product.name || "Unnamed Product"}
                  description={
                    product.description || "No description available"
                  }
                  sold={product._count?.variants || 0}
                  price={
                    product.variants?.[0]?.originalPrice
                      ? product.variants?.[0]?.originalPrice
                      : 0
                  }
                  videoResolution={product.videoUrl?.url || "N/A"}
                  photoResolution={"N/A"}
                  distance={"N/A"}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-white fs-5 py-3 my-4">
            No products available in this category
          </div>
        )}
      </section>

      <Faq />
    </main>
  );
};

export default ProductListing;
